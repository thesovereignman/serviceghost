ALTER TABLE "assessment_cases" DROP CONSTRAINT "assessment_cases_stage_check";--> statement-breakpoint
ALTER TABLE "assessment_cases" DROP CONSTRAINT "assessment_cases_cost_check";--> statement-breakpoint
ALTER TABLE "assessment_jobs" DROP CONSTRAINT "assessment_jobs_kind_check";--> statement-breakpoint
ALTER TABLE "assessment_jobs" DROP CONSTRAINT "assessment_jobs_state_check";--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "reminder_stopped_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "attended_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "proposal_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "paid_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "delivered_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "retained_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "cash_collected_cents" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "fulfillment_cost_cents" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD COLUMN "acquisition_cost_cents" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "assessment_outbox" ADD COLUMN "attempted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD CONSTRAINT "assessment_cases_stage_check" CHECK ("assessment_cases"."stage" in ('requested','teaser_ready','booked','qualified','assessment_complete','plan_released','proposal','won','delivered','retained','lost','not_fit'));--> statement-breakpoint
ALTER TABLE "assessment_cases" ADD CONSTRAINT "assessment_cases_cost_check" CHECK ("assessment_cases"."cost_cents" >= 0 and "assessment_cases"."operator_minutes" >= 0 and "assessment_cases"."cash_collected_cents" >= 0 and "assessment_cases"."fulfillment_cost_cents" >= 0 and "assessment_cases"."acquisition_cost_cents" >= 0);--> statement-breakpoint
ALTER TABLE "assessment_jobs" ADD CONSTRAINT "assessment_jobs_kind_check" CHECK ("assessment_jobs"."kind" in ('collect','crm'));--> statement-breakpoint
ALTER TABLE "assessment_jobs" ADD CONSTRAINT "assessment_jobs_state_check" CHECK ("assessment_jobs"."state" in ('queued','running','succeeded','failed','uncertain'));