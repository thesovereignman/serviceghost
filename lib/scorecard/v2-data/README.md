# V2 Scorecard Data

Per-prospect v2 scorecard data files. Each prospect gets a single JSON file named `{prospectId}.json` containing the complete scored result.

## How to Add a New Prospect

### 1. Collect DataForSEO Fixtures

Place the raw DataForSEO API responses in `lib/scorecard/fixtures/` with the following naming convention:

#### Required Fixtures

**Google Business Profile (GBP):**
- `gbp-{business-slug}.json`
- Endpoint: `POST /v3/business_data/google/my_business_info/live`
- Request params:
  ```json
  {
    "keyword": "business name + location",
    "location_name": "City, State, Country",
    "language_code": "en"
  }
  ```

**Reviews:**
- `reviews-{business-slug}.json`
- Endpoint: `POST /v3/business_data/google/reviews/live`
- Request params:
  ```json
  {
    "keyword": "business name + location",
    "location_name": "City, State, Country",
    "language_code": "en",
    "depth": 100
  }
  ```

**Google Maps (Local Pack):**
- `maps-{business-slug}.json` (for the business itself)
- `maps_live_advanced__{keyword-slug}_{hash}.json` (for each keyword search)
- Endpoint: `POST /v3/dataforseo_labs/google/maps_search/live`
- Request params:
  ```json
  {
    "keyword": "service keyword + location",
    "location_name": "City, State, Country",
    "language_code": "en"
  }
  ```
- Need 2-3 keyword searches covering core services

**Competitor Reviews:**
- `reviews-{competitor-slug}.json` (for each top 3 competitor)
- Same endpoint as business reviews above

**AI Visibility (SERP with AI Overview):**
- `serp-{keyword-slug}.json` (for 2-3 core keywords)
- Endpoint: `POST /v3/serp/google/organic/live/advanced`
- Request params:
  ```json
  {
    "keyword": "service keyword + location",
    "location_name": "City, State, Country",
    "language_code": "en",
    "device": "desktop",
    "os": "windows"
  }
  ```

**ChatGPT/AI Responses:**
- `ai_chatgpt_llm_responses_live__{prompt-slug}_{hash}.json`
- Endpoint: `POST /v3/dataforseo_labs/ai_chatgpt_llm_responses/live`
- Request params:
  ```json
  {
    "query": "best [service] in [location]",
    "max_tokens": 1000
  }
  ```
- Need 2-3 varied prompts

**LLM Mentions:**
- `ai_llm_mentions_search_mentions_live__domain_{domain}_google_{hash}.json`
- `ai_llm_mentions_search_mentions_live__domain_{domain}_chatgpt_{hash}.json`
- Endpoint: `POST /v3/dataforseo_labs/ai_llm_mentions/search_mentions/live`
- Request params:
  ```json
  {
    "domain": "example.com",
    "search_engine": "google" // or "chatgpt"
  }
  ```

**Backlinks:**
- `backlinks_summary_live__{domain}_{hash}.json`
- Endpoint: `POST /v3/backlinks/summary/live`
- Request params:
  ```json
  {
    "target": "example.com"
  }
  ```

**Citations (site: searches):**
- `organic_live_advanced__site_{directory}__{business-slug}_{hash}.json`
- Need searches for: Yelp, BBB, Angi, Nextdoor (if applicable)
- Endpoint: `POST /v3/serp/google/organic/live/advanced`
- Request params:
  ```json
  {
    "keyword": "site:yelp.com \"business name\"",
    "location_name": "United States",
    "language_code": "en"
  }
  ```

**Ranked Keywords:**
- `labs_ranked_keywords_live__{domain}_{hash}.json`
- Endpoint: `POST /v3/dataforseo_labs/google/ranked_keywords/live`
- Request params:
  ```json
  {
    "target": "example.com",
    "location_name": "City, State, Country",
    "language_code": "en"
  }
  ```

#### Optional (Not Yet Implemented)
- PageSpeed Insights (PSI) data
- Site crawl data (tap-to-call, forms, chat widgets, etc.)
- DNS records (currently live-checked)

### 2. Update the Pipeline Script

If using a different fixture set than Advanced Prop Tech:

1. Copy `lib/scorecard/pipeline-real.ts` to a new file (e.g., `pipeline-proceed-access.ts`)
2. Update the fixture file names in the `loadFixture()` calls
3. Update business-specific constants (name, domain, etc.)
4. Export a function like `runProceedAccessScorecard()`

OR use the generic script (coming soon) that loads fixtures from a directory.

### 3. Generate the V2 Data File

```bash
npx tsx scripts/generate-v2-scorecard.ts <prospectId> <fixturesDir>
```

Example:
```bash
npx tsx scripts/generate-v2-scorecard.ts 51d29370-2667-4876-b062-d6fce081b48f lib/scorecard/fixtures
```

This creates `lib/scorecard/v2-data/{prospectId}.json`

### 4. Test Locally

Visit `http://localhost:3000/scorecard/{prospectId}` to see the v2 design.

### 5. Deploy

Commit the v2 data file and push. The per-prospect route automatically detects v2 data and renders the new design.

## V2 Data File Structure

```typescript
{
  "findings": {
    // Raw findings from all data sources
    "tapToCall": { "value": false, "source": "...", ... },
    "gbpExists": { "value": "claimed", "source": "...", ... },
    // ... all 20+ findings
    "competitors": [
      {
        "rank": 1,
        "name": "Competitor Name",
        "rating": 4.8,
        "reviewCount": 234,
        "reviewVelocity90d": 12,
        "ownerResponseRate": 0.85,
        // ...
      }
    ]
  },
  "scores": {
    "aiVisibility": 0,
    "jobCapture": 0,
    "googleBusinessProfile": 1,
    "websiteQuality": 13,
    "reviews": 2,
    "localVisibility": 2,
    "onlineFootprint": 1,
    "marketingSignals": 0,
    "total": 19,
    "grade": "Critical",
    "details": {
      // Per-category check-level details
    }
  },
  "primaryLeak": "Not showing up when people ask ChatGPT or Google AI for shops like yours",
  "rubricVersion": "v2-phase1-rebalanced"
}
```

## Current Prospects

- **51d29370-2667-4876-b062-d6fce081b48f** - Advanced Prop Tech, LLC
- **6d7c0a3a-4202-4d6a-a193-a5cf84c51027** - Proceed Access (pending fixtures)
- **cf985e53-6a60-4363-a59c-b533b1bb2fe9** - Power Access Control (optional)
