-- Scorecard Phase 2a: raw DataForSEO response cache (SERP 24h, GBP/reviews 72h, labs/backlinks 7d).
-- DO NOT APPLY to any database yet. Requires Jason's yes first.
-- Additive. Do not edit 0002 or 0003.
-- Number 0006 skips 0004 (PR 82 attribution, merged) and 0005 (PR 81 closing).
-- Apply later with: npm run db:migrate

CREATE TABLE IF NOT EXISTS "dfs_cache" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "endpoint" text NOT NULL,
  "params_hash" text NOT NULL,
  "response" jsonb NOT NULL,
  "cost_usd" numeric NOT NULL,
  "fetched_at" timestamp with time zone DEFAULT now() NOT NULL,
  "expires_at" timestamp with time zone NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "dfs_cache_endpoint_params_hash"
  ON "dfs_cache" ("endpoint", "params_hash");

CREATE INDEX IF NOT EXISTS "dfs_cache_expires_at_idx"
  ON "dfs_cache" ("expires_at");
