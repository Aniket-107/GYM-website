-- Diamond Pro Gym — 7-day retention & permanent purge for expired unrenewed members
-- Run AFTER 001_schema.sql and 002_improvements.sql in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- Fully idempotent: safe to run multiple times.

-- 1. Ensure cascades exist if not already applied via 004:
--    - Cascade-delete memberships, adjustments, member_notes (reminder_log already cascades in 002)
--    - Keep historical payment ledger entries (member_id becomes NULL via ON DELETE SET NULL)
ALTER TABLE public.payments
  ALTER COLUMN member_id DROP NOT NULL;

DO $$
DECLARE
  v_con record;
  v_tbl text;
BEGIN
  FOREACH v_tbl IN ARRAY ARRAY['memberships', 'adjustments', 'member_notes']
  LOOP
    FOR v_con IN
      SELECT c.conname
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
      WHERE n.nspname = 'public'
        AND t.relname = v_tbl
        AND c.contype = 'f'
        AND c.confrelid = 'public.members'::regclass
    LOOP
      EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT IF EXISTS %I', v_tbl, v_con.conname);
    END LOOP;

    EXECUTE format(
      'ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (member_id) REFERENCES public.members(id) ON DELETE CASCADE',
      v_tbl,
      v_tbl || '_member_id_fkey'
    );
  END LOOP;

  FOR v_con IN
    SELECT c.conname
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'payments'
      AND c.contype = 'f'
      AND c.confrelid = 'public.members'::regclass
  LOOP
    EXECUTE format('ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS %I', v_con.conname);
  END LOOP;

  ALTER TABLE public.payments
    ADD CONSTRAINT payments_member_id_fkey
    FOREIGN KEY (member_id) REFERENCES public.members(id) ON DELETE SET NULL;
END
$$;

-- 2. RPC + cron helper: permanently delete unpaused, non-removed members whose latest
--    membership expired more than 7 days ago without renewal or added days.
CREATE OR REPLACE FUNCTION public.rpc_purge_expired_members()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_deleted integer := 0;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_active_desk_user() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  DELETE FROM public.members m
  WHERE m.is_removed = false
    AND m.is_paused = false
    AND EXISTS (
      SELECT 1
      FROM public.memberships ms
      WHERE ms.member_id = m.id
    )
    AND (
      SELECT MAX(ms.end_date)
      FROM public.memberships ms
      WHERE ms.member_id = m.id
    ) < (v_today - 7);

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.rpc_purge_expired_members() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_purge_expired_members() TO authenticated;

-- 3. Schedule daily midnight IST cleanup automatically if pg_cron is enabled on the project
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule('purge-expired-members-7d')
    WHERE EXISTS (
      SELECT 1 FROM cron.job WHERE jobname = 'purge-expired-members-7d'
    );

    PERFORM cron.schedule(
      'purge-expired-members-7d',
      '30 18 * * *',
      'SELECT public.rpc_purge_expired_members();'
    );
  END IF;
EXCEPTION
  WHEN undefined_table OR insufficient_privilege THEN
    NULL;
END
$$;
