-- Diamond Pro Gym — Security & RLS Verification Suite
-- Run after: stubs (auth schema/users/uid + anon/authenticated/service_role),
--            001_schema.sql, 002_improvements.sql (x2 for idempotency),
--            and Supabase-equivalent table grants to anon/authenticated.
-- Execute via: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f test_security.sql

BEGIN;

CREATE TEMP TABLE test_log (
  seq serial PRIMARY KEY,
  test_case text NOT NULL,
  result text NOT NULL
);

-- Helper to impersonate a Supabase client role and JWT sub claim inside the current transaction
CREATE OR REPLACE FUNCTION pg_temp.set_claims(p_role text, p_sub uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  EXECUTE format('SET LOCAL ROLE %I', p_role);
  PERFORM set_config('request.jwt.claim.sub', COALESCE(p_sub::text, ''), true);
END;
$$;

-- ============================================================================
-- FIXTURES (created as postgres / superuser before dropping to client roles)
-- ============================================================================
DO $$
DECLARE
  v_owner_uid  uuid := '11111111-1111-1111-1111-111111111111';
  v_staff_uid  uuid := '22222222-2222-2222-2222-222222222222';
  v_cust_a_uid uuid := '33333333-3333-3333-3333-333333333333';
  v_cust_b_uid uuid := '44444444-4444-4444-4444-444444444444';
  v_nolink_uid uuid := '55555555-5555-5555-5555-555555555555';

  v_mem_a_id   uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  v_mem_b_id   uuid := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  v_mem_rem_id uuid := 'cccccccc-cccc-cccc-cccc-cccccccccccc';

  v_pro_id     uuid;
  v_legacy_id  uuid;
  v_ms_a_id    uuid;
  v_ms_b_id    uuid;
  v_pay_a_ok   uuid;
  v_pay_a_canc uuid;
  v_pay_b_id   uuid;
BEGIN
  INSERT INTO auth.users (id, email) VALUES
    (v_owner_uid,  'owner@diamondprogym.in'),
    (v_staff_uid,  'neha@diamondprogym.in'),
    (v_cust_a_uid, 'cust.a@example.com'),
    (v_cust_b_uid, 'cust.b@example.com'),
    (v_nolink_uid, 'nolink@example.com')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.staff_users (id, name, email, phone, role, active) VALUES
    (v_owner_uid, 'Vikram Owner', 'owner@diamondprogym.in', '+91 98201 11001', 'owner', true),
    (v_staff_uid, 'Neha Staff',   'neha@diamondprogym.in',  '+91 98201 22002', 'staff', true)
  ON CONFLICT (id) DO NOTHING;

  -- Inactive plan to verify anon filtering and rpc_renew_membership rejection
  INSERT INTO public.plans (name, price, duration_days, period_label, features, active)
  VALUES ('Legacy Plan', 999, 30, '/ month', ARRAY['Old tier'], false)
  ON CONFLICT (name) DO NOTHING;

  SELECT id INTO v_pro_id FROM public.plans WHERE name = 'Pro';
  SELECT id INTO v_legacy_id FROM public.plans WHERE name = 'Legacy Plan';

  -- Two active linked customers + one soft-removed member
  INSERT INTO public.members (id, auth_user_id, name, phone, email, is_removed) VALUES
    (v_mem_a_id,   v_cust_a_uid, 'Customer A', '+91 98111 00001', 'cust.a@example.com', false),
    (v_mem_b_id,   v_cust_b_uid, 'Customer B', '+91 98111 00002', 'cust.b@example.com', false),
    (v_mem_rem_id, NULL,         'Removed R',  '+91 98111 00003', 'removed@example.com', true);

  INSERT INTO public.memberships (member_id, plan_id, plan_name, price_paid, start_date, end_date, created_by)
  VALUES (v_mem_a_id, v_pro_id, 'Pro', 2799, CURRENT_DATE - 5, CURRENT_DATE + 25, 'Vikram Owner')
  RETURNING id INTO v_ms_a_id;

  INSERT INTO public.memberships (member_id, plan_id, plan_name, price_paid, start_date, end_date, created_by)
  VALUES (v_mem_b_id, v_pro_id, 'Pro', 2799, CURRENT_DATE - 3, CURRENT_DATE + 27, 'Vikram Owner')
  RETURNING id INTO v_ms_b_id;

  -- Payments: Customer A has one normal + one cancelled; Customer B has one normal
  INSERT INTO public.payments (member_id, member_name, member_phone, membership_id, plan_name, amount, method, received_by, cancelled, cancel_reason)
  VALUES (v_mem_a_id, 'Customer A', '+91 98111 00001', v_ms_a_id, 'Pro', 2799, 'UPI', 'Neha Staff', false, NULL)
  RETURNING id INTO v_pay_a_ok;

  INSERT INTO public.payments (member_id, member_name, member_phone, membership_id, plan_name, amount, method, received_by, cancelled, cancel_reason)
  VALUES (v_mem_a_id, 'Customer A', '+91 98111 00001', v_ms_a_id, 'Pro', 2799, 'Cash', 'Neha Staff', true, 'Duplicate')
  RETURNING id INTO v_pay_a_canc;

  INSERT INTO public.payments (member_id, member_name, member_phone, membership_id, plan_name, amount, method, received_by, cancelled, cancel_reason)
  VALUES (v_mem_b_id, 'Customer B', '+91 98111 00002', v_ms_b_id, 'Pro', 2799, 'Card', 'Vikram Owner', false, NULL)
  RETURNING id INTO v_pay_b_id;

  -- Adjustment + note + reminder_log so non-empty isolation checks are real
  INSERT INTO public.adjustments (member_id, membership_id, days, previous_end_date, new_end_date, reason, created_by)
  VALUES (v_mem_a_id, v_ms_a_id, 5, CURRENT_DATE + 20, CURRENT_DATE + 25, 'Seed bonus', 'Vikram Owner');

  INSERT INTO public.reminder_log (membership_id, member_id, reminder_type, to_number, template_name, status)
  VALUES (v_ms_a_id, v_mem_a_id, 'expiring_7', '+919811100001', 'expiry_7d', 'sent');

  -- Seed a note via staff session so trigger is happy
  PERFORM pg_temp.set_claims('authenticated', v_staff_uid);
  INSERT INTO public.member_notes (member_id, text, author)
  VALUES (v_mem_a_id, 'Staff private note', 'Neha Staff');
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
END
$$;

-- ============================================================================
-- TEST 1: ANON ACCESS
-- ============================================================================
DO $$
DECLARE
  v_active_plans integer;
  v_inactive_plans integer;
  v_pro_id uuid;
  v_cnt integer;
BEGIN
  RESET ROLE;
  SELECT id INTO v_pro_id FROM public.plans WHERE name = 'Pro';

  PERFORM pg_temp.set_claims('anon', NULL);

  -- Can read active plans only
  SELECT count(*) INTO v_active_plans FROM public.plans;
  SELECT count(*) INTO v_inactive_plans FROM public.plans WHERE active = false;
  IF v_active_plans <> 5 OR v_inactive_plans <> 0 THEN
    RAISE EXCEPTION 'T1 FAIL: expected 5 active plans and 0 inactive for anon, got %, %', v_active_plans, v_inactive_plans;
  END IF;

  -- Can insert enquiry with status = 'new'
  INSERT INTO public.enquiries (name, phone, email, plan_id, message)
  VALUES ('Walk-in Lead', '+919820012345', 'lead@example.com', v_pro_id, 'Interested in Pro');

  -- Cannot insert enquiry with status <> 'new'
  BEGIN
    INSERT INTO public.enquiries (name, phone, status)
    VALUES ('Bad Lead', '+919820012346', 'converted');
    RAISE EXCEPTION 'T1 FAIL: anon inserted enquiry with non-new status';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  -- Cannot read members, payments, enquiries, reminder_log, or gym_settings
  SELECT count(*) INTO v_cnt FROM public.members;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T1 FAIL: anon read % members', v_cnt; END IF;

  SELECT count(*) INTO v_cnt FROM public.payments;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T1 FAIL: anon read % payments', v_cnt; END IF;

  SELECT count(*) INTO v_cnt FROM public.enquiries;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T1 FAIL: anon read % enquiries', v_cnt; END IF;

  SELECT count(*) INTO v_cnt FROM public.reminder_log;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T1 FAIL: anon read % reminder_log', v_cnt; END IF;

  SELECT count(*) INTO v_cnt FROM public.gym_settings;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T1 FAIL: anon read % gym_settings', v_cnt; END IF;

  -- Cannot call any rpc_* function
  BEGIN
    PERFORM public.rpc_set_my_whatsapp('+919820012345', true);
    RAISE EXCEPTION 'T1 FAIL: anon called rpc_set_my_whatsapp';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    PERFORM public.rpc_add_days('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 5, 'hack');
    RAISE EXCEPTION 'T1 FAIL: anon called rpc_add_days';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    PERFORM public.rpc_renew_membership('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', v_pro_id, CURRENT_DATE, 2799, 'UPI');
    RAISE EXCEPTION 'T1 FAIL: anon called rpc_renew_membership';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    PERFORM public.rpc_record_payment('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 100, 'Cash');
    RAISE EXCEPTION 'T1 FAIL: anon called rpc_record_payment';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    PERFORM public.rpc_cancel_payment('11111111-1111-1111-1111-111111111111', 'hack');
    RAISE EXCEPTION 'T1 FAIL: anon called rpc_cancel_payment';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  RESET ROLE;
  INSERT INTO test_log (test_case, result)
  VALUES ('1. anon: read active plans & insert new enquiry; blocked on private tables & rpc_*', 'PASS');
  RAISE NOTICE 'PASS TEST 1: anon read/insert boundaries and rpc_* denial verified';
END
$$;

-- ============================================================================
-- TEST 2: CUSTOMER A READ ISOLATION
-- ============================================================================
DO $$
DECLARE
  v_cust_a_uid uuid := '33333333-3333-3333-3333-333333333333';
  v_mem_a_id   uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  v_mem_b_id   uuid := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  v_cnt integer;
  v_canc_cnt integer;
BEGIN
  PERFORM pg_temp.set_claims('authenticated', v_cust_a_uid);

  -- Own member only
  SELECT count(*) INTO v_cnt FROM public.members;
  IF v_cnt <> 1 OR NOT EXISTS (SELECT 1 FROM public.members WHERE id = v_mem_a_id) THEN
    RAISE EXCEPTION 'T2 FAIL: Customer A saw % members', v_cnt;
  END IF;
  IF EXISTS (SELECT 1 FROM public.members WHERE id = v_mem_b_id) THEN
    RAISE EXCEPTION 'T2 FAIL: Customer A saw Customer B';
  END IF;

  -- Own memberships only
  SELECT count(*) INTO v_cnt FROM public.memberships;
  IF v_cnt <> 1 OR EXISTS (SELECT 1 FROM public.memberships WHERE member_id <> v_mem_a_id) THEN
    RAISE EXCEPTION 'T2 FAIL: Customer A saw wrong memberships (%)', v_cnt;
  END IF;

  -- Own payments only (including cancelled)
  SELECT count(*) INTO v_cnt FROM public.payments;
  SELECT count(*) INTO v_canc_cnt FROM public.payments WHERE cancelled = true;
  IF v_cnt <> 2 OR v_canc_cnt <> 1 OR EXISTS (SELECT 1 FROM public.payments WHERE member_id <> v_mem_a_id) THEN
    RAISE EXCEPTION 'T2 FAIL: Customer A payment check failed (total %, cancelled %)', v_cnt, v_canc_cnt;
  END IF;

  -- Can read gym_settings
  SELECT count(*) INTO v_cnt FROM public.gym_settings;
  IF v_cnt <> 1 THEN RAISE EXCEPTION 'T2 FAIL: Customer A could not read gym_settings'; END IF;

  -- Zero access to member_notes, staff_users, adjustments, reminder_log, enquiries
  SELECT count(*) INTO v_cnt FROM public.member_notes;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T2 FAIL: Customer A read member_notes (%)', v_cnt; END IF;

  SELECT count(*) INTO v_cnt FROM public.staff_users;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T2 FAIL: Customer A read staff_users (%)', v_cnt; END IF;

  SELECT count(*) INTO v_cnt FROM public.adjustments;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T2 FAIL: Customer A read adjustments (%)', v_cnt; END IF;

  SELECT count(*) INTO v_cnt FROM public.reminder_log;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T2 FAIL: Customer A read reminder_log (%)', v_cnt; END IF;

  SELECT count(*) INTO v_cnt FROM public.enquiries;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'T2 FAIL: Customer A read enquiries (%)', v_cnt; END IF;

  -- Customer sees active plans (5) and zero inactive plans
  SELECT count(*) INTO v_cnt FROM public.plans;
  IF v_cnt <> 5 THEN RAISE EXCEPTION 'T2 FAIL: Customer A saw % plans (expected 5 active)', v_cnt; END IF;

  RESET ROLE;
  INSERT INTO test_log (test_case, result)
  VALUES ('2. customer A: read own member/memberships/payments (incl cancelled) & gym_settings; blocked on notes/staff/adjustments/reminder_log', 'PASS');
  RAISE NOTICE 'PASS TEST 2: Customer A sees own data (incl. cancelled payments) and zero restricted tables';
END
$$;

-- ============================================================================
-- TEST 3: CUSTOMER A WRITE / ESCALATION BLOCKS
-- ============================================================================
DO $$
DECLARE
  v_cust_a_uid uuid := '33333333-3333-3333-3333-333333333333';
  v_mem_a_id   uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  v_pro_id     uuid;
  v_pay_id     uuid;
  v_rows       integer;
BEGIN
  RESET ROLE;
  SELECT id INTO v_pro_id FROM public.plans WHERE name = 'Pro';
  SELECT id INTO v_pay_id FROM public.payments WHERE member_id = v_mem_a_id AND cancelled = false LIMIT 1;

  PERFORM pg_temp.set_claims('authenticated', v_cust_a_uid);

  -- Cannot update members, memberships, or plans
  UPDATE public.members SET name = 'Hacked' WHERE id = v_mem_a_id;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'T3 FAIL: Customer A updated members'; END IF;

  UPDATE public.memberships SET end_date = CURRENT_DATE + 3650 WHERE member_id = v_mem_a_id;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'T3 FAIL: Customer A updated memberships'; END IF;

  UPDATE public.plans SET price = 0 WHERE id = v_pro_id;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'T3 FAIL: Customer A updated plans'; END IF;

  -- Cannot insert payments directly
  BEGIN
    INSERT INTO public.payments (member_id, member_name, member_phone, amount, method, received_by)
    VALUES (v_mem_a_id, 'Customer A', '+91 98111 00001', 1, 'Cash', 'Self');
    RAISE EXCEPTION 'T3 FAIL: Customer A inserted payment directly';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  -- Cannot promote self in staff_users
  BEGIN
    INSERT INTO public.staff_users (id, name, email, phone, role, active)
    VALUES (v_cust_a_uid, 'Hacker', 'cust.a@example.com', '+910000000000', 'owner', true);
    RAISE EXCEPTION 'T3 FAIL: Customer A inserted into staff_users';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  -- Cannot call rpc_add_days or rpc_cancel_payment
  BEGIN
    PERFORM public.rpc_add_days(v_mem_a_id, 30, 'Free hack');
    RAISE EXCEPTION 'T3 FAIL: Customer A called rpc_add_days';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%Not authorized%' THEN RAISE; END IF;
  END;

  BEGIN
    PERFORM public.rpc_cancel_payment(v_pay_id, 'Refund hack');
    RAISE EXCEPTION 'T3 FAIL: Customer A called rpc_cancel_payment';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%Only the gym owner%' THEN RAISE; END IF;
  END;

  RESET ROLE;
  INSERT INTO test_log (test_case, result)
  VALUES ('3. customer A: blocked from updating members/memberships/plans, inserting payments/staff_users, calling admin RPCs', 'PASS');
  RAISE NOTICE 'PASS TEST 3: Customer A blocked from all direct writes, staff escalation, and admin RPCs';
END
$$;

-- ============================================================================
-- TEST 4 & TEST 5: STAFF BOUNDARIES + STAFF ALLOWED RPCs & AUTHOR STAMPING
-- ============================================================================
DO $$
DECLARE
  v_staff_uid  uuid := '22222222-2222-2222-2222-222222222222';
  v_owner_uid  uuid := '11111111-1111-1111-1111-111111111111';
  v_nolink_uid uuid := '55555555-5555-5555-5555-555555555555';
  v_mem_a_id   uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  v_mem_b_id   uuid := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  v_mem_rem_id uuid := 'cccccccc-cccc-cccc-cccc-cccccccccccc';

  v_pro_id     uuid;
  v_legacy_id  uuid;
  v_ms_b_id    uuid;
  v_pay_a_ok   uuid;
  v_rows       integer;
  v_res        jsonb;
  v_note_id    uuid;
  v_note_auth  text;
  v_enq_cnt    integer;
BEGIN
  RESET ROLE;
  SELECT id INTO v_pro_id FROM public.plans WHERE name = 'Pro';
  SELECT id INTO v_legacy_id FROM public.plans WHERE name = 'Legacy Plan';
  SELECT id INTO v_ms_b_id FROM public.memberships WHERE member_id = v_mem_b_id LIMIT 1;
  SELECT id INTO v_pay_a_ok FROM public.payments WHERE member_id = v_mem_a_id AND cancelled = false LIMIT 1;

  PERFORM pg_temp.set_claims('authenticated', v_staff_uid);

  -- Test 4a: Staff cannot insert payments or memberships directly
  BEGIN
    INSERT INTO public.payments (member_id, member_name, member_phone, amount, method, received_by)
    VALUES (v_mem_a_id, 'Spoof', '+91 00000 00000', 500, 'Cash', 'Fake Owner');
    RAISE EXCEPTION 'T4 FAIL: Staff inserted payment directly';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    INSERT INTO public.memberships (member_id, plan_id, plan_name, price_paid, start_date, end_date, created_by)
    VALUES (v_mem_a_id, v_pro_id, 'Pro', 0, CURRENT_DATE, CURRENT_DATE + 30, 'Fake');
    RAISE EXCEPTION 'T4 FAIL: Staff inserted membership directly';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  -- Test 4b: Staff cannot set or change auth_user_id on members
  BEGIN
    INSERT INTO public.members (auth_user_id, name, phone, email)
    VALUES (v_nolink_uid, 'Spoof Linked', '+91 98111 99999', 'spoof@example.com');
    RAISE EXCEPTION 'T4 FAIL: Staff set auth_user_id on INSERT';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%service role%' THEN RAISE; END IF;
  END;

  BEGIN
    UPDATE public.members SET auth_user_id = v_nolink_uid WHERE id = v_mem_a_id;
    RAISE EXCEPTION 'T4 FAIL: Staff changed auth_user_id on UPDATE';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%service role%' THEN RAISE; END IF;
  END;

  -- Test 4c: Staff cannot cancel a payment
  BEGIN
    PERFORM public.rpc_cancel_payment(v_pay_a_ok, 'Staff cancel attempt');
    RAISE EXCEPTION 'T4 FAIL: Staff cancelled a payment';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%Only the gym owner%' THEN RAISE; END IF;
  END;

  -- Test 4d: Staff cannot edit plans, gym_settings, or change roles in staff_users
  UPDATE public.plans SET price = 1 WHERE id = v_pro_id;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'T4 FAIL: Staff updated plans'; END IF;

  UPDATE public.gym_settings SET phone = '0000000000' WHERE id = 1;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'T4 FAIL: Staff updated gym_settings'; END IF;

  UPDATE public.staff_users SET role = 'owner' WHERE id = v_staff_uid;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'T4 FAIL: Staff changed role in staff_users'; END IF;

  -- Staff CAN read and update enquiries
  SELECT count(*) INTO v_enq_cnt FROM public.enquiries;
  IF v_enq_cnt < 1 THEN RAISE EXCEPTION 'T4 FAIL: Staff could not read enquiries'; END IF;
  UPDATE public.enquiries SET status = 'contacted' WHERE status = 'new';

  -- Test 5a: Staff CAN renew via rpc_renew_membership (server stamps created_by & received_by)
  v_res := public.rpc_renew_membership(v_mem_a_id, v_pro_id, CURRENT_DATE + 26, 2799, 'UPI', 'Desk renewal');
  IF (v_res->'membership'->>'created_by') <> 'Neha Staff'
     OR (v_res->'payment'->>'received_by') <> 'Neha Staff' THEN
    RAISE EXCEPTION 'T5 FAIL: rpc_renew_membership server stamping mismatch: %', v_res;
  END IF;

  -- Reject removed member & inactive plan in rpc_renew_membership
  BEGIN
    PERFORM public.rpc_renew_membership(v_mem_rem_id, v_pro_id, CURRENT_DATE, 2799, 'Cash');
    RAISE EXCEPTION 'T5 FAIL: rpc_renew_membership allowed removed member';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%removed member%' THEN RAISE; END IF;
  END;

  BEGIN
    PERFORM public.rpc_renew_membership(v_mem_a_id, v_legacy_id, CURRENT_DATE, 999, 'Cash');
    RAISE EXCEPTION 'T5 FAIL: rpc_renew_membership allowed inactive plan';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%inactive plan%' THEN RAISE; END IF;
  END;

  -- Test 5b: Staff CAN record payment via rpc_record_payment, and membership ownership is enforced
  v_res := public.rpc_record_payment(v_mem_a_id, 500, 'Cash', NULL, 'PT session');
  IF (v_res->>'received_by') <> 'Neha Staff' OR (v_res->>'member_name') <> 'Customer A' THEN
    RAISE EXCEPTION 'T5 FAIL: rpc_record_payment server stamping mismatch: %', v_res;
  END IF;

  BEGIN
    PERFORM public.rpc_record_payment(v_mem_a_id, 500, 'Cash', v_ms_b_id, 'Cross-member link');
    RAISE EXCEPTION 'T5 FAIL: rpc_record_payment accepted membership from another member';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%does not belong%' THEN RAISE; END IF;
  END;

  BEGIN
    PERFORM public.rpc_record_payment(v_mem_rem_id, 500, 'Cash');
    RAISE EXCEPTION 'T5 FAIL: rpc_record_payment accepted removed member';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%removed member%' THEN RAISE; END IF;
  END;

  -- Test 5c: Staff can add a note and author is forced by BEFORE INSERT trigger
  INSERT INTO public.member_notes (member_id, text, author)
  VALUES (v_mem_a_id, 'Spoof attempt note', 'Vikram Owner')
  RETURNING id, author INTO v_note_id, v_note_auth;

  IF v_note_auth <> 'Neha Staff' THEN
    RAISE EXCEPTION 'T5 FAIL: note author was %, expected Neha Staff', v_note_auth;
  END IF;

  -- Also verify non-staff authenticated user fails note trigger
  PERFORM pg_temp.set_claims('authenticated', v_nolink_uid);
  BEGIN
    INSERT INTO public.member_notes (member_id, text, author)
    VALUES (v_mem_a_id, 'Unauthorized note', 'Anyone');
    RAISE EXCEPTION 'T5 FAIL: non-staff inserted note';
  EXCEPTION WHEN insufficient_privilege OR raise_exception THEN NULL;
  END;

  RESET ROLE;
  INSERT INTO test_log (test_case, result)
  VALUES ('4 & 5. staff: blocked from direct inserts/auth_user_id/cancel/plans/settings/roles; allowed renew, record_payment, stamped note', 'PASS');
  RAISE NOTICE 'PASS TEST 4 & 5: Staff hardening, RPCs, and note author stamping verified';
END
$$;

-- ============================================================================
-- TEST 6: OWNER CAN CANCEL PAYMENT AND EDIT PLANS (+ updated_at trigger)
-- ============================================================================
DO $$
DECLARE
  v_owner_uid uuid := '11111111-1111-1111-1111-111111111111';
  v_mem_a_id  uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  v_pay_a_ok  uuid;
  v_res       jsonb;
  v_old_ts    timestamptz;
  v_new_ts    timestamptz;
BEGIN
  RESET ROLE;
  SELECT id INTO v_pay_a_ok FROM public.payments WHERE member_id = v_mem_a_id AND cancelled = false LIMIT 1;
  SELECT updated_at INTO v_old_ts FROM public.plans WHERE name = 'Pro';

  PERFORM pg_temp.set_claims('authenticated', v_owner_uid);

  v_res := public.rpc_cancel_payment(v_pay_a_ok, 'Verified reversal');
  IF (v_res->>'cancelled')::boolean IS NOT TRUE OR (v_res->>'cancelled_by') <> 'Vikram Owner' THEN
    RAISE EXCEPTION 'T6 FAIL: Owner payment cancellation failed: %', v_res;
  END IF;

  UPDATE public.plans
  SET price = 2899
  WHERE name = 'Pro'
  RETURNING updated_at INTO v_new_ts;

  IF v_new_ts IS NULL OR v_new_ts < v_old_ts THEN
    RAISE EXCEPTION 'T6 FAIL: plans.updated_at trigger did not update';
  END IF;

  RESET ROLE;
  INSERT INTO test_log (test_case, result)
  VALUES ('6. owner: cancelled payment via rpc_cancel_payment and updated plan with updated_at trigger', 'PASS');
  RAISE NOTICE 'PASS TEST 6: Owner cancelled payment and edited plan';
END
$$;

-- ============================================================================
-- TEST 7: DUPLICATE EMAIL REJECTED CASE-INSENSITIVELY (ACTIVE MEMBERS ONLY)
-- ============================================================================
DO $$
DECLARE
  v_staff_uid uuid := '22222222-2222-2222-2222-222222222222';
BEGIN
  PERFORM pg_temp.set_claims('authenticated', v_staff_uid);

  BEGIN
    INSERT INTO public.members (name, phone, email)
    VALUES ('Dup A', '+91 98111 11111', 'CUST.A@EXAMPLE.COM');
    RAISE EXCEPTION 'T7 FAIL: case-insensitive duplicate active email was allowed';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;

  -- Removed member email MAY be reused by a new active member
  INSERT INTO public.members (name, phone, email)
  VALUES ('Rejoined R', '+91 98111 22222', 'REMOVED@EXAMPLE.COM');

  RESET ROLE;
  INSERT INTO test_log (test_case, result)
  VALUES ('7. members: duplicate active email rejected case-insensitively; removed email reusable', 'PASS');
  RAISE NOTICE 'PASS TEST 7: Case-insensitive active email uniqueness verified';
END
$$;

-- ============================================================================
-- TEST 8: rpc_set_my_whatsapp
-- ============================================================================
DO $$
DECLARE
  v_cust_a_uid uuid := '33333333-3333-3333-3333-333333333333';
  v_nolink_uid uuid := '55555555-5555-5555-5555-555555555555';
  v_mem_b_id   uuid := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  v_res        jsonb;
  v_b_opt_in   boolean;
BEGIN
  -- Valid linked customer opt-in
  PERFORM pg_temp.set_claims('authenticated', v_cust_a_uid);
  v_res := public.rpc_set_my_whatsapp('+919876543210', true);
  IF (v_res->>'whatsapp_opt_in')::boolean IS NOT TRUE
     OR (v_res->>'whatsapp_number') <> '+919876543210'
     OR (v_res->>'whatsapp_opt_in_at') IS NULL
     OR (v_res->>'whatsapp_opted_out_at') IS NOT NULL THEN
    RAISE EXCEPTION 'T8 FAIL: opt-in response mismatch: %', v_res;
  END IF;

  -- Reject invalid non-E.164 number
  BEGIN
    PERFORM public.rpc_set_my_whatsapp('9876543210', true);
    RAISE EXCEPTION 'T8 FAIL: accepted invalid non-E.164 WhatsApp number';
  EXCEPTION WHEN raise_exception OR check_violation THEN NULL;
  END;

  -- Reject missing number on opt-in
  BEGIN
    PERFORM public.rpc_set_my_whatsapp(NULL, true);
    RAISE EXCEPTION 'T8 FAIL: accepted NULL WhatsApp number on opt-in';
  EXCEPTION WHEN raise_exception THEN NULL;
  END;

  -- Opt-out preserves number and sets opted_out_at
  v_res := public.rpc_set_my_whatsapp(NULL, false);
  IF (v_res->>'whatsapp_opt_in')::boolean IS NOT FALSE
     OR (v_res->>'whatsapp_number') <> '+919876543210'
     OR (v_res->>'whatsapp_opted_out_at') IS NULL THEN
    RAISE EXCEPTION 'T8 FAIL: opt-out response mismatch: %', v_res;
  END IF;

  -- Verify Customer B was NOT modified
  RESET ROLE;
  SELECT whatsapp_opt_in INTO v_b_opt_in FROM public.members WHERE id = v_mem_b_id;
  IF v_b_opt_in IS NOT FALSE THEN
    RAISE EXCEPTION 'T8 FAIL: Customer B whatsapp_opt_in was altered';
  END IF;

  -- Logged-in user with NO linked member row is rejected
  PERFORM pg_temp.set_claims('authenticated', v_nolink_uid);
  BEGIN
    PERFORM public.rpc_set_my_whatsapp('+919876543210', true);
    RAISE EXCEPTION 'T8 FAIL: user with no member row updated whatsapp';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM NOT LIKE '%No linked member profile%' THEN RAISE; END IF;
  END;

  RESET ROLE;
  INSERT INTO test_log (test_case, result)
  VALUES ('8. rpc_set_my_whatsapp: linked opt-in/out works; invalid number & unlinked user rejected', 'PASS');
  RAISE NOTICE 'PASS TEST 8: rpc_set_my_whatsapp opt-in, opt-out, validation, and unlinked denial verified';
END
$$;

SELECT seq, test_case, result FROM test_log ORDER BY seq;

ROLLBACK;
