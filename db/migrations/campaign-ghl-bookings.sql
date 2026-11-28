BEGIN;
CREATE TABLE IF NOT EXISTS public.sg_booking_context (
  id uuid PRIMARY KEY,
  issued_at timestamptz NOT NULL DEFAULT now(),
  acquired_at timestamptz NOT NULL,
  calendar_id text NOT NULL,
  source text NOT NULL,
  medium text,
  campaign text,
  basis text NOT NULL
);
CREATE INDEX IF NOT EXISTS sg_booking_context_expiry ON public.sg_booking_context (issued_at);
CREATE TABLE IF NOT EXISTS public.sg_booking_state (
  appointment_id text PRIMARY KEY,
  calendar_id text NOT NULL,
  revision text NOT NULL,
  version integer NOT NULL,
  contact_key text NOT NULL,
  booked_at timestamptz NOT NULL,
  labels jsonb,
  source_updated_at timestamptz NOT NULL,
  scheduled_for timestamptz NOT NULL,
  status text NOT NULL,
  reported_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.sg_booking_context ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sg_booking_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sg_booking_context, public.sg_booking_state FROM PUBLIC;
DO $privileges$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
    REVOKE ALL ON public.sg_booking_context,public.sg_booking_state FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
    REVOKE ALL ON public.sg_booking_context,public.sg_booking_state FROM authenticated;
  END IF;
END $privileges$;
COMMIT;
