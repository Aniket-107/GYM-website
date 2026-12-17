-- Diamond Pro Gym — Customer Portal, Public Pricing, Enquiries, WhatsApp Reminders & Hardening
-- Run AFTER 001_schema.sql in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- Fully idempotent: safe to run multiple times.

-- ============================================================================
-- A. CUSTOMER READ ACCESS (read-only, own data only)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_member_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT m.id
  FROM public.members m
  WHERE m.auth_user_id = auth.uid()
    AND m.is_removed = false
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_member_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_member_id() TO authenticated;

-- Customers can read only their own active (non-removed) member record
DROP POLICY IF EXISTS "members_select_own" ON public.members;
CREATE POLICY "members_select_own" ON public.members
  FOR SELECT TO authenticated
  USING (id = public.current_member_id());

-- Customers can read only their own memberships
DROP POLICY IF EXISTS "memberships_select_own" ON public.memberships;
CREATE POLICY "memberships_select_own" ON public.memberships
  FOR SELECT TO authenticated
  USING (member_id = public.current_member_id());

-- Customers can read only their own payments (including cancelled payments)
DROP POLICY IF EXISTS "payments_select_own" ON public.payments;
CREATE POLICY "payments_select_own" ON public.payments
  FOR SELECT TO authenticated
  USING (member_id = public.current_member_id());

-- All authenticated users may read gym contact details (for "visit the front desk")
DROP POLICY IF EXISTS "gym_settings_select_authenticated" ON public.gym_settings;
CREATE POLICY "gym_settings_select_authenticated" ON public.gym_settings
  FOR SELECT TO authenticated
  USING (true);

-- ============================================================================
-- B. PUBLIC PLANS (anon and authenticated may read active plans)
-- ============================================================================

DROP POLICY IF EXISTS "plans_select_public_active" ON public.plans;
CREATE POLICY "plans_select_public_active" ON public.plans
  FOR SELECT TO anon, authenticated
  USING (active = true);

-- ============================================================================
-- C. ENQUIRIES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) >= 1 AND char_length(name) <= 100),
  phone text NOT NULL CHECK (char_length(trim(phone)) >= 7 AND char_length(phone) <= 20),
  email text CHECK (email IS NULL OR char_length(email) <= 200),
  plan_id uuid REFERENCES public.plans(id) ON DELETE SET NULL,
  message text CHECK (message IS NULL OR char_length(message) <= 1000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS enquiries_status_created_idx
  ON public.enquiries (status, created_at DESC);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "enquiries_insert_public" ON public.enquiries;
CREATE POLICY "enquiries_insert_public" ON public.enquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "enquiries_select_desk" ON public.enquiries;
CREATE POLICY "enquiries_select_desk" ON public.enquiries
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

DROP POLICY IF EXISTS "enquiries_update_desk" ON public.enquiries;
CREATE POLICY "enquiries_update_desk" ON public.enquiries
  FOR UPDATE TO authenticated
  USING (public.is_active_desk_user())
  WITH CHECK (public.is_active_desk_user());

-- ============================================================================
-- D. WHATSAPP REMINDERS
-- ============================================================================

ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS whatsapp_number text,
  ADD COLUMN IF NOT EXISTS whatsapp_opt_in boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS whatsapp_opt_in_at timestamptz,
  ADD COLUMN IF NOT EXISTS whatsapp_opted_out_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'members_whatsapp_number_e164_check'
      AND conrelid = 'public.members'::regclass
  ) THEN
    ALTER TABLE public.members
      ADD CONSTRAINT members_whatsapp_number_e164_check
      CHECK (whatsapp_number IS NULL OR whatsapp_number ~ '^\+[1-9][0-9]{7,14}$');
  END IF;
END
$$;

ALTER TABLE public.gym_settings
  ADD COLUMN IF NOT EXISTS reminders_enabled boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS send_expired_notice boolean DEFAULT true;

CREATE TABLE IF NOT EXISTS public.reminder_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  reminder_type text NOT NULL CHECK (reminder_type IN ('expiring_7', 'expiring_3', 'expiring_1', 'expired')),
  to_number text,
  template_name text,
  status text NOT NULL CHECK (status IN ('sent', 'delivered', 'read', 'failed', 'skipped')),
  skip_reason text,
  provider_message_id text,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reminder_log_membership_type_uniq UNIQUE (membership_id, reminder_type)
);

ALTER TABLE public.reminder_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reminder_log_select_desk" ON public.reminder_log;
CREATE POLICY "reminder_log_select_desk" ON public.reminder_log
  FOR SELECT TO authenticated
  USING (public.is_active_desk_user());

CREATE OR REPLACE FUNCTION public.rpc_set_my_whatsapp(
  p_number text,
  p_opt_in boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_member_id uuid;
  v_clean_number text;
  v_member public.members%ROWTYPE;
BEGIN
  IF p_opt_in IS NULL THEN
    RAISE EXCEPTION 'Opt-in choice (true or false) is required.';
  END IF;

  v_member_id := public.current_member_id();
  IF v_member_id IS NULL THEN
    RAISE EXCEPTION 'No linked member profile found for this account.';
  END IF;

  v_clean_number := NULLIF(trim(COALESCE(p_number, '')), '');

  IF p_opt_in IS TRUE THEN
    IF v_clean_number IS NULL THEN
      RAISE EXCEPTION 'WhatsApp number is required when opting in.';
    END IF;
    IF v_clean_number !~ '^\+[1-9][0-9]{7,14}$' THEN
      RAISE EXCEPTION 'WhatsApp number must be in E.164 format (e.g. +919876543210).';
    END IF;

    UPDATE public.members
    SET
      whatsapp_number = v_clean_number,
      whatsapp_opt_in = true,
      whatsapp_opt_in_at = now(),
      whatsapp_opted_out_at = NULL
    WHERE id = v_member_id
    RETURNING * INTO v_member;
  ELSE
    IF v_clean_number IS NOT NULL AND v_clean_number !~ '^\+[1-9][0-9]{7,14}$' THEN
      RAISE EXCEPTION 'WhatsApp number must be in E.164 format (e.g. +919876543210).';
    END IF;

    UPDATE public.members
    SET
      whatsapp_number = COALESCE(v_clean_number, whatsapp_number),
      whatsapp_opt_in = false,
      whatsapp_opted_out_at = now()
    WHERE id = v_member_id
    RETURNING * INTO v_member;
  END IF;

  RETURN to_jsonb(v_member);
END;
$$;

-- ============================================================================
-- E. HARDENING
-- ============================================================================

-- 1. Remove direct INSERT policies on memberships and payments (writes via RPC only)
DROP POLICY IF EXISTS "memberships_insert_desk" ON public.memberships;
DROP POLICY IF EXISTS "payments_insert_desk" ON public.payments;

-- 2. Add rpc_record_payment with server-stamped received_by and ownership validation
CREATE OR REPLACE FUNCTION public.rpc_record_payment(
  p_member_id uuid,
  p_amount integer,
  p_method text,
  p_membership_id uuid DEFAULT NULL,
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
  v_membership public.memberships%ROWTYPE;
  v_plan_name text := NULL;
  v_payment public.payments%ROWTYPE;
  v_today date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
BEGIN
  IF NOT public.is_active_desk_user() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be greater than zero.';
  END IF;

  SELECT name INTO v_staff_name FROM public.staff_users WHERE id = auth.uid();

  SELECT * INTO v_member FROM public.members WHERE id = p_member_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found.';
  END IF;
  IF v_member.is_removed THEN
    RAISE EXCEPTION 'Cannot record a payment for a removed member.';
  END IF;

  IF p_membership_id IS NOT NULL THEN
    SELECT * INTO v_membership
    FROM public.memberships
    WHERE id = p_membership_id
      AND member_id = p_member_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Membership does not belong to this member.';
    END IF;
    v_plan_name := v_membership.plan_name;
  END IF;

  INSERT INTO public.payments (
    member_id, member_name, member_phone, membership_id, plan_name,
    amount, method, date, received_by, note
  )
  VALUES (
    v_member.id, v_member.name, v_member.phone, p_membership_id, v_plan_name,
    p_amount, p_method, v_today, v_staff_name, NULLIF(trim(COALESCE(p_note, '')), '')
  )
  RETURNING * INTO v_payment;

  RETURN to_jsonb(v_payment);
END;
$$;

-- 3. Redefine rpc_renew_membership to reject removed members and inactive plans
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

  IF p_amount IS NULL OR p_amount < 0 THEN
    RAISE EXCEPTION 'Amount cannot be negative';
  END IF;

  SELECT name INTO v_staff_name FROM public.staff_users WHERE id = auth.uid();

  SELECT * INTO v_member FROM public.members WHERE id = p_member_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found';
  END IF;
  IF v_member.is_removed THEN
    RAISE EXCEPTION 'Cannot renew a removed member.';
  END IF;

  SELECT * INTO v_plan FROM public.plans WHERE id = p_plan_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Plan not found';
  END IF;
  IF NOT v_plan.active THEN
    RAISE EXCEPTION 'Cannot renew with an inactive plan.';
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

-- 4. Block any client (auth.uid() IS NOT NULL) from setting or changing members.auth_user_id
CREATE OR REPLACE FUNCTION public.trg_members_guard_auth_user_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    IF TG_OP = 'INSERT' AND NEW.auth_user_id IS NOT NULL THEN
      RAISE EXCEPTION 'Only the service role may set auth_user_id.';
    END IF;
    IF TG_OP = 'UPDATE' AND NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id THEN
      RAISE EXCEPTION 'Only the service role may change auth_user_id.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS members_guard_auth_user_id ON public.members;
CREATE TRIGGER members_guard_auth_user_id
  BEFORE INSERT OR UPDATE ON public.members
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_members_guard_auth_user_id();

-- 5. Stamp author on member_notes from staff_users and reject non-staff callers
CREATE OR REPLACE FUNCTION public.trg_member_notes_stamp_author()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_staff_name text;
BEGIN
  SELECT name INTO v_staff_name
  FROM public.staff_users
  WHERE id = auth.uid()
    AND active = true;

  IF v_staff_name IS NULL THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  NEW.author := v_staff_name;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS member_notes_stamp_author ON public.member_notes;
CREATE TRIGGER member_notes_stamp_author
  BEFORE INSERT ON public.member_notes
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_member_notes_stamp_author();

-- 6. Case-insensitive unique email on active (non-removed) members
CREATE UNIQUE INDEX IF NOT EXISTS members_active_email_uniq
  ON public.members (lower(email))
  WHERE is_removed = false;

-- 7. updated_at trigger for plans, gym_settings and reminder_log
CREATE OR REPLACE FUNCTION public.trg_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS plans_set_updated_at ON public.plans;
CREATE TRIGGER plans_set_updated_at
  BEFORE UPDATE ON public.plans
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_set_updated_at();

DROP TRIGGER IF EXISTS gym_settings_set_updated_at ON public.gym_settings;
CREATE TRIGGER gym_settings_set_updated_at
  BEFORE UPDATE ON public.gym_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_set_updated_at();

DROP TRIGGER IF EXISTS reminder_log_set_updated_at ON public.reminder_log;
CREATE TRIGGER reminder_log_set_updated_at
  BEFORE UPDATE ON public.reminder_log
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_set_updated_at();

-- 8. Restrict all rpc_* functions to authenticated only
REVOKE ALL ON FUNCTION public.rpc_renew_membership(uuid, uuid, date, integer, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_renew_membership(uuid, uuid, date, integer, text, text) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_add_days(uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_add_days(uuid, integer, text) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_undo_adjustment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_undo_adjustment(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_cancel_payment(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_cancel_payment(uuid, text) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_record_payment(uuid, integer, text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_record_payment(uuid, integer, text, uuid, text) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_set_my_whatsapp(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_set_my_whatsapp(text, boolean) TO authenticated;

-- ============================================================================
-- F. ANNUAL PLANS
-- ============================================================================

INSERT INTO public.plans (name, price, duration_days, period_label, features, active, featured)
SELECT 'Pro Annual', 26868, 365, '/ year', features, true, false
FROM public.plans
WHERE name = 'Pro'
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.plans (name, price, duration_days, period_label, features, active, featured)
SELECT 'Elite Annual', 54708, 365, '/ year', features, true, false
FROM public.plans
WHERE name = 'Elite'
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- G. SETUP INSTRUCTIONS (Owner & Gym Settings)
-- ============================================================================
-- 1. Create the first owner login in Supabase Dashboard:
--    Authentication -> Users -> Add user -> Create new user (check Auto Confirm User).
--    Then run this in SQL Editor (replace the name, phone and email):
--
--    INSERT INTO public.staff_users (id, name, email, phone, role)
--    SELECT id, 'Owner Full Name', email, '+91 98201 11001', 'owner'
--    FROM auth.users
--    WHERE email = 'owner@diamondprogym.in';
--
-- 2. Replace the sample gym_settings address and phone in SQL Editor:
--
--    UPDATE public.gym_settings
--    SET
--      gym_name = 'Diamond Pro Gym',
--      phone = '+91 98201 11000',
--      address = 'Your Real Gym Street Address, City, PIN'
--    WHERE id = 1;
