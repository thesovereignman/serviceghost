BEGIN;

-- One durable full-scorecard request per verified Grow lead. Its email address
-- stays on the canonical lead and is never duplicated in the job record.
CREATE TABLE IF NOT EXISTS public.sg_grow_scorecard_jobs (
  lead_id uuid PRIMARY KEY REFERENCES public.leads(id),
  website_url text NOT NULL,
  recipient_digest text NOT NULL CHECK (recipient_digest ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  state text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','running','accepted','suppressed','failed','delivered')),
  accepted_at timestamptz,
  delivery_started_at timestamptz,
  delivery_id text,
  delivered_at timestamptz,
  CONSTRAINT sg_grow_has_delivery_receipt CHECK (state <> 'delivered' OR
    (accepted_at IS NOT NULL AND delivered_at IS NOT NULL AND NULLIF(delivery_id, '') IS NOT NULL)),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  lease_id uuid,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sg_grow_running_lease CHECK ((state = 'running') = (lease_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS sg_grow_scorecard_due ON public.sg_grow_scorecard_jobs(next_attempt_at, created_at)
  WHERE state IN ('queued','running');
ALTER TABLE public.sg_grow_scorecard_jobs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.sg_grow_scorecard_jobs FROM PUBLIC;
DO $privacy$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE public.sg_grow_scorecard_jobs FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE public.sg_grow_scorecard_jobs FROM authenticated;
  END IF;
END $privacy$;

COMMIT;
