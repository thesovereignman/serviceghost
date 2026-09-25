-- Read-only production pre-flight (runbook step 2). SELECTs only; safe to run
-- on production with a read-only session:  SET default_transaction_read_only = on;
SET default_transaction_read_only = on;

-- 1. Who am I, and do I own the tables (owners bypass RLS)?
SELECT current_user, r.rolsuper, r.rolbypassrls
FROM pg_roles r WHERE r.rolname = current_user;
SELECT c.relname, pg_get_userbyid(c.relowner) AS owner, c.relrowsecurity AS rls
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'r' ORDER BY c.relname;

-- 2. None of the 13 tables that 0001-0002 create may exist yet (all NULL).
SELECT t AS table_name, to_regclass('public.' || t) AS existing
FROM unnest(ARRAY['platform_users','platform_sessions','platform_accounts','platform_verifications',
  'platform_two_factors','platform_rate_limits','platform_mfa_grants','tenant_memberships',
  'assessment_cases','assessment_jobs','assessment_outbox','assessment_events','assessment_plans']) AS t;

-- 3. Is there a drizzle ledger yet? (expected: NULL before the baseline step)
SELECT to_regclass('drizzle.__drizzle_migrations') AS drizzle_ledger;

-- 4. The two tables the migrations reference must exist with a uuid id.
SELECT table_name, column_name, data_type FROM information_schema.columns
WHERE table_schema = 'public' AND table_name IN ('leads','tenants') AND column_name = 'id';

-- 5. Default privileges that would grant anon/authenticated on new tables.
SELECT pg_get_userbyid(d.defaclrole) AS for_role, n.nspname AS schema, d.defaclobjtype AS object_type, d.defaclacl
FROM pg_default_acl d LEFT JOIN pg_namespace n ON n.oid = d.defaclnamespace
WHERE n.nspname = 'public' OR d.defaclnamespace = 0;

-- 6. Supabase-managed migration history (context only; drizzle never reads it).
SELECT version, name FROM supabase_migrations.schema_migrations ORDER BY version;
