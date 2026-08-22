# GHL dial queue — founder checklist (Gold / Silver)

**Goal:** Jeth dials from **SG sales** GHL smart lists fed by Hub scrape → presence score.

## One-time setup (sales location UI)

1. Confirm you are in the **Service Ghost sales** location (not a client sub-account).
2. **Settings → Private Integrations** — create PIT with at least:
   - Contacts (read/write)
   - Custom fields (read/write) if required by your plan
3. Copy token → Vercel / `.env.local`:
   - `GHL_PIT_TOKEN=...`
   - `GHL_LOCATION_ID=...` (location id from URL or API)
   - `GHL_SYNC_ENABLED=true`
4. **Custom fields** (Contacts) — create these keys (text/number as noted):
   - `presence_score` (number/text)
   - `qualification_tier` (text: `gold` / `silver`)
   - `hub_prospect_id` (text)
   - `niche` (text)
   - `source_city` (text) — Hub city scrape
   - `website` may use native website field; optional custom `website_url` if preferred
5. **Tags:** create tags exactly `Gold` and `Silver` (case-sensitive match what Hub sends).
6. **Smart lists:**
   - **Dial Gold** — tag contains `Gold`, has phone, not DNC
   - **Dial Silver** — tag contains `Silver`, has phone, not DND
7. Point power dialer / Conversations dialer at those lists for Jeth.
8. Pipeline stages (minimum): Lead → Scorecard sent → Launch Call booked → Assessment → Won A/B/C → Deposit → Install → Live → Retained

## Runtime

- Hub Apify webhook qualifies prospects → upserts **gold/silver only** into sales GHL.
- `skip` tiers stay in Hub DB only.
- Backfill existing Hub rows: `npx tsx scripts/backfill-ghl-gold-silver.ts` (when env set).

## Fence

Ghost Agent tools and client snapshots must **never** use the sales location PIT.
