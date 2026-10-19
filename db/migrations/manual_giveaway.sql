-- Additive campaign migration. Apply with scripts/giveaway-migrate.ts after review.
-- Separate from the historical Drizzle journal; safe to rerun. Never db:push.
CREATE TABLE IF NOT EXISTS giveaway_campaigns (
  id text PRIMARY KEY,
  phase text NOT NULL DEFAULT 'draft' CHECK (phase IN ('draft','open','paused','frozen','drawn','published')),
  config jsonb,
  pool jsonb,
  pool_hash text,
  draw_order jsonb,
  winner_id uuid,
  public_winner text,
  drawn_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS giveaway_entries (
  id uuid PRIMARY KEY,
  campaign_id text NOT NULL REFERENCES giveaway_campaigns(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL, email text NOT NULL, phone text NOT NULL DEFAULT '',
  business text NOT NULL, business_type text NOT NULL CHECK (business_type IN ('contractor','field_service','appointments','consultations','other_local_service')),
  trade text NOT NULL, state text NOT NULL, website text NOT NULL DEFAULT '',
  business_key text NOT NULL, track text NOT NULL CHECK (track IN ('jobs','appointments','consultations')),
  challenge text NOT NULL, inquiry_method text NOT NULL CHECK (inquiry_method IN ('phone','website','booking','mixed','other')),
  attribution jsonb NOT NULL DEFAULT '{}',
  source text NOT NULL DEFAULT '',
  rules_version text NOT NULL,
  consent_version text NOT NULL, consent_text jsonb NOT NULL,
  email_consent boolean NOT NULL DEFAULT false, sms_consent boolean NOT NULL DEFAULT false,
  admin_sms_consent boolean NOT NULL DEFAULT false,
  review_state text NOT NULL DEFAULT 'pending' CHECK (review_state IN ('pending','valid','ineligible')),
  review_reason text,
  ghl_contact_id text,
  UNIQUE (campaign_id, email)
);
CREATE UNIQUE INDEX IF NOT EXISTS giveaway_valid_business ON giveaway_entries(campaign_id,business_key) WHERE review_state='valid';
CREATE TABLE IF NOT EXISTS giveaway_events (
  id bigserial PRIMARY KEY, campaign_id text NOT NULL REFERENCES giveaway_campaigns(id),
  kind text NOT NULL, entry_id uuid REFERENCES giveaway_entries(id),
  detail jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS giveaway_outbox (
  id uuid PRIMARY KEY, entry_id uuid NOT NULL REFERENCES giveaway_entries(id),
  kind text NOT NULL CHECK(kind IN ('receipt','potential_winner','result')),
  channel text NOT NULL DEFAULT 'email' CHECK(channel IN ('email','sms')),
  state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','processing','accepted','suppressed','uncertain','failed')),
  attempts integer NOT NULL DEFAULT 0,
  available_at timestamptz NOT NULL DEFAULT now(), claimed_at timestamptz,
  provider_id text, last_error text, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(entry_id,kind,channel)
);
CREATE INDEX IF NOT EXISTS giveaway_outbox_pending ON giveaway_outbox(state,available_at);
CREATE TABLE IF NOT EXISTS giveaway_rate_limits (
  key text PRIMARY KEY, window_start timestamptz NOT NULL DEFAULT now(), attempts integer NOT NULL DEFAULT 1
);
-- Deny anonymous Supabase Data API access. App uses its server-side Postgres role.
ALTER TABLE giveaway_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaway_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaway_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaway_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaway_rate_limits ENABLE ROW LEVEL SECURITY;
INSERT INTO giveaway_campaigns(id) VALUES ('golden-ticket-v1') ON CONFLICT DO NOTHING;
