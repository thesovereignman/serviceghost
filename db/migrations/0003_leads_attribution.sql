-- First-touch attribution on marketing leads (UTM, gclid, fbclid, landing, referrer).
-- DO NOT APPLY to any database yet. Requires Jason's yes first.
-- Apply later with: npm run db:migrate
-- Additive only. Form submit still works if this column is missing (write is try/caught).

ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "attribution" jsonb;
