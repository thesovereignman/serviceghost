-- Add story-only prospect-facing fields to prospect_scorecards
-- These are what the owner reads on /scorecard/[prospectId], not operator evidence

ALTER TABLE "prospect_scorecards" ADD COLUMN "fix_on_call" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_1_title" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_1_observation" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_1_job_cost" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_1_door" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_2_title" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_2_observation" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_2_job_cost" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_2_door" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_3_title" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_3_observation" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_3_job_cost" text;
ALTER TABLE "prospect_scorecards" ADD COLUMN "story_leak_3_door" text;
