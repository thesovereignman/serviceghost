-- Scorecard 3.0 autoflow: attempt counter so drain cannot re-run a stuck job forever.
-- DO NOT APPLY to any database yet. Requires Jason's yes first.
-- Additive on 0002. Do not edit 0002.
-- Apply later with: npm run db:migrate

ALTER TABLE "scorecard_v3_reports"
  ADD COLUMN IF NOT EXISTS "attempts" integer DEFAULT 0 NOT NULL;
