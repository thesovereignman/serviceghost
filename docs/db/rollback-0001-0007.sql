-- Roll back migrations 0001-0003 and 0005-0007 (operator identity, business
-- assessment, RLS lockdown, email guard, intake limits, intake evidence and
-- country) and delete every ledger row after the 0000 baseline, including
-- 0004's. 0007 only adds columns, an index and checks to intake_attempts and
-- assessment_cases, which are dropped below. Leaves every pre-existing table
-- and row untouched, and keeps the 0000 baseline ledger row.
--
-- 0004 (story_only_leaks) is deliberately NOT undone: it only makes the
-- schema describe production's own state (RLS on, the 13 seeded story
-- columns on prospect_scorecards, the 0000 constraint names). Dropping those
-- columns would destroy seeded copy. A later reapply reruns 0004 as a no-op.
--
-- DESTRUCTIVE for the 17 new tables: any operator accounts, assessment cases,
-- plans and outbox rows, the email send log, the email suppression list, the
-- marketing opt-outs and the intake counters are deleted. Export
-- email_suppressions and email_marketing_opt_outs first if the rollback is
-- followed by a reapply: those rows stop mail to people who bounced,
-- complained or unsubscribed. Take a backup first (runbook step 1) and only run this if the
-- new tables must be removed. No CASCADE: if anything unexpected depends on
-- these tables the transaction fails and nothing changes.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
-- 0006 and 0005: no foreign keys.
DROP TABLE IF EXISTS public.intake_attempts;
DROP TABLE IF EXISTS public.email_marketing_opt_outs;
DROP TABLE IF EXISTS public.email_suppressions;
DROP TABLE IF EXISTS public.email_sends;
-- Reverse foreign-key order: children first.
DROP TABLE IF EXISTS public.assessment_events;
DROP TABLE IF EXISTS public.assessment_jobs;
DROP TABLE IF EXISTS public.assessment_outbox;
DROP TABLE IF EXISTS public.assessment_plans;
DROP TABLE IF EXISTS public.assessment_cases;
DROP TABLE IF EXISTS public.platform_mfa_grants;
DROP TABLE IF EXISTS public.tenant_memberships;
DROP TABLE IF EXISTS public.platform_two_factors;
DROP TABLE IF EXISTS public.platform_sessions;
DROP TABLE IF EXISTS public.platform_accounts;
DROP TABLE IF EXISTS public.platform_verifications;
DROP TABLE IF EXISTS public.platform_rate_limits;
DROP TABLE IF EXISTS public.platform_users;
DELETE FROM drizzle.__drizzle_migrations WHERE created_at > 1788417910130;
COMMIT;

-- 0003 also revoked the DEFAULT privileges that granted anon/authenticated
-- access to future public tables. Rolling back does NOT restore them, on
-- purpose: re-granting would expose every new table through the Data API.
-- Only if the founder explicitly wants the pre-0003 defaults back, run as the
-- same role that ran the migration (postgres):
--   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
--   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;
