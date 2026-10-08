# DataForSEO pull: Advanced Prop Tech, LLC (advancedproptech.com)

Pulled Wed Oct 7, 2026, ~10:57–11:20 PM PT. All calls use DataForSEO v3 live endpoints (reviews use task_post + task_get).
Location for SERP/Maps: `Atlanta,Georgia,United States`, language `en`, desktop. One raw JSON response per call in this folder.
`cost_log.tsv` has status + cost for every call. No credential values are in any file (checked with grep).

## Headline findings

| # | Finding | Value | Source file(s) |
|---|---|---|---|
| 1 | **A Google Business Profile exists, but it's unclaimed and empty** (this corrects the earlier "no GBP" finding) | "Advanced Prop Tech", 8215 Roswell Rd, Atlanta GA 30350 (no "Ste 935"), +1 770-674-0700, `is_claimed: false`, **no category, no hours, 0 reviews, no rating, 1 photo (Street View)**. place_id `ChIJAQBQ-IEL9YgRzq_3OoJuVQc`, cid `528450036900016078` | `fixtures/gbp-advanced-prop-tech.json`, `my_business_info_live__advanced_prop_tech_atlanta.json`, `bizlistings_search_live__title_like_advanced_prop.json`, `fixtures/maps-advanced-prop-tech.json` |
| 2 | APT in the Maps top 20 for its 3 money searches | **Not present** in any of the 3 | `maps_live_advanced__*.json` |
| 3 | APT in the organic top 20 or local pack (6 non-brand searches) | **Not present** in any of them | `organic_live_advanced*__*.json`, `fixtures/serp-*.json` |
| 4 | Brand search "Advanced Prop Tech Atlanta" | A knowledge panel shows the unclaimed listing (0 reviews). **advancedproptech.com doesn't rank in the organic top 20 for its own name + city** | `organic_live_advanced__brand_advanced_prop_tech_atlanta.json` |
| 5 | Google AI Overview mentions APT | **No.** When an AI Overview loaded, it named only local-pack businesses (see the table below) | organic files + `fixtures/serp-cctv-atlanta.json` |
| 6 | ChatGPT (gpt-4.1-mini plus web search, Atlanta) mentions APT | **No**, in 2 of 2 prompts | `ai_chatgpt_llm_responses_live__*.json` |
| 7 | DataForSEO LLM Mentions database (ChatGPT + Google AI Overview) | **0 mentions** of advancedproptech.com on either platform | `ai_llm_mentions_search_mentions_live__domain_*.json` |
| 8 | Directories: Yelp, BBB, Angi, Nextdoor | **None found** | `organic_live_advanced__site_*_advanced_prop_tech.json` |
| 9 | Organic footprint (DataForSEO Labs, US) | 11 ranked keywords, **0 in the top 10** (5 at #11–20), est. traffic **3.2 visits/mo**. All keywords are off-target ("property tech solutions", "proptech job", "advanced home tech"), with no access control, CCTV or low-voltage terms | `labs_domain_rank_overview_live__advancedproptech.com.json`, `labs_ranked_keywords_live__advancedproptech.com.json` |
| 10 | Backlinks | 757 backlinks, 748 referring domains, rank 15, **backlinks spam score 43** (high, likely low-quality links), target spam score 5, first seen 2023-10-14 | `backlinks_summary_live__advancedproptech.com.json` |
| 11 | Paid ads | No APT ads seen. A `paid` block appeared on one "commercial low voltage contractor" run, and it isn't APT | `organic_live_advanced_loadAIO__commercial_low_voltage_contractor.json`, `labs_domain_rank_overview...` (paid count 0) |

## Named Maps top 3 (serp/google/maps/live/advanced, depth 20)

APT doesn't appear in any of the three (0/20 each).

**access control installation** (`maps_live_advanced__access_control_installation.json`)
| Rank | Title | Rating | Votes | Domain | Address | place_id / cid |
|---|---|---|---|---|---|---|
| 1 | Security One Services | 5.0 | 13 | www.sosyes.com | 794 Marietta St NW Ste 93383, Atlanta, GA 30377 | ChIJbRKsYmsM9YgRqCEZ5bo-jJ4 / 11424575327160574376 |
| 2 | True Protection Home Security and Alarm Atlanta | 5.0 | 1 | www.truehomeprotection.com | 235 Peachtree St Ste 430, Atlanta, GA 30303 | ChIJRZ_sR5kF9YgR1khgSiZ30kg / 5247387522180335830 |
| 3 | Electrician Atlanta | 4.6 | 93 | www.electrician-atlanta.net | (none listed) | ChIJ97zKr4MD9YgRyxQfDBfmGho / 1881068781042603211 |

**security camera installation** (`maps_live_advanced__security_camera_installation.json`)
| Rank | Title | Rating | Votes | Domain | Address | place_id / cid |
|---|---|---|---|---|---|---|
| 1 | Security One Services | 5.0 | 13 | www.sosyes.com | 794 Marietta St NW Ste 93383, Atlanta, GA 30377 | ChIJbRKsYmsM9YgRqCEZ5bo-jJ4 / 11424575327160574376 |
| 2 | True Protection Home Security and Alarm Atlanta | 5.0 | 1 | www.truehomeprotection.com | 235 Peachtree St Ste 430, Atlanta, GA 30303 | ChIJRZ_sR5kF9YgR1khgSiZ30kg / 5247387522180335830 |
| 3 | The Camera Guys | 4.9 | 156 | thecameraguysatl.com | 493 Flat Shoals Ave SE A, Atlanta, GA 30316 | ChIJ1d8TeFsB9YgRUsO_FnsVpB4 / 2207913335725212498 |

**commercial low voltage contractor** (`maps_live_advanced__commercial_low_voltage_contractor.json`)
| Rank | Title | Rating | Votes | Domain | Address | place_id / cid |
|---|---|---|---|---|---|---|
| 1 | McCall Enterprises | 5.0 | 541 | mccallent.com | 260 Peachtree St NW Ste 2200, Atlanta, GA 30303 | ChIJXaEwa2QP9YgRsgTTsVOTfTs / 4286744408001545394 |
| 2 | Pat Murphy Electric Inc. | 4.9 | 880 | patmurphyelectric.com | 3340 Peachtree Rd NE #1800, Atlanta, GA 30326 | ChIJoZROW18P9YgRfKfMkiLoe0I / 4790677863828072316 |
| 3 | Firmament Solutions - Low Voltage Subcontractor | 4.1 | 31 | www.firmamentsolutions.com | 510 Plaza Dr #2260, College Park, GA 30349 | ChIJaTQ7dLH89IgRPqdhroBIi2U / 7317021737112151870 |

## Organic SERP: local pack, AI Overview, APT rank (serp/google/organic/live/advanced, depth 20)

The first run of each base query didn't load async AI Overviews, so I re-ran each with `load_async_ai_overview: true` (`_loadAIO_` files). Both runs are saved. The local pack and AI Overview can change between runs.
Organic results for the 3 base queries (no city word) were mostly pages from other cities (Fargo, Las Vegas, Orlando...). The "+ Atlanta" queries in `fixtures/` are the better local read.

| Query | Run / file | Local pack (1–3) | AI Overview? | Businesses named in the AIO | APT in AIO / organic / pack? |
|---|---|---|---|---|---|
| access control installation | `organic_live_advanced__access_control_installation.json` | Security One Services (5.0/13); American Guardian Security Systems – ADT Authorized Dealer (4.8/172); NT Security (5.0/183) | Yes, but async and content not loaded | n/a | No / No / No |
| access control installation | `organic_live_advanced_loadAIO__access_control_installation.json` | True Protection (5.0/1); Security One Services (5.0/13); Pro Tech Multimedia Solutions (5.0/16) | No AIO this run | n/a | No / No / No |
| security camera installation | `organic_live_advanced__security_camera_installation.json` | True Protection (5.0/1); The Camera Guys (4.9/156); Security One Services (5.0/13) | No | n/a | No / No / No |
| security camera installation | `organic_live_advanced_loadAIO__security_camera_installation.json` | The Camera Guys; True Protection; Security One Services | **Yes, loaded** | **The Camera Guys (4.9), True Protection Home Security and Alarm Atlanta (5.0), Security One Services (5.0)**. No web references, just links to their Google listings | No / No / No |
| commercial low voltage contractor | `organic_live_advanced__commercial_low_voltage_contractor.json` | McCall Enterprises (5.0/541); LV Pros (5.0/18); Firmament Solutions (4.1/31) | No | n/a | No / No / No |
| commercial low voltage contractor | `organic_live_advanced_loadAIO__commercial_low_voltage_contractor.json` | McCall Enterprises; Firmament Solutions; Pat Murphy Electric (+ an ad: Justin Hall Consulting) | No | n/a | No / No / No |
| access control installation Atlanta | `fixtures/serp-access-control-atlanta.json` | Security One Services (5.0/13); True Protection (5.0/1); Pro Tech Multimedia (5.0/16) | No | n/a | No / No / No |
| best access control Atlanta | `fixtures/serp-best-access-control-atlanta.json` | NT Security (5.0/183); SafeStreets Home Security Atlanta (5.0/2,700); Security One Services (5.0/13) | No | n/a | No / No / No |
| CCTV installation Atlanta | `fixtures/serp-cctv-atlanta.json` | The Camera Guys (4.9/156); Pro Tech Multimedia (5.0/16); Security One Services (5.0/13) | **Yes, loaded** | **The Camera Guys (4.9, 156 reviews), Pro Tech Multimedia Solutions LLC (5.0, 16), Security One Services (5.0, 13)** | No / No / No |
| Advanced Prop Tech Atlanta (brand) | `organic_live_advanced__brand_advanced_prop_tech_atlanta.json` | Knowledge panel (unclaimed listing, 0 reviews) | Yes, async, not loaded | n/a | Own site not in organic top 20 |

**Pattern:** every AI Overview that loaded just repeated the Google Maps local pack (name + star rating + review count). On Google, a business gets into AI answers through a strong Maps listing, and APT's listing is unclaimed with 0 reviews.

## AI / LLM visibility verdict: NOT VISIBLE

| Check | Result | File |
|---|---|---|
| ChatGPT prompt: "What is the best access control installer in Atlanta?..." (gpt-4.1-mini-2025-04-14, web_search on, city Atlanta, US) | Named **NT Security** (5.0/183), **Power Access Control** (4.9/30), **SAV Systems** (5.0/45), **JNC Technologies** (5.0/1). APT not mentioned | `ai_chatgpt_llm_responses_live__best_access_control_installer_atlanta.json` |
| ChatGPT prompt: "Who is the best low voltage contractor in Atlanta for apartment and commercial buildings (access control, security cameras, structured cabling, Wi-Fi)?..." | Named **NT Security**, **LV Pros (Low Voltage Pros)**, **SAV Systems**, **Elevate Construction LLC**. APT not mentioned. (This prompt describes APT's exact services and target buildings) | `ai_chatgpt_llm_responses_live__best_commercial_low_voltage_apartments_atlanta.json` |
| LLM Mentions DB, domain advancedproptech.com, platform chat_gpt | total_count **0** | `ai_llm_mentions_search_mentions_live__domain_advancedproptech_chatgpt.json` |
| LLM Mentions DB, domain advancedproptech.com, platform google (AI Overview) | total_count **0** | `ai_llm_mentions_search_mentions_live__domain_advancedproptech_google.json` |
| LLM Mentions DB, keyword "Advanced Prop Tech" (default word_match), google | 1,235 hits, all false positives. I checked the 10 returned: none contains the phrase "Advanced Prop Tech" (topics like "ww2 german weapons", "react native"). This shows nothing about APT | `ai_llm_mentions_search_mentions_live__keyword_advanced_prop_tech_google.json` |

Caveats: LLM Responses is the OpenAI API model with web search, not the consumer chatgpt.com app (I didn't use the LLM Scraper endpoint). The ChatGPT answers quoted Google-style data (category, star rating, review count), so both ChatGPT and Google answers seem to draw on Google listings here. Both prompts also named NT Security and SAV Systems. **The endpoints work on this account:** the LLM Mentions subscription shows expiry 2050-01-01, and every AI call returned 20000 OK.

## Directories (organic SERP `site:` queries, location United States)

| Directory | Query | Found APT listing? | Notes | File |
|---|---|---|---|---|
| Yelp | `site:yelp.com "Advanced Prop Tech"` | **No** | 10 unrelated Yelp search pages (boat repair, MA etc.) | `organic_live_advanced__site_yelp_advanced_prop_tech.json` |
| BBB | `site:bbb.org "Advanced Prop Tech"` | **No** | Google dropped the site: filter and returned off-site results. The only BBB hit is a different company, "Property Tech Solutions, LLC" (Woodstock GA) | `organic_live_advanced__site_bbb_advanced_prop_tech.json` |
| Angi | `site:angi.com "Advanced Prop Tech"` | **No** | 9 unrelated Angi city category pages | `organic_live_advanced__site_angi_advanced_prop_tech.json` |
| Nextdoor | `site:nextdoor.com "Advanced Prop Tech"` | **No** | Google dropped the site: filter. No Nextdoor URLs returned | `organic_live_advanced__site_nextdoor_advanced_prop_tech.json` |

Caveat: this shows there's no listing in Google's index. It doesn't search each directory directly.

## Competitor review velocity + owner reply rate (business_data/google/reviews, depth 50, sort newest)

Window: last 90 days before 2026-10-08 06:00 UTC (Oct 7, 11 PM PT). Dates are DataForSEO `timestamp` values, which Google shows as relative times ("4 months ago"), so treat them as approximate. Metrics are in `review_metrics.json` (script: `review_metrics.py`).

| Business | Rating | Total reviews | Fetched | Reviews last 90 days | Owner reply rate | Newest review | File |
|---|---|---|---|---|---|---|---|
| Security One Services (#1 Maps, access control) | 5.0 | 13 | 13 | **0** | **100%** (13/13) | 2026-05-29 | `fixtures/reviews-security-one-services.json` (= `reviews_task_get__security_one_services.json`) |
| True Protection Home Security and Alarm Atlanta (#2) | 5.0 | 1 | 1 | **0** | 100% (1/1) | 2021-11-12 | `fixtures/reviews-true-protection.json` |
| Electrician Atlanta (#3) | 4.6 | 93 | 50 | **0** | **0%** (0/50) | 2025-12-11 | `fixtures/reviews-electrician-atlanta.json` |
| NT Security (extra: local pack #1 for "best access control Atlanta", named first by ChatGPT in both prompts) | 5.0 | 183 | 50 | **0** | **98%** (49/50) | 2026-06-27 | `reviews_task_get__nt_security.json` |
| **Advanced Prop Tech** (place_id search) | none | **0** | 0 | 0 | n/a | n/a | `fixtures/reviews-advanced-prop-tech.json` |

Electrician Atlanta (#3 Maps for access control): 4.6 stars, 93 reviews (50 fetched). **0 reviews in the last 90 days, 0% owner reply rate (0/50)**. Newest review is 2025-12-11 and the oldest fetched is 2025-01-08. File: `fixtures/reviews-electrician-atlanta.json`.

**Takeaway for the card:** none of the top 3 has had a new review in the last 90 days, and the #3 slot holder never replies. The Maps top 3 for access control is held with **13, 1 and 93 reviews**, so the bar is low. Even ~15 real reviews on a claimed, categorized profile would make APT competitive with the #1 and #2 slots.

## Fixtures for the code build (`fixtures/`, raw full response bodies)

| File | What it is | Reused or new call |
|---|---|---|
| `maps-advanced-prop-tech.json` | Maps SERP "Advanced Prop Tech Atlanta". 1 result: APT's unclaimed listing (cid 528450036900016078), no category, no rating | New |
| `serp-access-control-atlanta.json` | Organic "access control installation Atlanta" (load_async_ai_overview on) | New |
| `serp-best-access-control-atlanta.json` | Organic "best access control Atlanta" (load_async_ai_overview on) | New |
| `serp-cctv-atlanta.json` | Organic "CCTV installation Atlanta" (load_async_ai_overview on), with a loaded AI Overview | New |
| `gbp-advanced-prop-tech.json` | my_business_info/live, keyword `place_id:ChIJAQBQ-IEL9YgRzq_3OoJuVQc` (a place was found) | New (the earlier keyword-search version is `my_business_info_live__advanced_prop_tech_atlanta.json`) |
| `reviews-advanced-prop-tech.json` | Reviews task_get for APT's place_id: 0 reviews, rating null | New |
| `reviews-security-one-services.json` | Reviews task_get, cid 11424575327160574376 | Reused (copy) |
| `reviews-true-protection.json` | Reviews task_get, cid 5247387522180335830 | New (copy of `reviews_task_get__true_protection.json`) |
| `reviews-electrician-atlanta.json` | Reviews task_get, cid 1881068781042603211 | New (copy of `reviews_task_get__electrician_atlanta.json`) |

## Cost

| Category | Billable calls | Cost (USD) |
|---|---|---|
| Maps SERP | 4 | $0.0080 |
| Organic SERP (incl. site: + brand + AIO reruns) | 14 | $0.0790 |
| ChatGPT LLM Responses | 2 | $0.0590 |
| LLM Mentions | 3 | $0.3100 |
| Business Listings search | 2 | $0.0247 |
| My Business Info | 2 | $0.0108 |
| Google Reviews | 5 | $0.0187 |
| DataForSEO Labs | 2 | $0.0254 |
| Backlinks summary | 1 | $0.0240 |
| **Total (sum of response `cost` fields)** | | **$0.5597** |

Account balance went from $42.8207 before to $42.2684 after (change $0.5522). The small gap to the logged sum is probably billing lag or rounding. The budget was $2.00, so this is about 28% of it. Reviews task_get polls cost $0. The free appendix/user_data balance checks weren't saved, because that response contains the account login.

Not done or not available: Google Ads / Facebook ads data wasn't pulled. No failed calls (every POST returned 20000/20100). The only non-OK statuses were 40602 "Task In Queue" on reviews task_get polls before the tasks finished.
