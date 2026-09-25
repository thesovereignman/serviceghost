-- Baseline the drizzle ledger at 0000_flowery_ultragirl (production only).
--
-- Production was built with db:push and Supabase migrations, so it already has
-- every 0000 table but no drizzle ledger. This records 0000 as applied, so the
-- migrator only ever runs 0001+ there. Run ONLY after the read-only schema diff
-- (runbook step 2) shows production matches 0000_flowery_ultragirl.
--
--   hash       = sha256 of db/migrations/0000_flowery_ultragirl.sql (as drizzle computes it)
--   created_at = the journal "when" of 0000 (db/migrations/meta/_journal.json)
--
-- Idempotent: inserts nothing if the ledger already has any row.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
CREATE SCHEMA IF NOT EXISTS drizzle;
CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at bigint
);
INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
SELECT '12dc3723c88673a2392bc9feef5fb6d438d5dea4d20064872efcbaa03df961a8', 1788417910130
WHERE NOT EXISTS (SELECT 1 FROM drizzle.__drizzle_migrations);
COMMIT;
