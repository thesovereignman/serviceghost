# Ultimate Digital Presence Scorecard — Scoring Weights v2

**Version:** v2-phase1-rebalanced  
**Date:** 2026-10-08  
**Total:** 100 points

---

## Weight Rebalancing Rationale

**Oct 2026:** AI Visibility elevated from 2 points to **18 points** as the **#1 headline check** per client direction.

When prospects search ChatGPT or Google AI Overview for "best [service] in [city]", competitors are named and Service Ghost clients are invisible. This is the leading indicator of lost jobs in 2026, so the scorecard must reflect its importance.

---

## Category Weights

| Category | Points | % of Total | Change from v1 |
|----------|--------|------------|----------------|
| **H. AI Visibility** | **18** | **18%** | **+16** (was 2 in Footprint) |
| A. Job Capture | 25 | 25% | -5 |
| C. Google Business Profile | 12 | 12% | -3 |
| B. Website Quality & Speed | 13 | 13% | -2 |
| D. Reviews & Reputation | 10 | 10% | -2 |
| E. Local Search Visibility | 11 | 11% | -2 |
| F. Online Footprint | 7 | 7% | -3 (AI moved out) |
| G. Marketing Signals | 4 | 4% | -1 |
| **TOTAL** | **100** | **100%** | — |

---

## H. AI Visibility (18 pts) — #1 HEADLINE CHECK

| Check | Points | Pass | Warn | Fail |
|-------|--------|------|------|------|
| Google AI Overview mentions (2+ trade+city queries) | 9 | ≥2 mentions | 1 mention | 0 mentions |
| ChatGPT/Perplexity mentions (2+ prompts) | 9 | ≥2 mentions | 1 mention | 0 mentions |

**Data sources:**
- DataForSEO: `serp/google/organic` with `ai_overview` item
- DataForSEO: `ai/chatgpt_llm_responses` (OpenAI API + web search)
- DataForSEO: `ai/llm_mentions` database

---

## A. Job Capture (25 pts)

| Check | Points | Pass | Warn | Fail | Phase |
|-------|--------|------|------|------|-------|
| Tap-to-call above fold on mobile | 4 | Present | — | Missing | 1 |
| Quote/booking form or online booking | 4 | Form + booking | Form only | None | 1 |
| Chat/text widget | 3 | Present | — | Missing | 1 |
| Clear offer + CTA (H1 + button in hero) | 3 | Both | One | None | 1 |
| After-hours call test (live Twilio) | 7 | Answers | VM + text-back | Rings out | **3** (n/a) |
| Speed-to-lead form test | 4 | <5 min | <1 hr | >1 hr or none | **3** (n/a) |

Phase 3 checks (call/form) marked **n/a** in Phase 1; their points redistribute pro-rata within the category.

---

## C. Google Business Profile (12 pts)

| Check | Points | Pass | Warn | Fail |
|-------|--------|------|------|------|
| GBP exists + claimed | 4 | Claimed | Unclaimed | None |
| Categories match trade (primary + 2 secondary) | 2 | Primary + ≥2 | Primary only | None |
| Hours set | 2 | Set | — | Missing |
| Photos | 2 | ≥25 | 10–24 | <10 |
| Posts (last 30 days) | 1 | Last 30d | — | None |
| Description, website, services filled | 1 | ≥2 of 3 | — | 0–1 |

---

## B. Website Quality & Speed (13 pts)

| Check | Points | Pass | Warn | Fail |
|-------|--------|------|------|------|
| Mobile performance score (PSI) | 4 | ≥90 | 70–89 | <70 |
| Core Web Vitals (LCP, INP, CLS) | 4 | 3 pass | 2 pass | 0–1 pass |
| SSL valid + HTTPS redirect | 2 | Both | — | Missing |
| Mobile-friendly (viewport, tap targets, font) | 2 | Pass | — | Fail |
| Tech basics (no broken links on top 10 pages) | 1 | 0 broken | — | ≥1 broken |

---

## D. Reviews & Reputation (10 pts)

| Check | Points | Pass | Warn | Fail |
|-------|--------|------|------|------|
| Review count vs top-3 competitor median | 4 | ≥median | ≥50% median | <50% median |
| Star rating | 3 | ≥4.7 | 4.0–4.69 | <4.0 |
| Review velocity (last 90 days) | 2 | ≥competitor median | >0 | 0 |
| Owner response rate (last 20 reviews) | 1 | ≥80% | — | <80% |

---

## E. Local Search Visibility (11 pts)

| Check | Points | Pass | Warn | Fail |
|-------|--------|------|------|------|
| Map pack rank (avg of 3 core keywords) | 5 | 1–3 | 4–10 | >10 or not found |
| Organic rank (same 3 keywords) | 3 | Any top-10 | Top 11–20 | Not in top 20 |
| NAP consistency (site/GBP/Yelp/BBB/Facebook) | 2 | All match | 1 mismatch | ≥2 mismatches |
| Service + city pages | 1 | ≥5 | — | <5 |

---

## F. Online Footprint (7 pts)

| Check | Points | Pass | Warn | Fail |
|-------|--------|------|------|------|
| Directory citations (Yelp, BBB, Angi, Nextdoor, Facebook, Apple Maps, Bing) | 3 | ≥6 | 2–5 | 0–1 |
| Social accounts (FB, IG, TikTok, YouTube, LinkedIn, Nextdoor) | 2 | ≥2 active (post ≤30d) | 1 active | Stale or none |
| Schema markup (LocalBusiness JSON-LD) | 1 | Valid | — | Missing |
| Domain authority (referring domains vs competitor median) | 1 | ≥median | — | <median |

---

## G. Marketing Signals (4 pts)

| Check | Points | Pass | Warn | Fail |
|-------|--------|------|------|------|
| Email auth (SPF + DMARC) | 2 | Both | One | None |
| Tracking (GA4/GTM, Meta pixel, call tracking) | 1 | ≥2 | — | 0–1 |
| Paid ads presence (Google Ads/LSA, Meta) | 1 | Running | — | None |

---

## Grade Bands

| Grade | Score | Meaning |
|-------|-------|---------|
| **Strong** | 85–100 | Minimal leaks; ready to scale |
| **Leaking** | 70–84 | Visible gaps; can be tightened quickly |
| **Bleeding** | 50–69 | Serious trust/visibility holes; need repair before growth |
| **Critical** | 0–49 | Invisible online; losing jobs to competitors daily |

---

## n/a checks (measured total only)

A check that was not measured is **n/a**: 0 points, and its max is left out of `measuredMax`. Category scores stay as raw earned points. The only rescaling is the overall total:

`total = round(earned / measuredMax × 100)`

**Example:** Job Capture (25 pts weight)
- Measured in Phase 1: 14 pts (tap-to-call 4 + form 4 + chat 3 + CTA 3)
- Not measured: 11 pts (call test 7 + form test 4)
- If a business earns 10 of those 14, the category shows **10/14** (not 18/25). Those 10 points go into the overall earned / measuredMax total.

---

## Data Sources Summary

| Category | Primary Sources |
|----------|-----------------|
| AI Visibility | DataForSEO: `serp/google/organic` (ai_overview), `ai/chatgpt_llm_responses`, `ai/llm_mentions` |
| Job Capture | Apify: `website-content-crawler`, Firecrawl (Phase 2), Twilio (Phase 3) |
| GBP | DataForSEO: `business_data/google/my_business_info` |
| Website Quality | Google PageSpeed Insights API |
| Reviews | DataForSEO: `business_data/google/reviews` |
| Local Visibility | DataForSEO: `serp/google/maps`, `serp/google/organic` |
| Online Footprint | DataForSEO: `serp/google/organic` (site: queries), `backlinks/summary`, Apify social actors |
| Marketing | DNS-over-HTTPS (free), Apify crawl |

---

## Typical Cost per Scorecard (Phase 1)

| Tool | Cost (USD, est.) |
|------|------------------|
| DataForSEO (Maps, SERP, AI, reviews, backlinks) | $0.40–0.60 |
| Google PageSpeed Insights API | Free (quota) |
| DNS-over-HTTPS | Free |
| Apify (crawl + social actors) | $0.05–0.15 |
| **Total** | **~$0.45–0.75** |

Phase 3 adds Twilio ($0.05–0.15 per scorecard for live call/form tests).

---

## Change Log

### v2-phase1-rebalanced (2026-10-08)

- **AI Visibility:** 2 → 18 pts (+16)
- Job Capture: 30 → 25 pts (-5)
- GBP: 15 → 12 pts (-3)
- Website Quality: 15 → 13 pts (-2)
- Reviews: 12 → 10 pts (-2)
- Local Visibility: 13 → 11 pts (-2)
- Online Footprint: 10 → 7 pts (-3, AI moved to own category)
- Marketing: 5 → 4 pts (-1)

Rationale: Elevate AI visibility to match its 2026 market impact. When prospects ask ChatGPT or Google AI for recommendations, businesses not mentioned lose jobs before the search even reaches Google Maps or organic results.

### v2-phase1 (2026-10-08, initial)

- Baseline 100-point rubric with call/form tests marked n/a in Phase 1
- AI visibility embedded in Online Footprint (2 pts)
