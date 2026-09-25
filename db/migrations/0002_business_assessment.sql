-- 0002_business_assessment: the Business Leak Scorecard / Growth Assessment
-- funnel (cases, jobs, outbox, events, plans). Additive only: creates five new
-- tables; existing tables gain inbound foreign keys only (leads from
-- assessment_cases, platform_users from assessment_plans). The outbox keys one
-- intent per (case, kind) except plans, which are keyed per plan version (B4).
-- Guarded so a rerun is a no-op. See docs/db/PRODUCTION-MIGRATION-RUNBOOK.md.
CREATE TABLE IF NOT EXISTS "assessment_cases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_key" uuid NOT NULL,
	"lead_id" uuid NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"business_name" text,
	"website_url" text NOT NULL,
	"result_token_hash" text NOT NULL,
	"preview_token_hash" text,
	"consent_token_hash" text NOT NULL,
	"unsubscribe_token_hash" text NOT NULL,
	"token_expires_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"stage" text DEFAULT 'requested' NOT NULL,
	"reminder_requested" boolean DEFAULT false NOT NULL,
	"reminder_confirmed_at" timestamp with time zone,
	"reminder_stopped_at" timestamp with time zone,
	"consent_version" text DEFAULT 'assessment-reminders-v1' NOT NULL,
	"suppressed_at" timestamp with time zone,
	"suppression_reason" text,
	"booked_at" timestamp with time zone,
	"attended_at" timestamp with time zone,
	"proposal_at" timestamp with time zone,
	"paid_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	"retained_at" timestamp with time zone,
	"replied_at" timestamp with time zone,
	"teaser_accepted_at" timestamp with time zone,
	"ghl_contact_id" text,
	"ghl_location_id" text,
	"appointment_id" text,
	"public_result" jsonb,
	"evidence" jsonb,
	"flags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"questionnaire" jsonb,
	"attribution" jsonb,
	"cost_cents" integer DEFAULT 0 NOT NULL,
	"cash_collected_cents" integer DEFAULT 0 NOT NULL,
	"fulfillment_cost_cents" integer DEFAULT 0 NOT NULL,
	"acquisition_cost_cents" integer DEFAULT 0 NOT NULL,
	"operator_minutes" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assessment_cases_request_key_unique" UNIQUE("request_key"),
	CONSTRAINT "assessment_cases_result_token_hash_unique" UNIQUE("result_token_hash"),
	CONSTRAINT "assessment_cases_preview_token_hash_unique" UNIQUE("preview_token_hash"),
	CONSTRAINT "assessment_cases_consent_token_hash_unique" UNIQUE("consent_token_hash"),
	CONSTRAINT "assessment_cases_unsubscribe_token_hash_unique" UNIQUE("unsubscribe_token_hash"),
	CONSTRAINT "assessment_cases_status_check" CHECK ("assessment_cases"."status" in ('queued','collecting','ready','review','failed')),
	CONSTRAINT "assessment_cases_stage_check" CHECK ("assessment_cases"."stage" in ('requested','teaser_ready','booked','attended','qualified','assessment_complete','plan_released','proposal','won','delivered','retained','lost','not_fit')),
	CONSTRAINT "assessment_cases_cost_check" CHECK ("assessment_cases"."cost_cents" >= 0 and "assessment_cases"."operator_minutes" >= 0 and "assessment_cases"."cash_collected_cents" >= 0 and "assessment_cases"."fulfillment_cost_cents" >= 0 and "assessment_cases"."acquisition_cost_cents" >= 0),
	CONSTRAINT "assessment_cases_consent_check" CHECK ("assessment_cases"."reminder_confirmed_at" is null or "assessment_cases"."reminder_requested" = true)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "assessment_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid,
	"provider" text NOT NULL,
	"provider_event_id" text NOT NULL,
	"type" text NOT NULL,
	"status" text DEFAULT 'processed' NOT NULL,
	"actor_id" text,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assessment_events_provider_key" UNIQUE("provider","provider_event_id"),
	CONSTRAINT "assessment_events_status_check" CHECK ("assessment_events"."status" in ('processed','review','ignored'))
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "assessment_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid NOT NULL,
	"kind" text DEFAULT 'collect' NOT NULL,
	"state" text DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"available_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lease_token" uuid,
	"lease_expires_at" timestamp with time zone,
	"error_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "assessment_jobs_case_kind_key" UNIQUE("case_id","kind"),
	CONSTRAINT "assessment_jobs_kind_check" CHECK ("assessment_jobs"."kind" in ('collect','crm')),
	CONSTRAINT "assessment_jobs_state_check" CHECK ("assessment_jobs"."state" in ('queued','running','succeeded','failed','uncertain')),
	CONSTRAINT "assessment_jobs_attempts_check" CHECK ("assessment_jobs"."attempts" between 0 and 3),
	CONSTRAINT "assessment_jobs_lease_check" CHECK (("assessment_jobs"."state" = 'running' and "assessment_jobs"."lease_token" is not null and "assessment_jobs"."lease_expires_at" is not null) or ("assessment_jobs"."state" <> 'running' and "assessment_jobs"."lease_token" is null and "assessment_jobs"."lease_expires_at" is null))
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "assessment_outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"state" text DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"available_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lease_token" uuid,
	"lease_expires_at" timestamp with time zone,
	"provider_message_id" text,
	"attempted_at" timestamp with time zone,
	"error_code" text,
	"plan_version" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"accepted_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	CONSTRAINT "assessment_outbox_provider_message_id_unique" UNIQUE("provider_message_id"),
	CONSTRAINT "assessment_outbox_plan_version_check" CHECK (("assessment_outbox"."kind" = 'plan') = ("assessment_outbox"."plan_version" is not null)),
	CONSTRAINT "assessment_outbox_kind_check" CHECK ("assessment_outbox"."kind" in ('teaser','consent','reminder_2','reminder_5','plan')),
	CONSTRAINT "assessment_outbox_state_check" CHECK ("assessment_outbox"."state" in ('queued','sending','accepted','delivered','failed','uncertain','cancelled')),
	CONSTRAINT "assessment_outbox_attempts_check" CHECK ("assessment_outbox"."attempts" between 0 and 3),
	CONSTRAINT "assessment_outbox_lease_check" CHECK (("assessment_outbox"."state" = 'sending' and "assessment_outbox"."lease_token" is not null and "assessment_outbox"."lease_expires_at" is not null) or ("assessment_outbox"."state" <> 'sending' and "assessment_outbox"."lease_token" is null and "assessment_outbox"."lease_expires_at" is null))
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "assessment_plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"content" jsonb NOT NULL,
	"created_by" text NOT NULL,
	"reviewed_by" text,
	"released_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assessment_plans_case_version_key" UNIQUE("case_id","version"),
	CONSTRAINT "assessment_plans_version_check" CHECK ("assessment_plans"."version" > 0),
	CONSTRAINT "assessment_plans_release_check" CHECK ("assessment_plans"."released_at" is null or "assessment_plans"."reviewed_by" is not null)
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "assessment_cases" ADD CONSTRAINT "assessment_cases_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "assessment_events" ADD CONSTRAINT "assessment_events_case_id_assessment_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."assessment_cases"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "assessment_jobs" ADD CONSTRAINT "assessment_jobs_case_id_assessment_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."assessment_cases"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "assessment_outbox" ADD CONSTRAINT "assessment_outbox_case_id_assessment_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."assessment_cases"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "assessment_plans" ADD CONSTRAINT "assessment_plans_case_id_assessment_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."assessment_cases"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "assessment_plans" ADD CONSTRAINT "assessment_plans_created_by_platform_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."platform_users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "assessment_plans" ADD CONSTRAINT "assessment_plans_reviewed_by_platform_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."platform_users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "assessment_cases_email_date_idx" ON "assessment_cases" USING btree ("email","created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "assessment_cases_stage_idx" ON "assessment_cases" USING btree ("stage","created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "assessment_cases_ghl_idx" ON "assessment_cases" USING btree ("ghl_location_id","ghl_contact_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "assessment_events_case_idx" ON "assessment_events" USING btree ("case_id","received_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "assessment_jobs_claim_idx" ON "assessment_jobs" USING btree ("state","available_at");
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "assessment_outbox_intent_key" ON "assessment_outbox" USING btree ("case_id","kind") WHERE "assessment_outbox"."kind" <> 'plan';
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "assessment_outbox_plan_version_key" ON "assessment_outbox" USING btree ("case_id","plan_version") WHERE "assessment_outbox"."kind" = 'plan';
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "assessment_outbox_claim_idx" ON "assessment_outbox" USING btree ("state","available_at");
