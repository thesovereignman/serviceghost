-- Additive, backend-only Stripe campaign attribution and delivery state.
BEGIN;
CREATE TABLE IF NOT EXISTS public.sg_checkout_attribution (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  offer text NOT NULL,
  source text NOT NULL,
  medium text,
  campaign text,
  basis text NOT NULL
);
CREATE TABLE IF NOT EXISTS public.sg_stripe_sync (
  singleton boolean PRIMARY KEY CHECK (singleton),
  since_seconds bigint NOT NULL DEFAULT 0,
  until_seconds bigint,
  page_cursor text,
  version bigint NOT NULL DEFAULT 0
);
INSERT INTO public.sg_stripe_sync (singleton) VALUES (true) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS public.sg_stripe_delivered (
  movement_id uuid PRIMARY KEY,
  delivered_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.sg_checkout_attribution ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sg_stripe_sync ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sg_stripe_delivered ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sg_checkout_attribution, public.sg_stripe_sync, public.sg_stripe_delivered FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON public.sg_checkout_attribution, public.sg_stripe_sync, public.sg_stripe_delivered FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON public.sg_checkout_attribution, public.sg_stripe_sync, public.sg_stripe_delivered FROM authenticated;
  END IF;
END $$;
COMMIT;
