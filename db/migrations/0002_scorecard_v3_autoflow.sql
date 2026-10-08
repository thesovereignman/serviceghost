-- Scorecard 3.0 autoflow: one generated report per assessment lead.
-- DO NOT APPLY to any database yet. Requires Jason's yes first.
-- Apply later with: npm run db:migrate

CREATE TABLE IF NOT EXISTS "scorecard_v3_reports" (
  "id" uuid PRIMARY KEY NOT NULL,
  "lead_id" uuid NOT NULL UNIQUE REFERENCES "leads"("id"),
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "status" text DEFAULT 'queued' NOT NULL,
  "started_at" timestamp with time zone,
  "completed_at" timestamp with time zone,
  "error" text,
  "cost_usd" numeric,
  "cost_log" jsonb,
  "payload" jsonb,
  "html" text,
  "teaser" jsonb,
  "teaser_email_sent_at" timestamp with time zone,
  "version" text DEFAULT '3.0' NOT NULL
);

CREATE INDEX IF NOT EXISTS "scorecard_v3_reports_status_idx" ON "scorecard_v3_reports" ("status");
