CREATE TABLE "account_signals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"detected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"signal_type" text NOT NULL,
	"signal_category" text NOT NULL,
	"severity" text DEFAULT 'info' NOT NULL,
	"headline" text NOT NULL,
	"explanation" text,
	"recommended_action" text,
	"status" text DEFAULT 'open' NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "ai_outputs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"prospect_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"model" text NOT NULL,
	"diagnosis" text,
	"site_brief" text,
	"cold_message" text,
	"cold_subject" text,
	"follow_up_1" text,
	"follow_up_2" text,
	"user_edited" boolean DEFAULT false,
	"user_edits" jsonb,
	CONSTRAINT "ai_outputs_prospect_id_unique" UNIQUE("prospect_id")
);
--> statement-breakpoint
CREATE TABLE "landing_page_sections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"landing_page_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"content" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "landing_pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"published_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"website_url" text,
	"business_name" text,
	"business_type" text,
	"notes" text,
	"source" text DEFAULT 'redesign' NOT NULL,
	"status" text DEFAULT 'new' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prospect_scorecards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"prospect_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"overall_score" integer,
	"recommended_sku" text,
	"sku_price" text,
	"primary_leak" text,
	"jl_speed_first_impression" integer,
	"jl_speed_evidence" text,
	"jl_phone_tap_to_call" integer,
	"jl_phone_evidence" text,
	"jl_booking_form_capture" integer,
	"jl_booking_evidence" text,
	"jl_after_hours_missed" integer,
	"jl_after_hours_evidence" text,
	"jl_offer_cta" integer,
	"jl_offer_evidence" text,
	"jl_on_site_trust" integer,
	"jl_on_site_trust_evidence" text,
	"jl_follow_up_tracking" integer,
	"jl_follow_up_evidence" text,
	"ld_maps_gbp" integer,
	"ld_maps_evidence" text,
	"ld_local_pack_keywords" integer,
	"ld_local_pack_evidence" text,
	"ld_nap_consistency" integer,
	"ld_nap_evidence" text,
	"ld_service_geo_pages" integer,
	"ld_service_geo_evidence" text,
	"ld_review_volume_vs_market" integer,
	"ld_review_evidence" text,
	"status" text DEFAULT 'not_started' NOT NULL,
	CONSTRAINT "prospect_scorecards_prospect_id_unique" UNIQUE("prospect_id")
);
--> statement-breakpoint
CREATE TABLE "prospects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"scraper_job_id" uuid,
	"place_id" text,
	"name" text NOT NULL,
	"niche" text NOT NULL,
	"city" text NOT NULL,
	"address" text,
	"phone" text,
	"email" text,
	"website_url" text,
	"rating" numeric(2, 1),
	"review_count" integer,
	"years_on_map" integer,
	"pagespeed_mobile" integer,
	"pagespeed_desktop" integer,
	"ssl_valid" boolean,
	"has_website" boolean,
	"qualification_score" integer,
	"qualification_tier" text,
	"standout_review_quote" text,
	"unique_angle" text,
	"status" text DEFAULT 'sourced' NOT NULL,
	CONSTRAINT "prospects_place_id_unique" UNIQUE("place_id")
);
--> statement-breakpoint
CREATE TABLE "scraper_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"apify_run_id" text,
	"actor_id" text,
	"niche" text NOT NULL,
	"city" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"results_count" integer,
	"error" text,
	"completed_at" timestamp with time zone,
	CONSTRAINT "scraper_jobs_apify_run_id_unique" UNIQUE("apify_run_id")
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"crm_account_id" text,
	"status" text DEFAULT 'lead' NOT NULL,
	"primary_domain" text,
	"report_visibility" text DEFAULT 'public' NOT NULL,
	"health_score" integer,
	"last_synced_at" timestamp with time zone,
	CONSTRAINT "tenants_slug_unique" UNIQUE("slug"),
	CONSTRAINT "tenants_crm_account_id_unique" UNIQUE("crm_account_id")
);
--> statement-breakpoint
CREATE TABLE "webhook_deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"source" text DEFAULT 'crm' NOT NULL,
	"event_type" text,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'processed' NOT NULL,
	"error" text,
	"tenant_id" uuid
);
--> statement-breakpoint
ALTER TABLE "account_signals" ADD CONSTRAINT "account_signals_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_outputs" ADD CONSTRAINT "ai_outputs_prospect_id_prospects_id_fk" FOREIGN KEY ("prospect_id") REFERENCES "public"."prospects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "landing_page_sections" ADD CONSTRAINT "landing_page_sections_landing_page_id_landing_pages_id_fk" FOREIGN KEY ("landing_page_id") REFERENCES "public"."landing_pages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "landing_pages" ADD CONSTRAINT "landing_pages_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prospect_scorecards" ADD CONSTRAINT "prospect_scorecards_prospect_id_prospects_id_fk" FOREIGN KEY ("prospect_id") REFERENCES "public"."prospects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prospects" ADD CONSTRAINT "prospects_scraper_job_id_scraper_jobs_id_fk" FOREIGN KEY ("scraper_job_id") REFERENCES "public"."scraper_jobs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;