-- Diamond Pro Gym Admin — Initial Supabase Schema, RLS Policies, and RPCs
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New query -> Run

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. PLANS
CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  price integer NOT NULL CHECK (price >= 0),
  duration_days integer NOT NULL CHECK (duration_days >= 1),
  period_label text NOT NULL DEFAULT '/ month',
  features text[] NOT NULL DEFAULT '{}',
  active boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. STAFF USERS (linked to Supabase Auth users; strictly at most ONE owner)
CREATE TABLE IF NOT EXISTS public.staff_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  phone text NOT NULL,
  role text NOT NULL DEFAULT 'staff' CHECK (role IN ('owner', 'staff')),
  active boolean NOT NULL DEFAULT true,
  last_active timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS staff_users_single_owner_idx
  ON public.staff_users (role)
  WHERE role = 'owner';

-- 3. MEMBERS (soft-removed via is_removed so details and payment receipts stay preserved)
CREATE TABLE IF NOT EXISTS public.members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  joined_at date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date),
  emergency_contact_name text,
  emergency_contact_phone text,
  is_paused boolean NOT NULL DEFAULT false,
  is_removed boolean NOT NULL DEFAULT false,
  removed_at timestamptz,
  removed_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS members_is_removed_idx ON public.members (is_removed);
CREATE INDEX IF NOT EXISTS members_phone_idx ON public.members (phone);

-- 4. MEMBERSHIPS
CREATE TABLE IF NOT EXISTS public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE RESTRICT,
  plan_id uuid NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
  plan_name text NOT NULL,
  price_paid integer NOT NULL CHECK (price_paid >= 0),
  start_date date NOT NULL,
  end_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by text NOT NULL,
  CONSTRAINT memberships_end_after_start CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS memberships_member_end_idx
  ON public.memberships (member_id, end_date DESC, created_at DESC);

-- 5. ADJUSTMENTS ("days added" audit log)
CREATE TABLE IF NOT EXISTS public.adjustments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE RESTRICT,
  membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE RESTRICT,
  days integer NOT NULL CHECK (days <> 0),
  previous_end_date date NOT NULL,
  new_end_date date NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by text NOT NULL
);

CREATE INDEX IF NOT EXISTS adjustments_member_idx
  ON public.adjustments (member_id, created_at DESC);

-- 6. PAYMENTS (immutable by staff; only owner can mark cancelled via RPC)
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE RESTRICT,
  member_name text NOT NULL,
  member_phone text NOT NULL,
  membership_id uuid REFERENCES public.memberships(id) ON DELETE SET NULL,
  plan_name text,
  amount integer NOT NULL CHECK (amount >= 0),
  method text NOT NULL CHECK (method IN ('Cash', 'UPI', 'Card', 'Bank transfer')),
  date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Kolkata')::date),
  created_at timestamptz NOT NULL DEFAULT now(),
  received_by text NOT NULL,
  note text,
  cancelled boolean NOT NULL DEFAULT false,
  cancel_reason text,
  cancelled_by text,
  cancelled_at timestamptz
);

CREATE INDEX IF NOT EXISTS payments_date_idx ON public.payments (date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS payments_member_idx ON public.payments (member_id, created_at DESC);

-- 7. MEMBER NOTES (staff-only notes)
CREATE TABLE IF NOT EXISTS public.member_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE RESTRICT,
  text text NOT NULL,
  author text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS member_notes_member_idx
  ON public.member_notes (member_id, created_at DESC);

-- 8. GYM SETTINGS (single row)
CREATE TABLE IF NOT EXISTS public.gym_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  gym_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  reminder_days integer[] NOT NULL DEFAULT '{7,3,1}',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- HELPER SECURITY FUNCTIONS FOR RLS
CREATE OR REPLACE FUNCTION public.is_active_desk_user()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.staff_users s
    WHERE s.id = auth.uid()
      AND s.active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.staff_users s
    WHERE s.id = auth.uid()
      AND s.active = true
      AND s.role = 'owner'
  );
$$;

-- ENABLE ROW LEVEL SECURITY ON EVERY TABLE
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_settings ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES
-- Plans: all active desk users read; owner only writes
DROP POLICY IF EXISTS "plans_select_desk" ON public.plans;
CREATE POLICY "plans_select_desk" ON public.plans
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

DROP POLICY IF EXISTS "plans_write_owner" ON public.plans;
CREATE POLICY "plans_write_owner" ON public.plans
  FOR ALL TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- Staff users: desk user can read own row; owner can read/update staff
DROP POLICY IF EXISTS "staff_select_self_or_owner" ON public.staff_users;
CREATE POLICY "staff_select_self_or_owner" ON public.staff_users
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_owner());

DROP POLICY IF EXISTS "staff_update_owner" ON public.staff_users;
CREATE POLICY "staff_update_owner" ON public.staff_users
  FOR UPDATE TO authenticated
  USING (public.is_owner() AND role = 'staff')
  WITH CHECK (public.is_owner() AND role = 'staff');

-- Members: active desk users read/insert/update (no client DELETE; soft-remove only)
DROP POLICY IF EXISTS "members_select_desk" ON public.members;
CREATE POLICY "members_select_desk" ON public.members
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

DROP POLICY IF EXISTS "members_insert_desk" ON public.members;
CREATE POLICY "members_insert_desk" ON public.members
  FOR INSERT TO authenticated
  WITH CHECK (public.is_active_desk_user());

DROP POLICY IF EXISTS "members_update_desk" ON public.members;
CREATE POLICY "members_update_desk" ON public.members
  FOR UPDATE TO authenticated
  USING (public.is_active_desk_user())
  WITH CHECK (public.is_active_desk_user());

-- Memberships: active desk users read/insert (updates only via RPC)
DROP POLICY IF EXISTS "memberships_select_desk" ON public.memberships;
CREATE POLICY "memberships_select_desk" ON public.memberships
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

DROP POLICY IF EXISTS "memberships_insert_desk" ON public.memberships;
CREATE POLICY "memberships_insert_desk" ON public.memberships
  FOR INSERT TO authenticated
  WITH CHECK (public.is_active_desk_user());

-- Adjustments: active desk users read (inserts/undo via RPC)
DROP POLICY IF EXISTS "adjustments_select_desk" ON public.adjustments;
CREATE POLICY "adjustments_select_desk" ON public.adjustments
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

-- Payments: active desk users read/insert; cancellations only via owner RPC
DROP POLICY IF EXISTS "payments_select_desk" ON public.payments;
CREATE POLICY "payments_select_desk" ON public.payments
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

DROP POLICY IF EXISTS "payments_insert_desk" ON public.payments;
CREATE POLICY "payments_insert_desk" ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (public.is_active_desk_user() AND cancelled = false);

-- Member notes: active desk users read/insert
DROP POLICY IF EXISTS "member_notes_select_desk" ON public.member_notes;
CREATE POLICY "member_notes_select_desk" ON public.member_notes
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

DROP POLICY IF EXISTS "member_notes_insert_desk" ON public.member_notes;
CREATE POLICY "member_notes_insert_desk" ON public.member_notes
  FOR INSERT TO authenticated
  WITH CHECK (public.is_active_desk_user());

-- Gym settings: desk reads; owner updates
DROP POLICY IF EXISTS "gym_settings_select_desk" ON public.gym_settings;
CREATE POLICY "gym_settings_select_desk" ON public.gym_settings
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

DROP POLICY IF EXISTS "gym_settings_update_owner" ON public.gym_settings;
CREATE POLICY "gym_settings_update_owner" ON public.gym_settings
  FOR UPDATE TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- ATOMIC RPC FUNCTIONS
CREATE OR REPLACE FUNCTION public.rpc_renew_membership(
  p_member_id uuid,
  p_plan_id uuid,
  p_start_date date,
  p_amount integer,
  p_method text,
  p_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_staff_name text;
  v_member public.members%ROWTYPE;
  v_plan public.plans%ROWTYPE;
  v_end_date date;
  v_membership public.memberships%ROWTYPE;
  v_payment public.payments%ROWTYPE;
  v_has_payment boolean := false;
  v_today date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
BEGIN
  IF NOT public.is_active_desk_user() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_amount < 0 THEN
    RAISE EXCEPTION 'Amount cannot be negative';
  END IF;

  SELECT name INTO v_staff_name FROM public.staff_users WHERE id = auth.uid();
  SELECT * INTO v_member FROM public.members WHERE id = p_member_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found';
  END IF;

  SELECT * INTO v_plan FROM public.plans WHERE id = p_plan_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Plan not found';
  END IF;

  v_end_date := p_start_date + v_plan.duration_days;

  UPDATE public.members SET is_paused = false WHERE id = p_member_id;

  INSERT INTO public.memberships (
    member_id, plan_id, plan_name, price_paid, start_date, end_date, created_by
  )
  VALUES (
    p_member_id, v_plan.id, v_plan.name, p_amount, p_start_date, v_end_date, v_staff_name
  )
  RETURNING * INTO v_membership;

  IF p_amount > 0 THEN
    INSERT INTO public.payments (
      member_id, member_name, member_phone, membership_id, plan_name,
      amount, method, date, received_by, note
    )
    VALUES (
      v_member.id, v_member.name, v_member.phone, v_membership.id, v_plan.name,
      p_amount, p_method, v_today, v_staff_name, NULLIF(trim(COALESCE(p_note, '')), '')
    )
    RETURNING * INTO v_payment;
    v_has_payment := true;
  END IF;

  RETURN jsonb_build_object(
    'membership', to_jsonb(v_membership),
    'payment', CASE WHEN v_has_payment THEN to_jsonb(v_payment) ELSE NULL END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_add_days(
  p_member_id uuid,
  p_days integer,
  p_reason text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_staff_name text;
  v_membership public.memberships%ROWTYPE;
  v_prev_end date;
  v_new_end date;
  v_adj public.adjustments%ROWTYPE;
BEGIN
  IF NOT public.is_active_desk_user() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_days = 0 THEN
    RAISE EXCEPTION 'Days must not be zero';
  END IF;

  IF length(trim(COALESCE(p_reason, ''))) = 0 THEN
    RAISE EXCEPTION 'Please add a short reason';
  END IF;

  SELECT name INTO v_staff_name FROM public.staff_users WHERE id = auth.uid();

  SELECT * INTO v_membership
  FROM public.memberships
  WHERE member_id = p_member_id
  ORDER BY end_date DESC, created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This member has no plan yet. Use Renew to choose a plan first.';
  END IF;

  v_prev_end := v_membership.end_date;
  v_new_end := v_prev_end + p_days;

  IF v_new_end < v_membership.start_date THEN
    RAISE EXCEPTION 'End date cannot be before the plan start date.';
  END IF;

  UPDATE public.memberships
  SET end_date = v_new_end
  WHERE id = v_membership.id;

  INSERT INTO public.adjustments (
    member_id, membership_id, days, previous_end_date, new_end_date, reason, created_by
  )
  VALUES (
    p_member_id, v_membership.id, p_days, v_prev_end, v_new_end, trim(p_reason), v_staff_name
  )
  RETURNING * INTO v_adj;

  RETURN to_jsonb(v_adj);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_undo_adjustment(p_adjustment_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_adj public.adjustments%ROWTYPE;
BEGIN
  IF NOT public.is_active_desk_user() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT * INTO v_adj FROM public.adjustments WHERE id = p_adjustment_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  UPDATE public.memberships
  SET end_date = v_adj.previous_end_date
  WHERE id = v_adj.membership_id;

  DELETE FROM public.adjustments WHERE id = p_adjustment_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_cancel_payment(
  p_payment_id uuid,
  p_reason text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_owner_name text;
  v_payment public.payments%ROWTYPE;
BEGIN
  IF NOT public.is_owner() THEN
    RAISE EXCEPTION 'Only the gym owner can cancel a payment.';
  END IF;

  IF length(trim(COALESCE(p_reason, ''))) = 0 THEN
    RAISE EXCEPTION 'Please write why this payment is being cancelled.';
  END IF;

  SELECT name INTO v_owner_name FROM public.staff_users WHERE id = auth.uid();

  UPDATE public.payments
  SET
    cancelled = true,
    cancel_reason = trim(p_reason),
    cancelled_by = v_owner_name,
    cancelled_at = now()
  WHERE id = p_payment_id
    AND cancelled = false
  RETURNING * INTO v_payment;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment not found or already cancelled.';
  END IF;

  RETURN to_jsonb(v_payment);
END;
$$;

REVOKE ALL ON FUNCTION public.rpc_renew_membership(uuid, uuid, date, integer, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.rpc_renew_membership(uuid, uuid, date, integer, text, text) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_add_days(uuid, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.rpc_add_days(uuid, integer, text) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_undo_adjustment(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.rpc_undo_adjustment(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_cancel_payment(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.rpc_cancel_payment(uuid, text) TO authenticated;

-- SEED DEFAULT PLANS AND SETTINGS
INSERT INTO public.plans (name, price, duration_days, period_label, features, active, featured)
VALUES
  ('Starter', 0, 14, '14-day trial', ARRAY['Guided starter plan', 'Habit tracker', 'Community access'], true, false),
  ('Pro', 2799, 30, '/ month', ARRAY['Personalized training', 'Nutrition coaching', 'Progress analytics', 'Weekly check-ins'], true, true),
  ('Elite', 5699, 30, '/ month', ARRAY['1:1 coach pairing', 'Custom meal design', 'Priority support'], true, false)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.gym_settings (id, gym_name, phone, address, reminder_days)
VALUES (
  1,
  'Diamond Pro Gym',
  '+91 98201 11000',
  '2nd Floor, Zenith Arcade, Linking Road, Bandra West, Mumbai 400050',
  '{7,3,1}'
)
ON CONFLICT (id) DO NOTHING;
