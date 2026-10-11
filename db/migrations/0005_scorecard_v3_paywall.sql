-- Scorecard v3 paywall unlock tracking
-- Applied after Jason approves. Run with: npm run db:migrate

ALTER TABLE "scorecard_v3_reports"
  ADD COLUMN IF NOT EXISTS "unlocked_at" timestamp with time zone;

-- Index for quick lookup when checking unlock status
CREATE INDEX IF NOT EXISTS idx_scorecard_v3_reports_unlocked
  ON "scorecard_v3_reports" ("unlocked_at")
  WHERE "unlocked_at" IS NOT NULL;
