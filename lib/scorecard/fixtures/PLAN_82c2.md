# Ultimate Digital Presence Scorecard: Build Plan
Prepared 2026-10-07 PT. Planning only: no code changes, nothing sent. Prices marked **(est.)** are unverified estimates, so confirm each one on the vendor's pricing page before buying.

## 0. What exists today (repo inventory, `thesovereignman/serviceghost` main)
- `package.json`: Next 16, drizzle + postgres, `apify-client`, `@aws-sdk/client-sesv2`, `@anthropic-ai/sdk`, posthog. **No Firecrawl, DataForSEO, SerpAPI, Places or Twilio SDKs.**
- `lib/apify/index.ts`: actors `compass/crawler-google-places` (Maps), `compass/Google-Maps-Reviews-Scraper`, `apify/website-content-crawler`. Uses a webhook (`app/api/apify-webhook`) and `APIFY_TOKEN`/`APIFY_WEBHOOK_SECRET`.
- `lib/pagespeed/index.ts` + `PAGESPEED_API_KEY` env name (PSI is already integrated).
- `lib/presence/score.ts`, `lib/presence/prospect.ts`, `lib/qualification/score.ts`, `lib/apt/scorecard.ts`, `docs/SCORECARD-RUBRIC.md`: the existing rubric and scoring code to replace or extend.
- `app/(marketing)/scorecard/[prospectId]/page.tsx`: the render target. PR #65 adds the dropdowns.
- Env names in `.env.example`: DATABASE_URL(_POOLED), APIFY_TOKEN, APIFY_WEBHOOK_SECRET, ANTHROPIC_API_KEY, PAGESPEED_API_KEY, CRON_SECRET, AWS_* / SES_FROM_EMAIL / SES_REPLY_TO_EMAIL, RESEND_*, GHL_*, POSTHOG, ELEVENLABS. Vercel Cron is already used for the stuck-job recovery.
- Cheap live tests on advancedproptech.com:
  - PSI without a key returned "daily quota exceeded", so production must use `PAGESPEED_API_KEY` (already in env).
  - DNS over HTTPS works with no key: SPF = `v=spf1 include:secureserver.net -all`, but MX is **Microsoft 365** (outlook.com). So SPF doesn't authorize their real mail server, and there is **no DMARC record**. That's a real, free, deterministic finding and a strong "your emails go to spam" leak.
- Assistant connectors (research and QA only, not production): Apify, Bright Data, Exa, Tavily, Akta (traffic, social posts, company data), PostHog, Supabase. **No Firecrawl connector is present.** The production form flow must call server APIs with keys stored in Vercel.

## 1. Categories, checks, weights (100 pts), sources, thresholds
Every check is deterministic: a measured value goes in and a fixed point rule decides the score. Partial credit is listed as tiers. "n/a" checks re-distribute their points pro-rata within the category. Every finding stores `{value, source, fetched_at, evidence_url}`.

### A. Job Capture: catching the jobs that already come in (30)
| Check | Pts | Source | Rule |
|---|---|---|---|
| Tap-to-call above the fold on mobile | 5 | Firecrawl/Playwright render at 390px | `tel:` link visible in first viewport = 5; anywhere on page = 2; none = 0 |
| Quote/booking form or online booking | 5 | Crawl: `<form>` with phone/email fields, Calendly/GHL/ServiceTitan/Housecall widget detection | Form + booking = 5; form only = 3; none = 0 |
| Live missed-call / after-hours test | 8 | Twilio outbound call (Phase 3) at about 7:30pm local, 2 rings + voicemail detect | Human/AI answers = 8; voicemail + text-back within 5 min = 6; voicemail only = 2; rings out/full = 0 |
| Speed-to-lead test of form | 6 | Submit the form with a tracked test identity (Phase 3, operator-approved per prospect) and time the first reply by email/SMS | <5 min = 6; <1 hr = 4; <24 hr = 2; none in 48 hr = 0 |
| Chat / text widget | 3 | Crawl script detection (Podium, Birdeye, GHL, Intercom, Tidio, etc.) | Present = 3 |
| Clear offer + CTA | 3 | Crawl: H1/hero contains service + city, CTA button in hero | Both = 3; one = 1 |

### B. Website Quality & Speed (15)
| Check | Pts | Source | Rule |
|---|---|---|---|
| Mobile performance score | 5 | PSI API (mobile) | ≥90 = 5; 70–89 = 4; 50–69 = 2; <50 = 0 |
| Core Web Vitals (field CrUX, fall back to lab) | 4 | PSI `loadingExperience` | LCP ≤2.5s, INP ≤200ms, CLS ≤0.1: 4/3/1/0 by number passed (0 passed = 0) |
| SSL valid + HTTPS redirect | 2 | Fetch http→https, cert expiry | Both = 2 |
| Mobile-friendly (viewport, tap targets, font) | 2 | PSI Lighthouse audits | All pass = 2; 1 fail = 1 |
| Tech basics (modern CMS, no broken links on top 10 pages) | 2 | Crawl + Wappalyzer-style detection (open-source `wappalyzer` fingerprints, or BuiltWith) | 0 broken = 2; 1–2 = 1 |

### C. Google Business Profile (15)
| Check | Pts | Source | Rule |
|---|---|---|---|
| GBP exists + claimed/verified | 4 | Google Places API (New) Text Search + Details; "claimed" from DataForSEO `business_data/google/my_business_info` or the Apify Maps actor (`claimThisBusiness`) | Exists & claimed = 4; exists unclaimed = 1; none = 0 |
| Primary + secondary categories match trade | 2 | Places `primaryType`/`types`; DataForSEO categories | Primary matches + ≥2 secondary = 2; primary only = 1 |
| Hours set (incl. after-hours/24-7 if emergency trade) | 2 | Places `regularOpeningHours` | Set = 2 |
| Photos | 2 | Places photo count (max 10 returned) / Apify `imagesCount` | ≥25 = 2; 10–24 = 1 |
| Posts in last 30 days | 2 | DataForSEO my_business_updates / Apify | Yes = 2; last 90 days = 1 |
| Description, website link, services filled | 3 | Places + DataForSEO | 1 pt each |

### D. Reviews & Reputation (12)
| Check | Pts | Source | Rule |
|---|---|---|---|
| Review count vs top-3 competitor median | 4 | Places `userRatingCount` | ≥ median = 4; ≥50% = 2; <50% = 0 |
| Star rating | 3 | Places `rating` | ≥4.7 = 3; 4.3–4.69 = 2; 4.0–4.29 = 1 |
| Review velocity (last 90 days) | 3 | Apify Google-Maps-Reviews-Scraper (dated reviews) / DataForSEO reviews | ≥ competitor median = 3; >0 = 1 |
| Owner response rate (last 20) | 2 | Same reviews pull | ≥80% = 2; ≥30% = 1 |
Off-Google ratings (Yelp/BBB/Angi) are shown as info in section E.

### E. Local Search Visibility (13)
| Check | Pts | Source | Rule |
|---|---|---|---|
| Map pack rank for 3 core "service + city" keywords | 5 | DataForSEO SERP Google Maps / Local Finder (location = their city) | Avg rank 1–3 = 5; 4–10 = 3; 11–20 = 1; not found = 0 |
| Organic rank, same keywords | 3 | DataForSEO SERP organic | Any top-10 = 3; top-20 = 1 |
| Name, Address, Phone consistency | 3 | Compare site/GBP/Yelp/BBB/Facebook/Angi (normalized phone E.164, address via Places) | All match = 3; 1 mismatch = 1; 2+ = 0 |
| Service + city pages | 2 | Crawl: count of URLs/H1s combining a service and a place | ≥5 = 2; 1–4 = 1 |

### F. Online Footprint: social, directories, authority, AI (10)
| Check | Pts | Source | Rule |
|---|---|---|---|
| Citations on Yelp, BBB, Angi, Nextdoor, Facebook, Apple Maps, Bing Places | 3 | DataForSEO SERP `site:` queries or Bright Data/Apify Yelp+BBB actors | ≥6 = 3; 4–5 = 2; 2–3 = 1 |
| Social accounts + followers + last-post date (FB, IG, TikTok, YouTube, LinkedIn, Nextdoor) | 3 | Links found in crawl, then Apify actors (`apify/instagram-profile-scraper`, `apify/facebook-pages-scraper`, `clockworks/tiktok-profile-scraper`, `streamers/youtube-channel-scraper`) | ≥2 active (post ≤30 d) = 3; 1 active = 2; exist but stale = 1 |
| Schema markup (LocalBusiness/Service/Review JSON-LD) | 1 | Crawl | Valid LocalBusiness = 1 |
| Domain authority / referring domains | 1 | DataForSEO Backlinks summary | ≥ competitor median = 1 |
| AI search visibility | 2 | Ask Perplexity API + OpenAI (web search) + Google AI Overview (DataForSEO SERP item `ai_overview`) "best [trade] in [city]" | Mentioned in ≥2 of 3 = 2; 1 = 1 |

### G. Marketing Signals (5)
| Check | Pts | Source | Rule |
|---|---|---|---|
| Email auth SPF/DKIM/DMARC | 2 | DNS over HTTPS (free) | SPF covers MX provider + DMARC present = 2; one = 1 |
| Tracking (GA4/GTM, Meta pixel, call tracking) | 2 | Crawl script detection | 2+ = 2; 1 = 1 |
| Paid ads presence (Google Ads/LSA, Meta Ad Library) | 1 | DataForSEO SERP paid/LSA items; Meta Ad Library via Apify actor | Running = 1 (info: competitors running) |

**Total = 30+15+15+12+13+10+5 = 100.** Grades: 85+ Strong, 70–84 Leaking, 50–69 Bleeding, <50 Critical.
Compatibility: "Job Leak" ≈ A+B+G (50) and "Local Dominance" ≈ C+D+E+F (50), so the two old headline numbers can still be shown.

### Non-scored blocks
- **Competitor benchmark:** the top 3 map-pack businesses for the #1 keyword, side by side on rating, reviews, 90-day velocity, photos, PSI score, has booking, has chat, rank.
- **Estimated revenue leak ($/mo, assumptions shown and editable by the operator):**
  `leak = missed_call_rate × monthly_calls × close_rate × avg_ticket + rank_gap_share × est_local_search_volume × CTR_delta × close_rate × avg_ticket`.
  Defaults per trade come from a config table (e.g. calls/mo from the form, avg ticket by trade, 27%-style missed-call rate only if sourced). Every assumption is shown on the card. Search volume comes from DataForSEO Keywords Data. The label is always "estimate".
- Traffic estimate (Akta / DataForSEO Labs) is info only.

## 2. Tool stack
| Tool | Used for | Have? | Cost per scorecard |
|---|---|---|---|
| Google PageSpeed Insights API | B | **Have** (`PAGESPEED_API_KEY`, `lib/pagespeed`) | Free (quota) |
| DNS over HTTPS (dns.google / Cloudflare) | G email auth | Free, no key | $0 |
| Apify (Maps, Reviews, website crawler + social actors, Yelp, Meta Ad Library) | C, D, F, G | **Have** (`APIFY_TOKEN`) | ~$0.05–0.30 total (est., pay-per-result actors) |
| Anthropic | plain-language dropdown copy, NAP fuzzy match | **Have** | ~$0.02–0.05 (est.) |
| Supabase / Vercel / SES | store, host, email | **Have** | existing |
| Google Places API (New) | GBP exists, rating, count, hours, types, photos | **Need**: Google Cloud key with Places enabled (same GCP project as PSI possible) | ~$0.03–0.10 (est.; Text Search + Details Enterprise SKUs, monthly free usage cap) |
| DataForSEO | maps/organic rank, LSA/ads, AI Overview, GBP info, backlinks, keyword volume | **Need**: account, pay-as-you-go (has a minimum deposit, est. $50) | ~$0.05–0.25 (est.; ~3 kw × maps+organic + backlinks + 1 GBP lookup) |
| Firecrawl | rendered crawl, ~10–20 pages, structured extraction | **Need** (no key in code, no connector). Alternative: existing `apify/website-content-crawler` | ~$0.01–0.05 (est., credit per page) or $0 extra via Apify |
| Perplexity API + OpenAI API (web search) | AI visibility | **Need** (optional, Phase 2) | ~$0.01–0.05 (est.) |
| Twilio | live missed-call test, SMS text-back detection | **Need** (Phase 3) | ~$0.05–0.15 (est.; number rental + one short call) |
| BuiltWith | tech detection | Optional; open-source fingerprints are enough | skip |

**Estimated total: ~$0.25–$1.00 per scorecard (est.)**, depending on how many keywords and social actors run. MVP with existing tools only: ~$0.05–0.30 (Apify) + free PSI/DNS.

## 3. Pipeline architecture
1. **Form submit** (Job Leak Assessment): insert `leads`, upsert `prospects` (business name, website, phone, city, trade). Return the thank-you page right away.
2. **Queue:** insert `scorecard_jobs` (status `queued`). A worker runs via Vercel background function/`waitUntil` or a Cron poller (the stuck-job cron already exists). An idempotency key on prospect + day.
3. **Resolve identity:** Places Text Search (name + city + phone) gives `place_id`. Confirm the website domain matches. If confidence is low, flag `needs_review`.
4. **Parallel fetchers** (each with a timeout, retries and a raw-JSON snapshot to `scorecard_raw` / Supabase storage): PSI mobile+desktop · crawl · DNS · Places details · DataForSEO SERP (maps+organic+ads+AI overview) for the competitors and the prospect · reviews (Apify) · socials (Apify, from links found in the crawl) · citations · backlinks. Async Apify runs use the existing webhook pattern.
5. **Normalize** into a typed `Findings` object (zod), one record per check: value, source, evidence URL, timestamp, confidence.
6. **Score:** a pure function `score(findings, rubricVersion)` in `lib/presence/score.ts`, unit-tested with fixtures (Advanced Prop Tech as golden test). Missing data gives `n/a` and redistribution, never a guess.
7. **Store** in `prospect_scorecards`: rubric_version, total, category sub-scores, findings JSON, competitors JSON, leak estimate + assumptions, status `draft`.
8. **Render** `/scorecard/[id]` from the DB (no seed data). Unlisted, noindex.
9. **Operator review (required):** a dashboard page shows the draft, low-confidence flags and raw evidence. The operator can override with a reason (logged) and marks it `approved`.
10. **Send:** Path A stays operator-triggered. An approved scorecard enables "Send link". SES transactional only, From scorecards@, Reply-To hello@serviceghost.co. The hold-send rule stays: nothing is auto-emailed on form submit except an optional "we're building it" receipt, if Jason wants one.
11. Phase 3 live tests (calls/form submits to the prospect) run only when the operator clicks, never automatically.

## 4. Mapping to the existing design (PR #65)
- **Score ring** (no box): the total out of 100 plus a grade word. Below it, 7 small category bars.
- **Timer/fact chips** across the top (raw facts, not points): Map rank #, Reviews (count · ★), Speed score, Phone versions online, Missed-call result, Reply time.
- **Sections** = categories A–G, each with a sub-score header. Each check is a row with a pass/warn/fail chip and an **expandable dropdown** containing (1) what it means in 6th-grade words, (2) what we found, plus the source link, (3) what it costs you in jobs, (4) the fix, tied to an offer: A → Ghost on the phones / Job Capture Launch; B, E service pages → Website Launch; C, D → Local Dominance/GBP work. Terms spelled out: "Name, Address, Phone", "Google Business Profile", "Core Web Vitals (how fast your page feels)".
- **Competitor comparison block** (new): a 4-column table (You vs #1, #2, #3) with green/red cells. It turns into stacked cards on mobile.
- **Revenue leak block:** a big $/mo estimate with an "How we got this number" dropdown listing every assumption.
- **CTA:** a 15-min walkthrough or Launch Call button.

## 5. Phased rollout
- **Phase 1 MVP (existing and free tools, ~1–2 weeks):** PSI (B), DNS email auth (G), Apify website-content-crawler for tap-to-call, form, chat, CTA, schema, tracking, service pages and social links (A partial, B, E, F, G); Apify Google Maps + Reviews actors for GBP, rating, count, velocity, responses, photos, hours, categories, and the top 3 competitors via a "trade in city" search (C, D, competitor block, map-pack rank approximated from Maps search order). Deterministic scorer + golden tests, DB-driven render, operator review. Uncovered checks show "not checked yet" and their points are redistributed. Rubric `v2-mvp`.
- **Phase 2 (+Places, DataForSEO, optional Firecrawl/AI APIs):** exact map-pack and organic ranks per keyword, LSA/ads, AI Overview, backlinks, keyword volume → revenue leak, citations/NAP across directories, social follower actors, AI visibility.
- **Phase 3 (+Twilio):** operator-triggered missed-call and speed-to-lead tests. A rescan-and-compare (before/after) for clients.

## 6. Open questions for Jason
1. Is it OK to buy Google Places API access, DataForSEO (min. deposit) and later Twilio? What's the monthly cap per scorecard?
2. Firecrawl or the existing Apify crawler (Apify means no new vendor)?
3. Live tests: may we call and submit forms to prospects at all? Only after they request the scorecard? After-hours call time window? (Consent/TCPA: calls only, no automated SMS to them.)
4. Revenue leak defaults per trade: avg ticket, close rate, calls/mo. Can we add a calls-per-month question to the form?
5. Which 3 keywords per trade? Auto-derive from trade + city, or confirm per prospect?
6. Should the scorecard ever auto-send, or always wait for operator approval (current rule: always wait)?
7. Weights: is Job Capture 30 / Website 15 / GBP 15 / Reviews 12 / Local Visibility 13 / Footprint 10 / Marketing 5 right for how you sell?
8. Send a "we're building your scorecard" receipt email on form submit, or nothing until approved?
9. Show competitor names publicly on the card, or "Competitor #1–3"?
