-- Closing-flow qualify answers + paid-unlock stub on marketing leads.
-- DO NOT APPLY to any database yet. Requires Jason's yes first.
-- Apply later with: npm run db:migrate
-- Additive only. Writes are try/caught so a missing column never breaks a request.

ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "qualification" jsonb;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "report_unlocked" boolean DEFAULT false;
