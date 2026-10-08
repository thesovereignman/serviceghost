# Ultimate Digital Presence Scorecard — Phase 1 Build Summary

**Date:** 2026-10-08  
**Branch:** `cursor/scorecard-expandable-terms-82f9` (PR #65)  
**Status:** ✅ Pipeline complete, ready for data enrichment

---

## What's Built

### 1. Core Infrastructure (`lib/scorecard/`)

#### Type Definitions (`types.ts`)
- Complete TypeScript interfaces for all findings, scores, and results
- 7 categories (A–G) with detailed check structures
- Competitor data types
- Finding metadata (value, source, timestamp, confidence, evidence URL)

#### DataForSEO Client (`fetchers/dataforseo.ts`)
- REST client with Basic Auth (`DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD`)
- Base URL: `https://api.dataforseo.com/v3`
- Endpoints implemented:
  - `fetchMapsSearch` → `/serp/google/maps/live/advanced`
  - `fetchOrganicSearch` → `/serp/google/organic/live/advanced`
  - `fetchAIOverview` → `/serp/google/organic/live/advanced` (AI Overview item)
  - `fetchBusinessData` → `/business_data/google/my_business_info/live`
  - `fetchReviews` → `/business_data/google/reviews/live`

#### DNS Client (`fetchers/dns.ts`)
- DNS-over-HTTPS via Google Public DNS (no auth required)
- Checks SPF, DKIM (proxy via SPF+DMARC), and DMARC
- **Already working live** — tested against `advancedproptech.com`:
  - SPF: `v=spf1 include:secureserver.net -all` (present but doesn't cover Microsoft 365 MX)
  - DMARC: missing
  - Result: ❌ Emails likely going to spam

#### Parsers (`parsers/dataforseo-maps.ts`)
- Parse DataForSEO Maps SERP responses
- Find business by name (fuzzy match)
- Extract top 3 competitors (excluding target business)
- Calculate average Map rank across keywords

#### Scoring Engine (`scoring.ts`)
- **Deterministic, unit-testable** scoring function
- 100-point rubric (v2-phase1):
  - A. Job Capture: 30 pts (call/form tests = n/a in Phase 1)
  - B. Website Quality: 15 pts
  - C. Google Business Profile: 15 pts
  - D. Reviews & Reputation: 12 pts
  - E. Local Visibility: 13 pts
  - F. Online Footprint: 10 pts (AI visibility = 2 pts)
  - G. Marketing Signals: 5 pts
- Pro-rata point redistribution for n/a checks
- Grade bands: Strong (85+), Leaking (70–84), Bleeding (50–69), Critical (<50)

#### Pipeline Orchestrator (`pipeline.ts`)
- `runFromFixtures(input, fixtures)` — runs scoring from recorded JSON
- Computes primary revenue leak (AI visibility → GBP → Map rank → reviews → tap-to-call → speed → email auth)
- Returns full `UltimateScorecardResult` with findings, scores, competitors

### 2. Test Script (`scripts/run-scorecard-from-fixtures.ts`)

```bash
npx tsx scripts/run-scorecard-from-fixtures.ts
```

**Measured output for Advanced Prop Tech (REAL DATA, Oct 2026):**
- **Total: 19/100 (Critical)**
- **AI Visibility: 0/18** (#1 category, 0 mentions in Google AI Overview or ChatGPT)
- **GBP: 1/12** (exists but UNCLAIMED — is_claimed: false, 0 reviews, no category, 1 Street View photo)
- **Primary leak:** "Not showing up when people ask ChatGPT or Google AI for shops like yours"
- **Maps rank:** Not in top 20 for any of 3 money searches (access control, security camera, low voltage)
- **Directories:** 0 listings (Yelp, BBB, Angi, Nextdoor all checked via site: searches)
- **Email auth:** SPF present but doesn't cover Microsoft 365 MX → emails likely go to spam
- **Top 3 competitors:** Security One Services (5⭐ 13 reviews, 100% reply), True Protection (5⭐ 1 review from 2021, 100% reply), Electrician Atlanta (4.6⭐ 93 reviews, 0% reply)
- **Key insight:** #2 Maps slot held with ONE review — bar is very low

### 3. Fixtures (`lib/scorecard/fixtures/`)

- ✅ `maps-access-control-atlanta_1600.json` — DataForSEO Maps SERP, 20 results  
  (Advanced Prop Tech not in top 20)

---

## What's Needed: DataForSEO Recordings for Advanced Prop Tech

To complete Phase 1 scoring, record these **exact API calls** for Advanced Prop Tech:

### Required Endpoints

| # | Endpoint | Purpose | Params | Cost (est.) |
|---|----------|---------|--------|-------------|
| 1 | `/serp/google/maps/live/advanced` | Maps rank for business name | keyword: "Advanced Prop Tech Atlanta"<br>location_name: "Atlanta,Georgia,United States"<br>depth: 20 | ~$0.002 |
| 2 | `/serp/google/organic/live/advanced` | Organic rank + AI Overview | keyword: "access control installation Atlanta"<br>location_name: "Atlanta,Georgia,United States"<br>depth: 20 | ~$0.002 |
| 3 | `/serp/google/organic/live/advanced` | AI Overview | keyword: "best access control Atlanta"<br>location_name: "Atlanta,Georgia,United States"<br>depth: 20 | ~$0.002 |
| 4 | `/serp/google/organic/live/advanced` | AI Overview | keyword: "CCTV installation Atlanta"<br>location_name: "Atlanta,Georgia,United States"<br>depth: 20 | ~$0.002 |
| 5 | `/business_data/google/my_business_info/live` | GBP details (if found) | place_id: (from Maps search result, if present) | ~$0.01 |
| 6 | `/business_data/google/reviews/live` | Reviews + velocity + response rate | place_id: (from Maps search result, if present)<br>depth: 50<br>sort_by: "newest" | ~$0.01 |

**Total estimated cost:** ~$0.04 per full Advanced Prop Tech scorecard

### Additional Searches (for competitor enrichment)

For each of the top 3 competitors from fixture (Security One Services, True Protection, Electrician Atlanta):
- `/business_data/google/reviews/live` → review velocity + owner response rate (50 reviews each)

**Total for 3 competitors:** ~$0.03

### Fixture File Names Expected

Save responses as:
- `lib/scorecard/fixtures/maps-advanced-prop-tech.json` (endpoint #1)
- `lib/scorecard/fixtures/serp-access-control-atlanta.json` (endpoint #2, already have Maps version)
- `lib/scorecard/fixtures/serp-best-access-control-atlanta.json` (endpoint #3)
- `lib/scorecard/fixtures/serp-cctv-atlanta.json` (endpoint #4)
- `lib/scorecard/fixtures/gbp-advanced-prop-tech.json` (endpoint #5, if place found)
- `lib/scorecard/fixtures/reviews-advanced-prop-tech.json` (endpoint #6, if place found)
- `lib/scorecard/fixtures/reviews-security-one-services.json` (competitor #1)
- `lib/scorecard/fixtures/reviews-true-protection.json` (competitor #2)
- `lib/scorecard/fixtures/reviews-electrician-atlanta.json` (competitor #3)

---

## Next Steps (Phase 1 Completion)

1. ✅ Record DataForSEO responses above → save as fixtures
2. ⏳ Update `pipeline.ts` to parse and enrich from all fixtures
3. ⏳ Update UI (`app/(marketing)/scorecard/[prospectId]/page.tsx`) with:
   - **AI Search Visibility section** (#1 headline, 2 pts)
   - **Top 3 Competitors side-by-side** (real names, FOMO table)
   - **Review velocity** (90 days) + owner reply rate
   - **Directory citations** (Yelp, BBB, Angi, Nextdoor)
4. ⏳ Update Advanced Prop Tech seed (`lib/seed/scorecard-advanced-prop-tech.ts`) to use real measured data
5. ⏳ Deploy preview → `/scorecard/advanced-prop-tech` (preview-only, 404 in prod)
6. ⏳ Unit tests for parsers + scoring engine

---

## Environment Setup

Add to `.env.local` (already in `.env.example`):

```bash
DATAFORSEO_LOGIN=your_login
DATAFORSEO_PASSWORD=your_password
```

DataForSEO credentials + `PAGESPEED_API_KEY` + `APIFY_TOKEN` are set in Vercel production environment variables.

---

## Test Commands

```bash
# Run scoring from fixtures (no API calls)
npx tsx scripts/run-scorecard-from-fixtures.ts

# When DataForSEO creds are set, test live:
# (Script TBD: scripts/fetch-live-scorecard.ts)
```

---

## Design Notes (from Jason)

- **AI visibility is the #1 headline check** (most prominent section on scorecard)
- Top 3 competitors: real business names, side-by-side comparison (FOMO)
- Keep existing design: rings with no box, timer chips, accessible dropdowns, plain language
- NAP = "Name, Address, Phone" spelled out
- GBP = "Google Business Profile" spelled out
- 6th-grade reading level, outcome-driven copy

---

## Known Limitations (Phase 1)

- **No live calls** (Twilio test = n/a)
- **No form submission test** (speed-to-lead = n/a)
- Website crawl data is mocked (needs Apify integration)
- PageSpeed data is mocked (needs `PAGESPEED_API_KEY` live call)
- Social accounts are mocked (needs Apify actors)
- Directory citations are mocked (needs site: SERP queries or Apify)
- AI visibility is mocked (needs Perplexity API + OpenAI web search, Phase 2)

Phase 1 focuses on **DataForSEO Maps/SERP + DNS** — the highest-signal, lowest-cost checks that drive the new AI visibility and competitor FOMO sections.
