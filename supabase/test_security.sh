#!/usr/bin/env bash
set -euo pipefail

# Reproduces full local Postgres verification for 001_schema.sql and 002_improvements.sql.
# Usage: DATABASE_URL="postgres://postgres:postgres@localhost:5432/gym_test" ./test_security.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DB_URL="${DATABASE_URL:-postgres://postgres:postgres@localhost:5432/gym_test}"

echo "==> 1. Stubbing Supabase roles and auth schema"
psql "$DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    CREATE ROLE service_role NOLOGIN BYPASSRLS;
  END IF;
END
$$;

CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE IF NOT EXISTS auth.users (
  id uuid PRIMARY KEY,
  email text
);

CREATE OR REPLACE FUNCTION auth.uid()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
SQL

echo "==> 2. Applying 001_schema.sql"
psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$SCRIPT_DIR/001_schema.sql"

echo "==> 3. Applying 002_improvements.sql (first pass)"
psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$SCRIPT_DIR/002_improvements.sql"

echo "==> 4. Applying 002_improvements.sql (second pass — idempotency check)"
psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$SCRIPT_DIR/002_improvements.sql"

echo "==> 5. Granting Supabase-like table privileges so RLS alone enforces access"
psql "$DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT USAGE ON SCHEMA auth TO anon, authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;
SQL

echo "==> 6. Running test_security.sql"
psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$SCRIPT_DIR/test_security.sql"
echo "==> ALL SECURITY TESTS PASSED"
