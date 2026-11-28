BEGIN;
CREATE TABLE IF NOT EXISTS public.sg_growthos_form_outbox (
  lead_id uuid PRIMARY KEY REFERENCES public.leads(id) ON DELETE CASCADE,
  released boolean NOT NULL,
  stage_rank integer NOT NULL DEFAULT 0,
  fields jsonb NOT NULL DEFAULT '{}'::jsonb,
  tags text[] NOT NULL DEFAULT '{}',
  revision integer NOT NULL DEFAULT 1,
  delivered_revision integer NOT NULL DEFAULT 0,
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  last_error text,
  contact_id text,
  delivered_at timestamptz
);
CREATE INDEX IF NOT EXISTS sg_growthos_form_due ON public.sg_growthos_form_outbox(next_attempt_at)
  WHERE released AND delivered_revision < revision;
ALTER TABLE public.sg_growthos_form_outbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.sg_growthos_form_outbox FROM PUBLIC;
DO $privileges$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
    REVOKE ALL ON TABLE public.sg_growthos_form_outbox FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
    REVOKE ALL ON TABLE public.sg_growthos_form_outbox FROM authenticated;
  END IF;
END $privileges$;

CREATE OR REPLACE FUNCTION public.sg_queue_growthos_website_lead() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $fn$
BEGIN
  IF current_setting('serviceghost.website_form_write',true) IS DISTINCT FROM 'production' THEN RETURN NEW; END IF;
  IF NEW.source NOT IN ('assessment','scorecard','contact','waitlist','capacity-claim','roof-estimate',
                        'roof-estimate-contractor','redesign') THEN RETURN NEW; END IF;
  IF TG_OP='INSERT' THEN
    INSERT INTO public.sg_growthos_form_outbox(lead_id,released)
      VALUES(NEW.id, NEW.source NOT IN ('assessment','scorecard') OR NEW.email_confirmed_at IS NOT NULL)
      ON CONFLICT DO NOTHING;
  ELSIF OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.sg_growthos_form_outbox SET released=true, next_attempt_at=now()
      WHERE lead_id=NEW.id AND NOT released;
  END IF;
  RETURN NEW;
END $fn$;
CREATE OR REPLACE TRIGGER sg_queue_growthos_website_lead
  AFTER INSERT OR UPDATE OF email_confirmed_at ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.sg_queue_growthos_website_lead();
COMMIT;
