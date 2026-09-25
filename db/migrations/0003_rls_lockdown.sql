-- 0003_rls_lockdown (hand-written; B3).
--
-- The 13 tables added by 0001 and 0002 hold personal data (operator identity,
-- sessions, MFA secrets, owner emails, answers and plans). Supabase exposes
-- the public schema through its Data API to the anon and authenticated roles,
-- which by default receive grants on every new table. This migration:
--
--   1. enables row level security on each new table, with no policies, so
--      anon/authenticated see nothing even if a grant slips back in;
--   2. revokes every privilege anon and authenticated hold on those tables;
--   3. revokes the default privileges that would grant anon/authenticated
--      access to tables and sequences created later in public by the role
--      that runs migrations.
--
-- The application connects as the table owner (postgres), which bypasses RLS,
-- so the app itself is unaffected. Existing tables are not touched here.
-- On a plain PostgreSQL without the Supabase roles (tests, local), the role
-- steps are skipped and only RLS is enabled. Every statement is idempotent.

ALTER TABLE "platform_users" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "platform_sessions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "platform_accounts" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "platform_verifications" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "platform_two_factors" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "platform_rate_limits" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "platform_mfa_grants" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "tenant_memberships" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "assessment_cases" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "assessment_jobs" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "assessment_outbox" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "assessment_events" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "assessment_plans" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DO $$
DECLARE
  api_role text;
BEGIN
  FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
      EXECUTE format(
        'REVOKE ALL ON TABLE public.platform_users, public.platform_sessions, public.platform_accounts, '
        'public.platform_verifications, public.platform_two_factors, public.platform_rate_limits, '
        'public.platform_mfa_grants, public.tenant_memberships, public.assessment_cases, '
        'public.assessment_jobs, public.assessment_outbox, public.assessment_events, '
        'public.assessment_plans FROM %I',
        api_role
      );
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', api_role);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', api_role);
    END IF;
  END LOOP;
END $$;
