# Scorecard 3.0 autoflow

Automatic Scorecard 3.0 generation when someone submits the main assessment / hero form on serviceghost.ai.

**Master switch:** `SCORECARD_AUTOFLOW_ENABLED` (default / unset = **off**). Merging this PR does not change live behavior until Jason flips the switch, applies the migration, and sets DataForSEO creds.

Do **not** submit the assessment form on a Vercel preview. Previews share the live database, SES, and HighLevel.

## What happens when the switch is on

1. Existing lead capture still runs first: save `leads` row, Jason alert, visitor confirmation email, HighLevel contact, PostHog `assessment_submitted`.
2. A `scorecard_v3_reports` row is inserted (`queued`) keyed by the lead UUID. Idempotent (`lead_id` unique).
3. A background job (`after()` plus `/api/scorecard/drain` cron) runs the 3.0 pipeline (homepage fetch + DataForSEO under a per-lead cost cap). Drain only picks `queued` and stale `running` jobs with `attempts < 2`. A stale `running` row counts as an attempt; after 2 automatic attempts it is marked failed (reason logged) and is not re-run. Failed jobs stay failed so we do not spend twice; retry with `POST /api/scorecard/job` (`Authorization: Bearer $CRON_SECRET`, JSON `{ "leadId": "..." }`). Independent DataForSEO calls run in parallel. Raw responses are checkpointed in `payload.pulls` and reused on a re-run.
4. Full HTML is stored and served at `/scorecard/<leadId>/v3` (noindex).
5. A teaser (score, verdict, 3 findings, locked rest, real booking) is emailed via SES/Resend **only to the submitter**, and shown at `/scorecard/<leadId>/teaser`.

Proceed Access `6d7c0a3a-4202-4d6a-a193-a5cf84c51027` still serves `content/scorecard-v3/proceed-access.html` byte for byte. Unknown ids 404.

## Env vars

| Variable | Default | Required to turn on? | Notes |
|---|---|---|---|
| `SCORECARD_AUTOFLOW_ENABLED` | unset/false | Yes (`true`) | Master switch |
| `DATAFORSEO_LOGIN` | unset | Yes | Basic auth. Never log. |
| `DATAFORSEO_PASSWORD` | unset | Yes | Basic auth. Never log. |
| `SCORECARD_COST_CAP_USD` | `1.00` | No | Stop paying; mark the rest Not checked yet |
| `SCORECARD_AUTOFLOW_FIXTURE` | false | No | Local `next start` only. Serves the in-repo fixture at `e2e00000-0000-4000-a000-000000000003` |
| `SCORECARD_PERPLEXITY_ENABLED` | false | No | Leave off. Perplexity stays Not checked yet |
| `SCORECARD_SEO_DATA_ENABLED` | false | No | Phase 2a. Off = PR 79 live path. On = lean/standard/full + queued DFS + `dfs_cache` |
| `SCORECARD_TIER` | `standard` | No | Default when the SEO-data flag is on and no trigger is passed (`lean` / `standard` / `full`) |
| `PAGESPEED_API_KEY` | unset | No | Free speed check; else DataForSEO Lighthouse if budget remains |
| `CRON_SECRET` | already required | Yes (already set) | Auth for `/api/scorecard/job` and `/api/scorecard/drain` |
| SES / Resend / `LEAD_NOTIFY_EMAIL` | existing | For email | Same transactional path as today |
| `GHL_SYNC_ENABLED` + PIT + location | existing | No | Optional extra: custom fields + tag `sg-scorecard-teaser-ready`. Email does **not** depend on this. |

Do not change Vercel env, HighLevel, Stripe, or the production DB from this PR.

## Migration (do not apply yet)

Files:

- `db/migrations/0002_scorecard_v3_autoflow.sql` — creates `scorecard_v3_reports`
- `db/migrations/0003_scorecard_v3_attempts.sql` — additive `attempts int not null default 0`
- `db/migrations/0006_dfs_cache.sql` — `dfs_cache` (endpoint + params_hash, jsonb, cost, TTLs). 0006 skips 0004 (PR 82 attribution) and 0005 (PR 81 closing)

Do not edit 0002 or 0003. Apply later with `npm run db:migrate` only after Jason says yes. None of these migrations have been applied.

## HighLevel (optional)

Visitor delivery is SES, not a HighLevel workflow. If you want the score on the contact anyway:

1. Custom fields (keys): `sg_scorecard_score`, `sg_scorecard_grade`, `sg_scorecard_primary_leak`, `sg_scorecard_finding_1`, `sg_scorecard_finding_2`, `sg_scorecard_finding_3`, `sg_booking_link`
2. Optional workflow: tag added `sg-scorecard-teaser-ready`

Missing fields only log an error; the scorecard still completes.

## Cost per lead (estimate)

Clean run, still Live, no PageSpeed key: **about $0.168**. Hard cap **$1.00** (configurable).

Typical live 3.0 pulls this job will attempt (estimates include depth pages, the AI Overview add-on, and the 5x `site:` multiplier):

- GBP lookup ~$0.0054
- Maps top 20 x 3 ~$0.006
- Organic depth 20 + AI Overview x 3 ~$0.018
- Brand SERP + AI Overview ~$0.004
- ChatGPT scraper x 5 ~$0.020
- Gemini scraper x 5 ~$0.020
- Own reviews via `reviews/task_post` + `task_get` ~$0.00375 (no Live mode; if it cannot finish in time the check is Not checked yet, not a fail)
- Directory `site:` searches x 4 ~$0.040
- 5x5 Maps grid (primary keyword) ~$0.050
- Lighthouse ~$0.005 if no PageSpeed key

Not called: backlinks summary. Ranked keywords only if all three organic calls fail.

Perplexity (~$0.006 x 5) is **skipped** unless Jason turns on `SCORECARD_PERPLEXITY_ENABLED` and we wire that endpoint.

If the next call would pass the cap, it is skipped and the check is **Not checked yet** (removed from the score denominator). Nothing is invented.

## Phase 2a SEO data (off)

`SCORECARD_SEO_DATA_ENABLED` is **off**. When Jason turns it on (after applying 0006):

| Trigger | Tier | Typical queued cost |
|---|---|---|
| Scraped Gold/Silver | **lean** | ~$0.058 |
| Inbound assessment (form submit) | **standard** | ~$0.18 |
| Booked Launch Call / $97 report | **full** | ~$0.44 |

Full live (~$0.58) still sits under the **$1.00** cap. New metrics (GBP posts, competitor reviews and backlinks, ranked keywords/traffic vs top 3, broken links) render as **New check, not scored yet**. Google Reviews uses `task_post` / `task_get` only — there is no Live reviews endpoint. Tests mock DataForSEO; do not make paid calls from CI or previews.

Cost estimates port OpenSEO's MIT price table (`lib/scorecard/autoflow/dfs-pricing.ts`): organic depth 20 + AI Overview live is **$0.0055**; `site:` is **$0.01**.

## Degraded vs hand-built 3.0

- No headed Chrome: no homepage PNGs, no Google Maps screenshots. Cover / phone / grid are **rendered from stored HTML and rank data**, labelled as such.
- No Playwright fold geometry, tap-target, or cookie-banner captures.
- No Treg (Bing Maps, Tomba tech stack). Bing Maps = Not checked yet. CMS guessed from HTML fingerprints.
- Perplexity = Not checked yet (see above).
- After-hours call test and website enquiry test = Not checked yet (operator-only).
- GBP posts often missing from the Business Info payload = Not checked yet.
- App-only directories (Apple Maps, Waze, …) = Can't check without a listings feed.
- Fonts load from the CSS stack (Geist/IBM Plex Mono linked via the page CSS), not the 3 MB inlined woff2 of the Proceed file.

Scoring rubric is unchanged: `lib/scorecard/scoring.ts` (`scoreUltimate`, v2-phase1-rebalanced).

## Verify locally (no form submit, no live DataForSEO)

```bash
npm test
npx tsc --noEmit
SCORECARD_AUTOFLOW_ENABLED=true SCORECARD_AUTOFLOW_FIXTURE=true SKIP_ENV_VALIDATION=1 npm run build
SCORECARD_AUTOFLOW_ENABLED=true SCORECARD_AUTOFLOW_FIXTURE=true SKIP_ENV_VALIDATION=1 npm run start
```

Then:

```bash
# Proceed Access: still the static file
curl -sD - http://localhost:3000/scorecard/6d7c0a3a-4202-4d6a-a193-a5cf84c51027/v3 -o /tmp/pa.html
# expect 200, content-type text/html, X-Robots-Tag: noindex, nofollow
# cmp /tmp/pa.html content/scorecard-v3/proceed-access.html

# Unknown id
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/scorecard/00000000-0000-4000-8000-000000000099/v3
# 404

# Fixture 3.0 (switch + fixture flags)
curl -sD - http://localhost:3000/scorecard/e2e00000-0000-4000-a000-000000000003/v3 -o /tmp/v3.html
curl -sD - http://localhost:3000/scorecard/e2e00000-0000-4000-a000-000000000003/teaser -o /tmp/teaser.html
# both 200, noindex, iframe eoNaOAb4piFQtpRhoXsi, /book, tel:+17744467821
```

Do not POST the assessment form against production or preview.

## Turn on (Jason)

1. Confirm DataForSEO balance.
2. Apply `0002_scorecard_v3_autoflow.sql` then `0003_scorecard_v3_attempts.sql` to production Postgres. Neither is applied in this PR.
3. Set Vercel Production env: `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD`, `SCORECARD_COST_CAP_USD=1.00`, `SCORECARD_AUTOFLOW_ENABLED=true`.
4. Redeploy.
5. Submit **one real domain** on production `serviceghost.ai` (not a preview). Confirm: lead row, Jason alert, confirmation email, HighLevel contact, then teaser email + `/scorecard/<leadId>/teaser` + `/v3`.
6. Optional: create the HighLevel fields/tag above.
