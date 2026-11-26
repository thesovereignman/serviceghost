-- Double opt-in and local email suppression.
-- Apply before scorecard emails depend on confirmation.
-- Run with: npm run db:migrate
-- Safe to re-run.

ALTER TABLE "leads"
  ADD COLUMN IF NOT EXISTS "email_confirmed_at" timestamp with time zone,
  ADD COLUMN IF NOT EXISTS "email_opt_in_jti" text,
  ADD COLUMN IF NOT EXISTS "email_receipt_sent_at" timestamp with time zone;

CREATE TABLE IF NOT EXISTS "email_suppressions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "email" text NOT NULL,
  "reason" text NOT NULL,
  "detail" text,
  CONSTRAINT "email_suppressions_email_unique" UNIQUE ("email")
);

CREATE INDEX IF NOT EXISTS "email_suppressions_email_idx"
  ON "email_suppressions" ("email");
