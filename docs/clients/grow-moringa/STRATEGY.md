# Grow Moringa — Refreshed Marketing Strategy: Scale-Up Edition (Oct 10, 2026)

**Context:** Kendrick runs Grow Moringa. Revenue went from $50K/yr to $150K/yr after the offer and positioning were refocused; he's OK with his name being used. As of Oct 10 he will **sell imported moringa as well as his own**, which removes the capacity limit of the trailer operation. The goal is to scale past $15K/month with quality intact.

Read-only plan; nothing has been changed or published.

## 1. Positioning
**Consumer:** "Moringa you can trace. Florida-grown when we have it, carefully sourced when we don't, and always labeled so you know which."
- **Two labeled product lines:**
  - **Florida-Grown Reserve:** Kendrick's farm, small-batch, limited and premium-priced.
  - **Collective Select:** imported leaf from vetted partner farms. Origin country goes on the label and listing [[NEED: countries and supplier names]], and it's tested to the Grow Moringa standard [[NEED: which tests: heavy metals, micro, pesticide; lab; per-lot COA?]].
- **Wholesale:** "Reliable moringa supply in volume, with origin and lot documentation." Imports make volume and consistent lead times credible [[NEED: MOQ, lead time, price breaks]].
- **Business community:** "Learn to grow and sell moringa with a farmer who does it." No income claims.
- **Honesty rules:**
  - Never say "USA-grown" at the brand or category level once imports ship. Use it only on Reserve SKUs.
  - Every PDP states its origin.
  - Rewrite pages that say "all our moringa is USA-grown" before the first imported unit sells.
  - Don't use "organic" unless the exact SKU is certified [[NEED: certificates per SKU]].
  - Health copy stays at structure/function plus an FDA disclaimer.

## 2. Core offer and messaging
- **Front door (consumer):** a sampler (Reserve + Select side by side) [[NEED: price]] leading into Subscribe & Save on powder and capsules.
- **Hero offers:** leaf powder (49.5K/mo search), capsules and supplements (14.8K + 8.1K, $2.5–3.1 CPC, the best paid-search economics), tea (18.1K), and trees and seeds (33.1K + 18.1K, a unique strength because he can ship live trees [[NEED: shipping states]]).
- **Message house:**
  - Proof: real farm, real founder, USA Today, a 1,000+ member community [[NEED: confirm the current number]].
  - Promise: fresh, green, traceable.
  - Reason to believe: origin on every label and lot testing.
- Keep the business-opportunity offers (Skool, GrowthOS, 7-day challenge, funds) **off the consumer home page**. Move them to `/collective`.

## 3. Marketing fix list (prioritized)
| # | Priority | Issue | Fix |
|---|---|---|---|
| 1 | P0 | The live home page (/) is titled "Members Marketplace" and shows "Preview with sample data. These producers are not real." | Restore a real home page title and meta, and remove the sample-data marketplace from the home page. |
| 2 | P0 | Sourcing claims conflict with the new import plan | Audit every "USA-grown" and "organic" mention on .com, .shop, Amazon/TikTok listings and ads, add origin labels, and update before imports ship. |
| 3 | P0 | Empty sitemap.xml (0 URLs), empty robots.txt, empty llms.txt | Publish a real sitemap, robots.txt with a Sitemap: line, and llms.txt, then resubmit in GSC. Needs the owner account (looney-bahar). |
| 4 | P1 | Clicks down 45%, brand clicks halved | Compare GA4/HighLevel and ad spend month over month [[NEED: ad spend history]], and restart brand demand (social, email to 24.5K contacts). |
| 5 | P1 | No canonicals; /home duplicates / | 301 /home to /, and add self-canonicals. |
| 6 | P1 | Compliance: income promises and "miraculous" health claims | Apply the June compliance rewrites (repo `docs/compliance-rewrites`). |
| 7 | P1 | Home page sells 40+ offers to 5 audiences | Use three doors: Shop moringa, Grow moringa, Wholesale and business. |
| 8 | P1 | /contact-us, /affiliates, /getting-started and /membership have about 45K impressions at <0.5% CTR | Rewrite titles, metas and opening answers. |
| 9 | P2 | No JSON-LD (Organization, Person for Kendrick, Product, FAQ) | Add it on .com, and fix Product schema and origin on .shop. |
| 10 | P2 | No capture of high-volume informational demand | Build the /learn answer hub (see page map). |
| 11 | P2 | No comparison or "best" pages while Rosabella dominates paid search | Add comparison pages (honest, no competitor claims we can't support). |
| 12 | P2 | Reviews are invisible and unverified | Set up a post-purchase review flow on Shopify and GBP. Display only real reviews. |
| 13 | P3 | Typos ("worlds," "Tress") and a 60-link mega-menu | Clean the copy and simplify the navigation. |
| 14 | P3 | GA4 BigQuery export can't be verified | Grant `bigquery.jobs.create` and verify `analytics_282066246`. |

## 4. Digital presence refresh plan
- **Site (.com on HighLevel):** apply fixes 1–3, 5 and 7–9 in place now. Decide later whether to ship the Astro rebuild (repo PR 1, open since June), but don't block the scale-up on it.
- **Shop (.shop on Shopify):**
  - Split collections into Reserve and Select.
  - Each PDP gets origin, a lot/COA link, usage, FAQ and the disclaimer.
  - Add Subscribe & Save, reviews and bundles.
  - Fix duplicated social and nav blocks.
- **Google Business Profile:** confirm ownership [[NEED]], set categories (farm, health food store [[NEED]]), add farm photos and weekly posts, ask every local buyer for a review, add products and services, and target "moringa near me" (1.3K) and "moringa trees for sale near me" (1.3K).
- **Social:**
  - TikTok and Instagram Reels: farm-to-jar and "which line is which" transparency videos, 3–5 a week.
  - YouTube: grow guides (planting, harvesting, northern climates), 2 a month.
  - Facebook group: community, and a weekly Kendrick live.
  - LinkedIn: wholesale and B2B.
  - TikTok Shop: Select line for volume and Reserve as the premium upsell.
  - Cadence and follower baselines [[NEED]].
- **Marketplaces:**
  - **Amazon:** list Collective Select powder and capsules. That's where commodity volume and the high-CPC capsule demand is. Use FBA once lot testing is in place, origin goes in the title and bullets, and Brand Registry needs a trademark [[NEED]].
  - **Etsy:** only for live trees, seeds and gift bundles (handmade/farm fit). Skip powder there.
  - **Walmart Marketplace:** later.
- **Reviews:** Shopify review app, plus post-purchase email/SMS at day 14 via HighLevel, GBP review requests at local pickup, and Amazon Request-a-Review. No incentivized or fabricated reviews.
- **Email/SMS (the proven lever, per the case study):** segment the 24,519 HighLevel contacts by interest (consumer, grower, business), run a launch sequence for the new Select line, a replenishment flow at day 25, and win-back.

## 5. SEO/AEO fixes from GSC
1. Sitemap, robots.txt and llms.txt (fix 3); add Sitemap: lines for both domains.
2. Canonicals and the /home 301 (fix 5).
3. Brand-demand recovery: claim the knowledge panel via Organization and Person schema plus sameAs (LinkedIn, IG, TikTok, YT, X, USA Today).
4. Quick wins from GSC: moringa affiliate program (pos 15.7), bulk moringa powder supplier us (pos 10.7), moringa trees for sale near me (pos 8–11), growing moringa in florida (pos 8.6).
5. Answer blocks (40–60 word direct answers), FAQ schema and a citable asset: a published **lot-testing results page** (if Kendrick tests), which AI engines can cite for "is moringa safe / heavy metals."
6. Ignore the impressions from "growmoringa.com facebook ads" (ad-library noise).

## 6. Keyword page map (full list: KEYWORDS.csv; 2,247 US keywords, DataForSEO, Oct 10)
| Page | Status | Primary keywords (US volume / CPC) |
|---|---|---|
| / (home) | FIX | grow moringa (brand), moringa (201K), buy moringa |
| /learn (hub) | NEW | what is moringa (14.8K), moringa leaves (9.9K) |
| /learn/moringa-benefits | NEW | moringa benefits (90.5K), moringa powder benefits (14.8K), moringa tea benefits (9.9K), moringa capsules benefits (1.9K) |
| /learn/moringa-side-effects | NEW | moringa side effects (3.6K) |
| /learn/how-to-use-moringa-powder | NEW | moringa powder how to use (260) |
| .shop leaf powder collection/PDPs | FIX | moringa powder (49.5K, $1.02), moringa leaf powder (2.9K), organic moringa powder (8.1K, $1.67, only if certified) |
| .shop capsules PDP | FIX | moringa supplement (14.8K, $2.63), moringa capsules (8.1K, $2.54), moringa pills (2.4K) |
| .shop tea / loose leaf | FIX | moringa tea (18.1K) |
| .shop seed oil | FIX | moringa oil (5.4K, $1.31), moringa seed oil (880) |
| /grow + .shop trees and seeds | FIX/NEW | moringa tree (33.1K), moringa plant (9.9K), moringa seeds (18.1K), moringa tree/plant for sale (6.6K), moringa seeds for sale (1.9K) |
| /moringa-trees-for-sale-near-me (+ GBP) | NEW | moringa trees for sale near me (1.3K), moringa near me (1.3K), moringa powder near me (720) |
| /grow/florida | NEW | growing moringa in florida (GSC pos 8.6) |
| /wholesale | FIX | bulk moringa powder (70, $2.82), wholesale moringa powder, bulk moringa powder supplier us (GSC pos 10.7) |
| /usa-grown-vs-imported-moringa | NEW | organic moringa (1.6K, $2.81), USA-grown moringa. This is the transparency page. |
| /best-moringa-powder | NEW | best moringa powder (880, $2.87) |
| /compare/moringa-vs-matcha, /vs-spirulina | NEW | moringa vs matcha (590), moringa vs spirulina (390) |
| /compare/rosabella-moringa-alternative, /kuli-kuli | NEW (careful) | rosabella moringa (33.1K, $2.80), rosabella moringa review (4.4K), kuli kuli moringa powder (1K) |
| /affiliates | FIX | moringa affiliate program (GSC pos 15.7) |
| /contact-us, /getting-started, /membership | FIX | CTR rewrites |
| /collective (business) | NEW, consolidates GrowthOS, Skool, challenge | make money with moringa (see CSV) |

Note: DataForSEO reports clustered volumes, so near-variants share a number. Use `cluster_head` in the CSV to de-duplicate. Total spend was about $0.59, under the $5 cap.

## 7. Content plan
- **Weekly:**
  - 1 /learn answer page (from the 32 drafted research briefs; claim-safe).
  - 1 grow guide or YouTube video.
  - 3–5 short videos (farm, harvest, lab/lot transparency, recipes).
  - 1 email to each segment.
- **Monthly:** a Kendrick live, one "Collective grower spotlight" (with permission), and a wholesale case story (only with real customers [[NEED]]).
- **Pillars:** Traceable moringa (origin and testing), Grow it (trees, climate, harvest), Use it (recipes, routines), Build with it (wholesale and community, no income claims).

## 8. 90-day roadmap and KPIs
- **Days 0–30: fix and label**
  - P0 fixes 1–3, the sourcing-claims audit, origin labels, Reserve/Select collections.
  - Sitemap, robots, llms and canonicals, then GSC resubmit.
  - Review flow live, GBP cleaned up.
  - Email launch of Select to the segmented list.
  - Kendrick answers the [[NEED]] list.
- **Days 31–60: capture demand**
  - Ship 6 /learn pages, /grow/florida, the trees-near-me page, the /wholesale rewrite, and the USA-grown-vs-imported page.
  - Launch Amazon (Select powder and capsules).
  - Test Google Shopping/Search on capsules and powder [[NEED: budget]].
  - Replenishment flows.
- **Days 61–90: scale**
  - Comparison and best pages, wholesale outreach to retailers and herbal shops, TikTok Shop push.
  - Etsy for trees and seeds.
  - Monthly KPI review, then double down on the top 2 channels.

| KPI | Baseline | 90-day target |
|---|---|---|
| Monthly revenue | about $12.5K/mo ($150K/yr) | >$15K/mo, then scale [[NEED: Kendrick's goal]] |
| GSC clicks (28 days) | 910 per period (GSC audit window) | back above 1,653 (prior period) |
| Brand clicks "grow moringa.com" | 167 | ≥341 |
| Sitemap URLs indexed | 0 submitted | all core pages |
| Home page CTR | 2.38% site-wide | ≥4% |
| Reviews (Shopify + GBP) | [[NEED]] | +50 verified [[NEED: confirm feasible]] |
| Email/SMS revenue share | [[NEED]] | track |
| Wholesale accounts | [[NEED]] | track |
| Subscription customers | [[NEED]] | track |
| Amazon units/mo | 0 | first 30 days live |

## Open questions ([[NEED]])
Import origin and suppliers; testing protocol and COAs; organic certification per SKU; labeling wording and legal review; wholesale MOQ and pricing; tree shipping states; GBP ownership; current review counts; social baselines; ad spend history; trademark for Amazon Brand Registry; current member count; Kendrick's revenue target; budget.
