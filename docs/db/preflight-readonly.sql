-- Read-only production pre-flight (runbook step 2). SELECTs only; safe to run
-- on production with a read-only session:  SET default_transaction_read_only = on;
SET default_transaction_read_only = on;

-- 1. Who am I, and do I own the tables (owners bypass RLS)?
SELECT current_user, r.rolsuper, r.rolbypassrls
FROM pg_roles r WHERE r.rolname = current_user;
SELECT c.relname, pg_get_userbyid(c.relowner) AS owner, c.relrowsecurity AS rls
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'r' ORDER BY c.relname;

-- 2. None of the 17 tables that 0001, 0002, 0005 and 0006 create may exist yet (all NULL).
SELECT t AS table_name, to_regclass('public.' || t) AS existing
FROM unnest(ARRAY['platform_users','platform_sessions','platform_accounts','platform_verifications',
  'platform_two_factors','platform_rate_limits','platform_mfa_grants','tenant_memberships',
  'assessment_cases','assessment_jobs','assessment_outbox','assessment_events','assessment_plans',
  'email_sends','email_suppressions','email_marketing_opt_outs','intake_attempts']) AS t;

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

-- 7. Known drift that 0004 covers (runbook section 3). Expected on production:
--    46 columns on prospect_scorecards, including the 13 story columns below
--    (they hold seeded copy: record the non-null count and compare it after
--    the apply; NEVER drop these columns) ...
SELECT count(*) AS prospect_scorecards_columns FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'prospect_scorecards';
SELECT column_name, data_type, is_nullable FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'prospect_scorecards'
  AND (column_name = 'fix_on_call' OR column_name LIKE 'story\_leak\_%') ORDER BY column_name;
SELECT count(*) FILTER (WHERE story_leak_1_title IS NOT NULL) AS seeded_story_rows,
       count(*) FILTER (WHERE fix_on_call IS NOT NULL) AS seeded_fix_rows
FROM public.prospect_scorecards;
-- ... and the 6 default-named constraints that 0004 renames to the 0000 names.
SELECT conrelid::regclass AS table_name, conname FROM pg_constraint
WHERE connamespace = 'public'::regnamespace AND conname IN (
  'account_signals_tenant_id_fkey', 'landing_pages_tenant_id_fkey', 'landing_page_sections_landing_page_id_fkey',
  'webhook_deliveries_tenant_id_fkey', 'tenants_slug_key', 'tenants_crm_account_id_key',
  'account_signals_tenant_id_tenants_id_fk', 'landing_pages_tenant_id_tenants_id_fk',
  'landing_page_sections_landing_page_id_landing_pages_id_fk', 'webhook_deliveries_tenant_id_tenants_id_fk',
  'tenants_slug_unique', 'tenants_crm_account_id_unique')
ORDER BY 1, 2;
