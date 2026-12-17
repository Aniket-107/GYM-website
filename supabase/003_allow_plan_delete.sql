-- Diamond Pro Gym — Allow deleting plans while preserving historical memberships & receipts
-- Run AFTER 001_schema.sql and 002_improvements.sql in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- Fully idempotent: safe to run multiple times.

ALTER TABLE public.memberships
  ALTER COLUMN plan_id DROP NOT NULL;

DO $$
DECLARE
  v_con record;
BEGIN
  FOR v_con IN
    SELECT c.conname
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'memberships'
      AND c.contype = 'f'
      AND c.confrelid = 'public.plans'::regclass
  LOOP
    EXECUTE format('ALTER TABLE public.memberships DROP CONSTRAINT IF EXISTS %I', v_con.conname);
  END LOOP;

  ALTER TABLE public.memberships
    ADD CONSTRAINT memberships_plan_id_fkey
    FOREIGN KEY (plan_id) REFERENCES public.plans(id) ON DELETE SET NULL;
END
$$;
