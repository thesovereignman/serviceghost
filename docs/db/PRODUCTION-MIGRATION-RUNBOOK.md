# Production migration runbook: 0001–0007

**Scope:** apply `0001_operator_identity`, `0002_business_assessment`, `0003_rls_lockdown`, `0004_story_only_leaks`, `0005_email_guard` and `0006_intake_limits` to the production database (Supabase project `veiaffbeobrgpzrnggbq`, PostgreSQL 17.6) without losing existing tables or data.

**Who:** the founder runs or approves every step that touches production. An agent may prepare, rehearse and read. No agent writes to production without explicit approval.

**Never run `db:push` (`drizzle-kit push`) or a bare `drizzle-kit migrate` against production.** A push would offer to drop the 7 production tables the schema does not model. Before 0004, it would also have disabled RLS on the 10 baseline tables, because `db/schema.ts` did not declare it; `schema.ts` now declares RLS on every table. `drizzle.config.ts` refuses `push` and `migrate` for any non-local host, and `npm run db:migrate` is the guarded runner below. Use only that runner.

## 1. What the chain is

| File | What it does | Touches existing tables? |
|---|---|---|
| `0000_flowery_ultragirl` | Main's full baseline: 10 tables (leads, prospects, prospect_scorecards, tenants, …) | Already in production (built by `db:push` and Supabase migrations). **Never run on production.** The baseline row records it as applied (section 5). |
| `0001_operator_identity` | Creates 8 tables: `platform_users`, `platform_sessions`, `platform_accounts`, `platform_verifications`, `platform_two_factors`, `platform_rate_limits`, `platform_mfa_grants`, `tenant_memberships` | Adds an inbound foreign key to `tenants` only. No column, row or rewrite change. |
| `0002_business_assessment` | Creates 5 tables: `assessment_cases`, `assessment_jobs`, `assessment_outbox`, `assessment_events`, `assessment_plans`, with partial unique indexes on the outbox | Adds inbound foreign keys to `leads` and `platform_users` only. |
| `0003_rls_lockdown` (hand-written) | Enables RLS (no policies) on the 13 new tables. Revokes `anon`/`authenticated` on them. Revokes the default privileges that would grant those roles on future `public` tables and sequences **created by `postgres`, the migration role** | No. Existing tables keep their RLS state and grants. |
| `0004_story_only_leaks` (generated, hand-guarded) | Makes the schema describe production's known drift (section 3): RLS on the 10 baseline tables, the 13 story columns on `prospect_scorecards`, and the 0000 names for 6 constraints production created with default names | On production only the 6 constraint renames change anything. `ENABLE ROW LEVEL SECURITY` is already on, and `ADD COLUMN IF NOT EXISTS` finds the columns already there, so their seeded data is untouched. On a database built from 0000 it enables RLS, adds the columns, and the renames do nothing. |
| `0005_email_guard` (generated, hand-guarded) | Creates 2 tables for the email guard (`docs/email/SES-RULES.md`): `email_sends` (one row per send: campaign, stream, object id, recipient and domain **hashes**, status, SES MessageId) and `email_suppressions` (hard bounces, complaints, unsubscribes, keyed by recipient hash). Enables RLS (no policies) and revokes `anon`/`authenticated` on both | No. No foreign keys, no change to any existing table. |
| `0006_intake_limits` (generated, hand-guarded) | Creates 2 tables: `email_marketing_opt_outs` (people who stopped reminders and other marketing only, keyed by recipient **hash**; unlike `email_suppressions` it never blocks the scorecard, the plan or a sign-in link) and `intake_attempts` (one row per accepted public-form submission: keyed **hashes** of the client IP, the recipient and the recipient's registrable domain, for the intake caps; the app prunes rows older than two days). Enables RLS (no policies) and revokes `anon`/`authenticated` on both | No. No foreign keys, no change to any existing table. |

0001–0003, 0005 and 0006 never alter an existing table. They use `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, foreign keys inside `DO … EXCEPTION WHEN duplicate_object`, and idempotent `ENABLE RLS`/`REVOKE`. 0004 alters existing tables only in idempotent ways: `ENABLE ROW LEVEL SECURITY`, `ADD COLUMN IF NOT EXISTS … text`, and `RENAME CONSTRAINT` inside a `DO` block that runs only when the production name exists and the 0000 name is free. 0007 changes only tables that 0002 and 0006 create (`assessment_cases`, `intake_attempts`): three nullable `ADD COLUMN IF NOT EXISTS` columns, one `CREATE INDEX IF NOT EXISTS`, and two widened `CHECK` constraints replaced by `DROP CONSTRAINT IF EXISTS` then `ADD CONSTRAINT` (every old value stays valid). Apart from those constraint drops there is no `DROP`, `TRUNCATE`, `DELETE`, `UPDATE` or column change anywhere in 0001–0007, and `lib/platform/database.integration.test.ts` enforces that. The drizzle migrator runs all pending files in **one transaction**, so a failure leaves nothing behind.

**Locks.** Adding a foreign key takes a brief `SHARE ROW EXCLUSIVE` lock on the referenced table (`tenants`, `leads`, `platform_users`). 0004's `ENABLE ROW LEVEL SECURITY` and `RENAME CONSTRAINT` take a brief `ACCESS EXCLUSIVE` lock on each of the 10 baseline tables, `leads` included. That blocks reads and writes on each table for milliseconds. With `lock_timeout=5s` the migration fails fast instead of queueing behind a long transaction; retry in a quieter minute.

**Default privileges.** Production has two `public` default ACLs. The one owned by `postgres` is what 0003 revokes. The one owned by `supabase_admin` also grants tables, sequences and functions to `anon`/`authenticated`, and 0003, running as `postgres`, cannot revoke it. It applies only to objects `supabase_admin` creates. Today all 17 production tables are owned by `postgres`, including those created through Supabase MCP migrations, so nothing is exposed through it. Check the owner (pre-flight query 1) whenever a table is added outside this chain.

### How this relates to `supabase_migrations`

Production's schema history lives in `supabase_migrations.schema_migrations`, not in a drizzle ledger. It changes (agents have applied migrations directly), so **re-list it with pre-flight query 6 before applying**. The entries at the time of writing:

- `20260716114347 add_missing_funnel_and_tenant_tables`
- `20260822221708 scorecard_runs`
- `20260925… create_prospect_scorecards_if_missing` plus 5 Path A data seeds (applied by a Cursor agent on 2026-09-25)
- `enable_rls_on_public_tables` (2026-09-25; RLS on all 17 public tables, no policies)
- `20260925095800 story_only_leaks` (13 text columns on `prospect_scorecards`, from the unmerged branch `origin/cursor/scorecard-story-only-d366`), then the data seeds `20260925095833 seed_story_only_leaks_three` and `20260925100436 seed_immaculate_finish_path_a`

Drizzle never reads that table, and the Supabase CLI has no local migrations in this repository, so the two histories do not interfere. After this runbook, **drizzle's ledger (`drizzle.__drizzle_migrations`) is the record for 0001+**. Do not also re-create these tables or columns through Supabase migrations. Recording a note row in `supabase_migrations` is optional and purely informational.

Production also holds 7 tables that `db/schema.ts` does not model (`scorecard_runs`, `work_items`, `research_evidence`, `scorecard_artifacts`, `workflow_activities`, `workflow_handoffs`, `ghl_sync_events`). The migrations never reference them.

### Other branches that carry migrations

- `origin/cursor/scorecard-story-only-d366` has its own un-journaled `db/migrations/0001_story_only_leaks.sql` (plain `ADD COLUMN`). It clashes with `0001_operator_identity` and would fail on production. That branch must delete that file and its `db/schema.ts` column block, then rebase onto this chain; 0004 already models the columns.
- `origin/cursor/scorecard-social-presence-b5ee` has a journaled `0001_add_scorecard_social_presence` with `when` 1789716183702, older than 0003. Appended after 0006 as it is, the drizzle migrator would skip it silently, because it applies only files whose `when` is later than the newest ledger row. The guarded runner now refuses any journal whose `when` values are not strictly increasing. Regenerate that migration with `drizzle-kit generate` on top of the latest migration (0006).

## 2. Prerequisites

1. **PostgreSQL 17 client tools.** `pg_dump` refuses to dump a server with a newer major version, and production is 17.6. The only toolchain on the agent machine today is PostgreSQL 16.6 (`~/.local/pgsql/bin`), which cannot run sections 3 and 4. Install PostgreSQL 17 on the machine that runs this runbook, for example `brew install postgresql@17`, which puts the binaries in `/opt/homebrew/opt/postgresql@17/bin`. Then export `PGBIN` to that directory. Every command below calls `"$PGBIN/…"`. `scripts/platform-test-db.sh` uses the same `PGBIN` and refuses a server older than 17 unless `SG_TEST_ALLOW_OLD_PG=1` is set (acceptable for unit and integration tests, **not** for this rehearsal). An alternative for section 4 is a Supabase branch of the project as the rehearsal target.
2. **Connection.** Use the **direct** connection (`db.veiaffbeobrgpzrnggbq.supabase.co:5432`) or the **session** pooler (port 5432), as role `postgres`. Put it only in `MIGRATION_DATABASE_URL` in your own shell, and never commit it or paste it into chat:
   `export MIGRATION_DATABASE_URL='postgres://postgres:…@db.veiaffbeobrgpzrnggbq.supabase.co:5432/postgres?sslmode=require'`
   Every production command below uses that variable. The runner refuses the transaction pooler (port 6543). It also runs `SET lock_timeout = '5s'` and `SET statement_timeout = '60s'` on its single session, prints `current_setting()` for both in the dry-run JSON (`sessionLimits`), and refuses to apply unless they read `5s` and `1min`. A pooler that drops them is therefore caught.
3. **Backup.** Either confirm a Supabase Pro daily backup (or point-in-time recovery) newer than the last write you care about, and record the restore point, or take a manual dump from a trusted machine:
   `"$PGBIN/pg_dump" --format=custom --no-owner --file=sg-prod-$(date +%Y%m%d%H%M).dump "$MIGRATION_DATABASE_URL"`
   Keep it off the repository and out of chat.
4. **Quiet window.** Low form traffic. Nothing else migrating.
5. **Founder gates before merge (email).** The branch changes how every email is sent, so check these in the AWS and Vercel consoles before merging. None of them is visible from the code, and the K3-a fallback would otherwise hide a failure (staff alerts keep arriving through Resend while owner confirmations and Path A stop):
   - **IAM.** The key behind production `AWS_ACCESS_KEY_ID` (or the OIDC role, once `AWS_ROLE_ARN` is set) must allow `ses:SendEmail` on `arn:aws:ses:us-west-2:195458690489:identity/tx.serviceghostmail.com` **and** on `arn:aws:ses:us-west-2:195458690489:configuration-set/sg-tx` (and `configuration-set/sg-news`, and `identity/news.serviceghostmail.com` for later reminders), with no `ses:FromAddress` or identity condition pinned to the old `SES_FROM_EMAIL`. main sent without a configuration set from `SES_FROM_EMAIL`; the branch always sends with `sg-tx`, `TenantName` and a `tx.` From. The key's scope is unverified today (SES-RULES §7 rows 11 and 14).
   - **`SES_FROM_EMAIL` and replies.** Read the Production value of `SES_FROM_EMAIL` (the branch no longer uses it). If it is a mailbox that receives mail, set `SES_REPLY_TO` to that address in Production, so replies to Path A (its copy says "Just reply to this email") still reach someone. If it is the default `scorecards@news.serviceghostmail.com` (no MX), nothing changes.
   - **`SG_EMAIL_HASH_SECRET`.** Set it (32+ random characters, Production and Preview, marked Sensitive) before the first deploy, and never rotate it. Without it the guard refuses every send in production (`email_hash_unavailable`).
   - **Turnstile on the legacy forms.** Owner confirmations from `/assessment` and the homepage now need a passed Turnstile challenge (SES-RULES P6). Set `NEXT_PUBLIC_ASSESSMENT_TURNSTILE_SITE_KEY`, `SG_ASSESSMENT_TURNSTILE_SECRET_KEY` and `SG_ASSESSMENT_PUBLIC_ORIGIN=https://serviceghost.ai`, then redeploy. Until then leads, staff alerts and the CRM sync work as before, but no owner confirmation is sent. Or record an accepted P6 exception in SES-RULES §6 row 3.
6. **Order.** Migrate first, then merge and deploy the branch (merging to main deploys production). The deployed app keeps every `SG_ASSESSMENT_*` switch and `SG_PLATFORM_ENABLED` off, and the `/api/assessment/sweep` cron returns `skipped: assessment_disabled` without opening a database connection (unless the SES event queue URLs are set; it then drains bounces and complaints into `email_suppressions`, which needs 0005). **The email guard, however, is live on every send from the first deploy:** the internal new-lead alert, the legacy form confirmation and the Path A button all write `email_sends` (0005), and the guard reads `email_suppressions`. Deployed before 0005, every send fails closed: the confirmation is not sent, the Path A button returns an error, and the lead alert falls back to Resend for the staff allowlist (exception K3-a). The public forms also write `intake_attempts` (0006, with the consent-evidence columns and the widened checks of 0007) and the unsubscribe links write `email_marketing_opt_outs` (0006): deployed before 0006 and 0007, the lead forms still save the lead and alert staff but the legacy form sends no owner confirmation, and the unsubscribe buttons return an error, so apply 0006 and 0007 in the same run as 0005. The private `/assessment/result/…` and `/portal` pages read the 0001–0002 tables, so a deploy before the migration would also return errors there. Never switch anything on before the migration.

## 3. Read-only pre-flight (production)

**Requires PostgreSQL 17 client tools** (section 2.1).

Run `docs/db/preflight-readonly.sql` in a read-only session (it sets `default_transaction_read_only = on`):
`"$PGBIN/psql" "$MIGRATION_DATABASE_URL" -f docs/db/preflight-readonly.sql`

Confirm:

- the connecting role owns the public tables (the app relies on the owner bypassing RLS). Record the owner and the role in `DATABASE_URL`;
- all 17 new table names return `NULL` (none exist yet). **If any exists, stop**: someone ran `db:push` or a branch migration;
- `drizzle.__drizzle_migrations` does not exist yet;
- `leads.id` and `tenants.id` are `uuid`;
- query 7: `prospect_scorecards` has 46 columns, including the 13 story columns, all `text` and nullable. **Record `seeded_story_rows` and `seeded_fix_rows`**, which you compare after the apply. The 6 default-named constraints are listed.

Then prove production matches the baseline for the 10 modelled tables:

```sh
# Schema only: no customer data leaves production.
"$PGBIN/pg_dump" --schema-only --no-owner --no-privileges --schema=public "$MIGRATION_DATABASE_URL" > /tmp/prod-schema.sql

# A scratch database built from 0000 alone (disposable local PostgreSQL 17 cluster).
eval "$(PGBIN="$PGBIN" scripts/platform-test-db.sh)"
"$PGBIN/createdb" -h "$SG_TEST_PG_SOCKET" -p 55439 sg_baseline_ref
awk 'BEGIN{RS="--> statement-breakpoint"} {print $0 ";"}' db/migrations/0000_flowery_ultragirl.sql \
  | "$PGBIN/psql" -h "$SG_TEST_PG_SOCKET" -p 55439 -d sg_baseline_ref -v ON_ERROR_STOP=1 -q
"$PGBIN/pg_dump" --schema-only --no-owner --no-privileges --schema=public -h "$SG_TEST_PG_SOCKET" -p 55439 sg_baseline_ref > /tmp/ref-schema.sql
```

Compare the `CREATE TABLE`, constraint and index definitions of the 10 baseline tables in both files.

**Known drift, expected and covered by 0004. Do not "fix" it by hand:**

| Difference | Why | What 0004 does |
|---|---|---|
| 13 extra `text` columns on `prospect_scorecards`: `fix_on_call`, `story_leak_{1,2,3}_{title,observation,job_cost,door}` | Supabase migration `20260925095800 story_only_leaks`, then seeded with live copy | `ADD COLUMN IF NOT EXISTS`: no-op on production. **Never drop these columns**; they hold seeded data |
| RLS enabled on all 10 tables | `enable_rls_on_public_tables` | `ENABLE ROW LEVEL SECURITY`: no-op on production |
| Constraint names `account_signals_tenant_id_fkey`, `landing_pages_tenant_id_fkey`, `landing_page_sections_landing_page_id_fkey`, `webhook_deliveries_tenant_id_fkey`, `tenants_slug_key`, `tenants_crm_account_id_key` (0000: `…_tenants_id_fk`, `…_landing_pages_id_fk`, `tenants_slug_unique`, `tenants_crm_account_id_unique`) | Built by `db:push` / Supabase with PostgreSQL's default names; definitions are otherwise identical | Guarded `RENAME CONSTRAINT` to the 0000 names, so later drizzle migrations that name them work on production |
| The 7 unmodelled tables; grants | Not part of the drizzle schema | Nothing |

**Any other** column, type, nullability, default, key or index difference on the 10 tables means production has drifted again. **Stop** and model it in `db/schema.ts` with a new guarded migration (as 0004 does) before baselining. Never resolve it by dropping anything on production.

## 4. Rehearsal on a schema-only restore (required)

Do this on a scratch database, never production. Use the local **PostgreSQL 17** cluster from section 3 (or a Supabase branch). A PostgreSQL 16 cluster cannot restore a PostgreSQL 17 dump reliably and does not count as a rehearsal.

```sh
# a) Supabase's Data API roles and their default grants, so 0003's revokes are really exercised.
#    (The dump was taken with --no-privileges, and plain PostgreSQL has neither the roles nor the grants.)
"$PGBIN/createdb" -h "$SG_TEST_PG_SOCKET" -p 55439 sg_rehearsal
"$PGBIN/psql" -h "$SG_TEST_PG_SOCKET" -p 55439 -d sg_rehearsal -v ON_ERROR_STOP=1 -q <<'SQL'
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
END $$;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;
SQL

# b) Restore the production schema (from section 3). Existing tables pick up the default grants above, as in production.
"$PGBIN/psql" -h "$SG_TEST_PG_SOCKET" -p 55439 -d sg_rehearsal -v ON_ERROR_STOP=0 -q -f /tmp/prod-schema.sql

export PGHOST="$SG_TEST_PG_SOCKET" PGPORT=55439 REHEARSAL_URL="postgres:///sg_rehearsal"

# c) Without the baseline row the runner must refuse.
MIGRATION_DATABASE_URL="$REHEARSAL_URL" npm run db:migrate -- --dry-run          # expect: refusal mentioning the baseline

# d) Baseline, then dry-run: exactly 0001-0007 pending; sessionLimits 5s / 1min.
"$PGBIN/psql" "$REHEARSAL_URL" -v ON_ERROR_STOP=1 -f docs/db/baseline-0000.sql
MIGRATION_DATABASE_URL="$REHEARSAL_URL" npm run db:migrate -- --dry-run

# e) Apply, then apply again: the second run applies nothing.
MIGRATION_DATABASE_URL="$REHEARSAL_URL" npm run db:migrate -- --apply
MIGRATION_DATABASE_URL="$REHEARSAL_URL" npm run db:migrate -- --apply

# f) Verify (section 6, including the privilege checks, which must now show false),
#    then roll back, confirm the original state, and reapply.
"$PGBIN/psql" "$REHEARSAL_URL" -v ON_ERROR_STOP=1 -f docs/db/rollback-0001-0007.sql
MIGRATION_DATABASE_URL="$REHEARSAL_URL" npm run db:migrate -- --dry-run          # expect 0001-0007 pending again
MIGRATION_DATABASE_URL="$REHEARSAL_URL" npm run db:migrate -- --apply
unset PGHOST PGPORT REHEARSAL_URL
scripts/platform-test-db.sh stop "$SG_TEST_PG_SOCKET"   # removes only this cluster; other sessions keep theirs
```

The same sequence runs automatically in `npm run test:platform:integration`: refusal, baseline, 0001–0007 once, no-op rerun, rollback, clean reapply. It runs against a synthetic 0000 database that carries production's known drift (RLS on, the seeded story columns, the default constraint names, an unmodelled table). That test does not replace the rehearsal on the real production schema.

## 5. Production apply

Only after sections 2–4 pass, in the quiet window, with `MIGRATION_DATABASE_URL` exported (section 2.2):

```sh
# 1. Baseline row: sha256 of db/migrations/0000_flowery_ultragirl.sql and its journal time.
#    hash       12dc3723c88673a2392bc9feef5fb6d438d5dea4d20064872efcbaa03df961a8
#    created_at 1788417910130
"$PGBIN/psql" "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/db/baseline-0000.sql

# 2. Dry run: must list exactly 0001_operator_identity, 0002_business_assessment, 0003_rls_lockdown,
#    0004_story_only_leaks, 0005_email_guard, 0006_intake_limits, with sessionLimits {"lock_timeout":"5s","statement_timeout":"1min","problem":null}.
npm run db:migrate -- --dry-run

# 3. Apply (one transaction; the limits above are verified first).
npm run db:migrate -- --apply

# 4. Second run applies nothing.
npm run db:migrate -- --dry-run
unset MIGRATION_DATABASE_URL
```

If `0000_flowery_ultragirl.sql` ever changes, its sha256 changes, and `docs/db/baseline-0000.sql` must carry the new hash (the integration test fails otherwise). The migrator decides what to run from `created_at`, not the hash, so the baseline row's `created_at` must stay `1788417910130`.

If step 3 fails on a lock timeout, nothing was applied; wait and rerun. On any other error, stop and investigate: the transaction rolled back.

## 6. Verification (production, read-only)

```sql
-- Ledger: 8 rows (baseline + 0001-0007).
SELECT id, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at;

-- RLS on for all 17 new tables and the 10 baseline tables.
SELECT relname, relrowsecurity FROM pg_class
WHERE relnamespace = 'public'::regnamespace AND relname IN
 ('platform_users','platform_sessions','platform_accounts','platform_verifications','platform_two_factors',
  'platform_rate_limits','platform_mfa_grants','tenant_memberships','assessment_cases','assessment_jobs',
  'assessment_outbox','assessment_events','assessment_plans','email_sends','email_suppressions',
  'email_marketing_opt_outs','intake_attempts',
  'scraper_jobs','prospects','prospect_scorecards','ai_outputs','leads','tenants','landing_pages',
  'landing_page_sections','account_signals','webhook_deliveries');

-- anon/authenticated have no privilege on the new tables (expect all false).
SELECT t, has_table_privilege('anon', 'public.' || t, 'SELECT') AS anon_select,
          has_table_privilege('authenticated', 'public.' || t, 'SELECT') AS authenticated_select
FROM unnest(ARRAY['platform_users','assessment_cases','assessment_plans','tenant_memberships','email_sends','email_suppressions','email_marketing_opt_outs','intake_attempts']) AS t;

-- The seeded story copy is untouched: same counts as recorded in pre-flight query 7.
SELECT count(*) FILTER (WHERE story_leak_1_title IS NOT NULL) AS seeded_story_rows,
       count(*) FILTER (WHERE fix_on_call IS NOT NULL) AS seeded_fix_rows
FROM public.prospect_scorecards;

-- The 6 constraints now carry the 0000 names (expect 6 rows, none ending in _fkey or _key).
SELECT conrelid::regclass, conname FROM pg_constraint
WHERE conname IN ('account_signals_tenant_id_tenants_id_fk','landing_pages_tenant_id_tenants_id_fk',
  'landing_page_sections_landing_page_id_landing_pages_id_fk','webhook_deliveries_tenant_id_tenants_id_fk',
  'tenants_slug_unique','tenants_crm_account_id_unique');
```

Then check that the live site still works with every switch off. `/assessment` and the homepage should submit a test lead, using the founder's own inbox, that appears in `/ops/triage` and triggers the internal alert. `SELECT campaign_id, status, error, message_id IS NOT NULL FROM email_sends ORDER BY sent_at DESC LIMIT 3` must show **both** `sg-internal-alerts` and `sg-lead-confirmation` as `accepted`, and the confirmation must arrive in that inbox (once the Turnstile keys are set; before that the test lead's notes say "verification unavailable" and no confirmation row exists). An alert that arrives with "[SES refused: …]" in its subject came through the K3-a fallback: SES refused it, so owner confirmations and Path A are failing too (check the IAM gate in section 2). `/book` should show the Launch Call. The Supabase security advisor should report no `rls_disabled_in_public`.

## 7. Rollback

`docs/db/rollback-0001-0007.sql` drops the 17 new tables in reverse foreign-key order (no `CASCADE`) and deletes every ledger row after the baseline (0001–0007). Export `email_suppressions` and `email_marketing_opt_outs` first if you will reapply: their rows are what stops mail to people who bounced, complained or unsubscribed. Existing tables, rows and grants are untouched, and the baseline row stays. It deliberately does **not** undo 0004: RLS stays on, the story columns stay (dropping them would destroy seeded copy), and the constraint names stay. Those describe production's own state, and a later reapply reruns 0004 as a no-op. It also does **not** re-grant the default privileges 0003 revoked, because re-granting would expose every new table through the Data API. The file shows the two statements to run only if the founder explicitly wants the old defaults back.

Rolling back deletes any operator accounts, sessions, assessment cases and plans created since. Take or confirm a backup first. Switch off `SG_PLATFORM_ENABLED` and every `SG_ASSESSMENT_*` switch, and redeploy, before running it.

## 8. After migrating: operator bootstrap (founder)

The platform has no invite UI. After the migration, create the operator by SQL, with the founder's own values:

```sql
BEGIN;
INSERT INTO tenants (name, slug, status, report_visibility)
VALUES ('Service Ghost operator', 'sg-operator', 'active', 'hidden') RETURNING id;   -- becomes SG_OPERATOR_TENANT_ID
INSERT INTO platform_users (id, name, email, email_verified)
VALUES (gen_random_uuid()::text, '<name>', '<operator email>', true);
INSERT INTO tenant_memberships (tenant_id, user_id, role)
VALUES ('<tenant id from above>', '<platform user id>', 'sg_operator');
COMMIT;
```

The operator tenant must stay `active`, because `lib/platform/access.ts` rejects archived workspaces. The account-health cron skips the tenant named by `SG_OPERATOR_TENANT_ID`, so it raises no `landing_page_unpublished` or `sync_stale` signals once that variable is set.

Then set `SG_OPERATOR_TENANT_ID`, `SG_PLATFORM_URL`, `SG_AUTH_SECRET` (32+ random characters) and `SG_PLATFORM_ENABLED=true` on Production. Sign in at `/portal/sign-in` with a magic link, and enroll an authenticator at `/portal/security`.
