-- Accepted transactional confirmation email for a jason.report Grow request.
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS email_opt_in_delivery_id text;
