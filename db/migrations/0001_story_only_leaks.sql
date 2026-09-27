-- Add story-only prospect-facing fields to prospect_scorecards
-- These are what the owner reads on /scorecard/[prospectId], not operator evidence
-- Idempotent: IF NOT EXISTS (prod already has columns via MCP)

ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "fix_on_call" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_1_title" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_1_observation" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_1_job_cost" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_1_door" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_2_title" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_2_observation" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_2_job_cost" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_2_door" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_3_title" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_3_observation" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_3_job_cost" text;
--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "story_leak_3_door" text;
