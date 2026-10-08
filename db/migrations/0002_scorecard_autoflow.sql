-- Automatic scorecard flow tracking columns for leads table
-- DO NOT APPLY to any database yet - requires Jason's approval first

ALTER TABLE "leads" ADD COLUMN "scorecard_job_status" text DEFAULT 'idle';
ALTER TABLE "leads" ADD COLUMN "scorecard_job_started_at" timestamp with time zone;
ALTER TABLE "leads" ADD COLUMN "scorecard_job_completed_at" timestamp with time zone;
ALTER TABLE "leads" ADD COLUMN "scorecard_job_error" text;
ALTER TABLE "leads" ADD COLUMN "scorecard_v2_result" jsonb;
