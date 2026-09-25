# Production migration runbook: 0001–0003

**Scope:** apply `0001_operator_identity`, `0002_business_assessment` and `0003_rls_lockdown` to the production database (Supabase project `veiaffbeobrgpzrnggbq`, PostgreSQL 17.6) without touching existing tables or data.

**Who:** the founder runs or approves every step that touches production. An agent may prepare, rehearse and read. No agent writes to production without explicit approval.

**Never run `db:push` (`drizzle-kit push`) against production.** Production has RLS enabled on its 17 existing tables, but `db/schema.ts` does not declare RLS for them. A push would try to disable it. It would also offer to drop the 7 production tables the schema does not model. Use only the guarded runner below.

## 1. What the chain is

| File | What it does | Touches existing tables? |
|---|---|---|
| `0000_flowery_ultragirl` | Main's full baseline: 10 tables (leads, prospects, prospect_scorecards, tenants, …) | Already in production (built by `db:push` and Supabase migrations). **Never run on production.** It is recorded as applied by the baseline row (step 4). |
| `0001_operator_identity` | Creates 8 tables: `platform_users`, `platform_sessions`, `platform_accounts`, `platform_verifications`, `platform_two_factors`, `platform_rate_limits`, `platform_mfa_grants`, `tenant_memberships` | Adds an inbound foreign key to `tenants` only. No column, row or rewrite change. |
| `0002_business_assessment` | Creates 5 tables: `assessment_cases`, `assessment_jobs`, `assessment_outbox`, `assessment_events`, `assessment_plans`, with partial unique indexes on the outbox | Adds inbound foreign keys to `leads` and `platform_users` only. |
| `0003_rls_lockdown` (hand-written) | Enables RLS (no policies) on the 13 new tables, revokes `anon`/`authenticated` on them, and revokes the default privileges that would grant those roles on future `public` tables and sequences | No. Existing tables keep their current RLS state and grants. |

Every statement in 0001–0003 is guarded (`CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, foreign keys inside `DO … EXCEPTION WHEN duplicate_object`, idempotent `ENABLE RLS`/`REVOKE`). There is no `DROP`, `TRUNCATE`, `DELETE` or `ALTER` of an existing table. The drizzle migrator runs all pending files in **one transaction**, so a failure leaves nothing behind.

Locks: adding a foreign key takes a brief `SHARE ROW EXCLUSIVE` lock on the referenced table (`tenants`, `leads`, `platform_users`). That blocks writes to `leads` for milliseconds. With `lock_timeout=5s` the migration fails fast instead of queueing behind a long transaction; retry in a quieter minute.

### How this relates to `supabase_migrations`

Production's schema history lives in `supabase_migrations.schema_migrations`, not in a drizzle ledger. The entries at the time of writing:

- `20260716114347 add_missing_funnel_and_tenant_tables`
- `20260822221708 scorecard_runs`
- `20260925… create_prospect_scorecards_if_missing` plus 5 `seed_path_a_*` data seeds (applied by a Cursor agent on 2026-09-25)
- `enable_rls_on_public_tables` (2026-09-25; RLS on all 17 public tables, no policies)

Drizzle never reads that table, and the Supabase CLI has no local migrations in this repository, so the two histories do not interfere. After this runbook, **drizzle's ledger (`drizzle.__drizzle_migrations`) is the record for 0001+**. Do not also re-create these tables through Supabase migrations. Recording a note row in `supabase_migrations` is optional and purely informational.

Production also holds 7 tables that `db/schema.ts` does not model (`scorecard_runs`, `work_items`, `research_evidence`, `scorecard_artifacts`, `workflow_activities`, `workflow_handoffs`, `ghl_sync_events`). The migrations never reference them.

## 2. Prerequisites

1. **Backup.** Either confirm a Supabase Pro daily backup (or point-in-time recovery) newer than the last write you care about, and record the restore point; or take a manual dump from a trusted machine:
   `pg_dump --format=custom --no-owner --file=sg-prod-$(date +%Y%m%d%H%M).dump "$DIRECT_URL"`
   Keep it off the repository and out of chat.
2. **Connection.** Use the **direct** connection (`db.veiaffbeobrgpzrnggbq.supabase.co:5432`) or the **session** pooler (port 5432), as role `postgres`. The runner refuses the transaction pooler (port 6543). Pass the URL only through `MIGRATION_DATABASE_URL` in your own shell; never commit it or paste it into chat.
3. **Quiet window.** Low form traffic. Nothing else migrating.
4. **Order.** Migrate first, then merge and deploy the branch (merging to main deploys production). The deployed app keeps every `SG_ASSESSMENT_*` switch and `SG_PLATFORM_ENABLED` off, so the legacy pages never read the new tables, and the `/api/assessment/sweep` cron returns `skipped: assessment_disabled` without opening a database connection. The private `/assessment/result/…` and `/portal` pages do read the new tables, so a deploy before the migration would return errors there; never switch anything on before the migration.

## 3. Read-only pre-flight (production)

Run `docs/db/preflight-readonly.sql` in a read-only session (it sets `default_transaction_read_only = on`). Confirm:

- the connecting role owns the public tables (the app relies on the owner bypassing RLS) — record owner vs. the role in `DATABASE_URL`;
- all 13 new table names return `NULL` (none exist yet). **If any exists, stop**: someone ran `db:push` or a branch migration;
- `drizzle.__drizzle_migrations` does not exist yet;
- `leads.id` and `tenants.id` are `uuid`.

Then prove production matches the baseline for the 10 modelled tables:

```sh
# Schema only: no customer data leaves production.
pg_dump --schema-only --no-owner --no-privileges --schema=public "$DIRECT_URL" > /tmp/prod-schema.sql

# A scratch database built from 0000 alone (disposable local cluster).
eval "$(scripts/platform-test-db.sh)"
createdb -h "$SG_TEST_PG_SOCKET" -p 55439 sg_baseline_ref
awk 'BEGIN{RS="--> statement-breakpoint"} {print $0 ";"}' db/migrations/0000_flowery_ultragirl.sql \
  | psql -h "$SG_TEST_PG_SOCKET" -p 55439 -d sg_baseline_ref -v ON_ERROR_STOP=1 -q
pg_dump --schema-only --no-owner --no-privileges --schema=public -h "$SG_TEST_PG_SOCKET" -p 55439 sg_baseline_ref > /tmp/ref-schema.sql
```

Compare the `CREATE TABLE`, constraint and index definitions of the 10 baseline tables in both files. Differences in the 7 unmodelled tables, RLS flags and grants are expected. Any column, type, nullability or key difference on the 10 tables must be resolved **before** baselining.

## 4. Rehearsal on a schema-only restore (required)

Do this on a scratch database, never production. Use a local PostgreSQL 17 (to match production), or a Supabase branch.

```sh
# a) Restore the production schema (from step 3) into a scratch database.
createdb -h "$SG_TEST_PG_SOCKET" -p 55439 sg_rehearsal
psql -h "$SG_TEST_PG_SOCKET" -p 55439 -d sg_rehearsal -v ON_ERROR_STOP=0 -q -f /tmp/prod-schema.sql
#    (Supabase-only roles such as anon/authenticated may be missing locally; create them first
#     with CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; to rehearse 0003's revokes.)

export PGHOST="$SG_TEST_PG_SOCKET" PGPORT=55439 MIGRATION_DATABASE_URL="postgres:///sg_rehearsal"

# b) Without the baseline row the runner must refuse.
npm run db:migrate:guarded -- --dry-run          # expect: refusal mentioning the baseline

# c) Baseline, then dry-run: exactly 0001, 0002, 0003 pending.
psql "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/db/baseline-0000.sql
npm run db:migrate:guarded -- --dry-run

# d) Apply, then apply again: the second run applies nothing.
npm run db:migrate:guarded -- --apply
npm run db:migrate:guarded -- --apply

# e) Verify (section 6), then roll back and confirm the original state, then reapply.
psql "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/db/rollback-0001-0003.sql
npm run db:migrate:guarded -- --dry-run          # expect 0001-0003 pending again
npm run db:migrate:guarded -- --apply
unset PGHOST PGPORT MIGRATION_DATABASE_URL
scripts/platform-test-db.sh stop                 # removes every disposable sg-platform-pg cluster
```

The same sequence (refusal → baseline → 0001–0003 once → no-op rerun → rollback → clean reapply) runs automatically against a synthetic 0000 database in `npm run test:platform:integration`. That test does not replace the rehearsal on the real production schema.

## 5. Production apply

Only after steps 2–4 pass, in the quiet window:

```sh
export MIGRATION_DATABASE_URL='postgres://postgres:…@db.veiaffbeobrgpzrnggbq.supabase.co:5432/postgres?sslmode=require'

# 1. Baseline row: sha256 of db/migrations/0000_flowery_ultragirl.sql and its journal time.
#    hash       12dc3723c88673a2392bc9feef5fb6d438d5dea4d20064872efcbaa03df961a8
#    created_at 1788417910130
psql "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/db/baseline-0000.sql

# 2. Dry run: must list exactly 0001_operator_identity, 0002_business_assessment, 0003_rls_lockdown.
npm run db:migrate:guarded -- --dry-run

# 3. Apply (one transaction; lock_timeout=5s, statement_timeout=60s on the session).
npm run db:migrate:guarded -- --apply

# 4. Second run applies nothing.
npm run db:migrate:guarded -- --dry-run
unset MIGRATION_DATABASE_URL
```

If `0000_flowery_ultragirl.sql` ever changes, its sha256 changes: `docs/db/baseline-0000.sql` must carry the new hash (the integration test fails otherwise). The migrator decides what to run from `created_at`, not the hash, so the baseline row's `created_at` must stay `1788417910130`.

If step 3 fails on a lock timeout, nothing was applied; wait and rerun. On any other error, stop and investigate: the transaction rolled back.

## 6. Verification (production, read-only)

```sql
-- Ledger: 4 rows (baseline + 0001-0003).
SELECT id, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at;

-- RLS on for all 13 new tables.
SELECT relname, relrowsecurity FROM pg_class
WHERE relnamespace = 'public'::regnamespace AND relname IN
 ('platform_users','platform_sessions','platform_accounts','platform_verifications','platform_two_factors',
  'platform_rate_limits','platform_mfa_grants','tenant_memberships','assessment_cases','assessment_jobs',
  'assessment_outbox','assessment_events','assessment_plans');

-- anon/authenticated have no privilege on them (expect all false).
SELECT t, has_table_privilege('anon', 'public.' || t, 'SELECT') AS anon_select,
          has_table_privilege('authenticated', 'public.' || t, 'SELECT') AS authenticated_select
FROM unnest(ARRAY['platform_users','assessment_cases','assessment_plans','tenant_memberships']) AS t;
```

Then check the live site still works with every switch off: `/assessment` and the homepage submit a test lead that appears in `/ops/triage` and triggers the internal alert; `/book` shows the Launch Call. The Supabase security advisor should report no `rls_disabled_in_public` for the new tables.

## 7. Rollback

`docs/db/rollback-0001-0003.sql` drops the 13 new tables in reverse foreign-key order (no `CASCADE`) and deletes ledger rows after the baseline. Existing tables, rows and grants are untouched, and the baseline row stays. It deliberately does **not** re-grant the default privileges 0003 revoked (re-granting would expose future tables through the Data API); the file shows the two statements to run only if the founder explicitly wants the old defaults back.

Rolling back deletes any operator accounts, sessions, assessment cases and plans created since. Take or confirm a backup first, and switch off `SG_PLATFORM_ENABLED` and every `SG_ASSESSMENT_*` switch (and redeploy) before running it.

## 8. After migrating: operator bootstrap (founder)

The platform has no invite UI. After the migration, the operator is created by SQL, with the founder's own values:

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

The operator tenant must stay `active` (`lib/platform/access.ts` rejects archived workspaces). The account-health cron skips the tenant named by `SG_OPERATOR_TENANT_ID`, so it raises no `landing_page_unpublished` or `sync_stale` signals once that variable is set.

Then set `SG_OPERATOR_TENANT_ID`, `SG_PLATFORM_URL`, `SG_AUTH_SECRET` (32+ random characters) and `SG_PLATFORM_ENABLED=true` on Production, sign in at `/portal/sign-in` with a magic link and enroll an authenticator at `/portal/security`.
