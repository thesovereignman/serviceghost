-- Job Leak Scorecard pipeline (run once in Supabase SQL editor if db:push is unavailable)
CREATE TABLE IF NOT EXISTS "scorecard_runs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "status" text DEFAULT 'queued' NOT NULL,
  "evidence" jsonb,
  "scores" jsonb,
  "leaks" jsonb,
  "recommended_sku" text,
  "teaser_html" text,
  "pitch_md" text,
  "playbook_md" text,
  "quality_flags" jsonb,
  "error" text
);

DO $$ BEGIN
  ALTER TABLE "scorecard_runs" ADD CONSTRAINT "scorecard_runs_lead_id_leads_id_fk"
    FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
