BEGIN;

CREATE TABLE IF NOT EXISTS public.sg_form_rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  attempts integer NOT NULL
);

ALTER TABLE public.sg_form_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.sg_form_rate_limits FROM PUBLIC;
DO $privileges$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
    REVOKE ALL ON TABLE public.sg_form_rate_limits FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
    REVOKE ALL ON TABLE public.sg_form_rate_limits FROM authenticated;
  END IF;
END $privileges$;

CREATE OR REPLACE FUNCTION public.sg_queue_growthos_website_lead() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $fn$
BEGIN
  -- Spam-flagged rows stay in leads for review and must never be queued to GHL.
  IF NEW.status = 'spam' THEN RETURN NEW; END IF;
  IF NEW.source NOT IN ('assessment','scorecard','contact','waitlist','capacity-claim','roof-estimate',
                        'roof-estimate-contractor','redesign') THEN RETURN NEW; END IF;
  IF TG_OP='INSERT' AND current_setting('serviceghost.website_form_write',true) = 'production' THEN
    INSERT INTO public.sg_growthos_form_outbox(lead_id,released)
      VALUES(NEW.id, NEW.source NOT IN ('assessment','scorecard') OR NEW.email_confirmed_at IS NOT NULL)
      ON CONFLICT DO NOTHING;
  ELSIF TG_OP='UPDATE' AND current_setting('serviceghost.website_form_write',true)='confirmed_opt_in'
     AND OLD.source IN ('assessment','scorecard') AND OLD.source=NEW.source AND OLD.email=NEW.email
     AND OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL
     AND OLD.email_opt_in_jti IS NOT NULL AND NEW.email_opt_in_jti IS NULL
     AND NEW.status IS DISTINCT FROM 'spam' THEN
    INSERT INTO public.sg_growthos_form_outbox(lead_id,released) VALUES(NEW.id,true)
      ON CONFLICT (lead_id) DO UPDATE SET released=true,next_attempt_at=now()
        WHERE NOT sg_growthos_form_outbox.released;
  END IF;
  RETURN NEW;
END $fn$;

COMMIT;
