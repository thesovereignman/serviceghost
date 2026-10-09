# PostHog — Service Ghost paid-funnel tracking

**Project:** Service Ghost (`105971`) · token on Vercel `prospectinghub` as `NEXT_PUBLIC_POSTHOG_KEY`.

SDK mounts in the root layout via `AnalyticsProviders` → `$pageview` on App Router routes. Teaser and `/v3` HTML inject a minimal posthog-js snippet (no root layout).

This is **tracking only**. Payments (Stripe webhook, unlock, checkout) and the HighLevel booking webhook are PR B and PR C.

## Identity

1. **distinct_id = lowercased email** once the email is known (form submit). Repeat submits reuse one person.
2. Server **aliases `lead_<leadId>` → email**. Teaser / `/v3` snippets bootstrap `distinctID: 'lead_<id>'` so those views land on the same person without putting PII in HTML.
3. Forms post hidden `ph_distinct_id` and `ph_session_id`. The server `identify`s with `$anon_distinct_id` and puts `$session_id` on `assessment_submitted`. Client `identify(email)` stays as belt and braces.
4. After submit the client registers super-properties `lead_id` and `funnel_version: 'paid-v1'`.

## First-touch

Cookie `sg_ft` (90 days, first-party, first write wins) stores `utm_*`, `gclid`, `fbclid`, landing path, and referrer. Copied onto `assessment_submitted` and stored in `leads.attribution` after migration `0004_leads_attribution.sql` is applied. GHL custom fields `utm_source`, `utm_campaign`, and `first_touch` are written when sync is on.

## Canon events (Phase 1)

| Event | Owner | Where | Notes |
|-------|--------|-------|--------|
| `$pageview` / `$pageleave` | Client | `PostHogPageView` + HTML snippet | Do not rename |
| `cta_clicked` | Client | `TrackedLink` / `data-cta-id` | Replaces new writes of `pricing_cta_click` / `checkout_cta_click` |
| `assessment_started` | Client | Assessment + hero first focus | `surface` |
| `assessment_submitted` | **Server only** | `assessment/actions.ts` | `lead_id`, `domain`, `$session_id`, first-touch `utm_*`, `is_repeat_email` |
| `teaser_email_sent` | Server | `runner.ts` after a successful send | `lead_id`, `domain`, `trade`, `score`, `report_cost_usd` |
| `teaser_viewed` | Client snippet | Teaser HTML | Bootstrapped `lead_<id>` |
| `report_viewed` | Client snippet | Autoflow `/v3` HTML | `paid: false` until the paywall (PR B) |
| `call_booking_widget_completed` | Client | `/book` + teaser/report iframe | Origin-checked `msgsndr-booking-complete`. Diagnostic only |
| `cta_view` / `qualify_submit` / `booking_click` / `unlock_click` | Client | Closing-flow HTML (`CLOSING_FLOW_ENABLED=true`) | `variant`, `lead_id`, `prospect_id`, `placement` |
| `call_booked` / `closed_won` | Server | `/api/closing/ghl-webhook` | Same props. Hook is dry-run until follow-up + production |

Reserved names (do not fire yet): `unlock_checkout_started`, `report_unlocked`, `call_checkout_started`, `call_paid`, `call_held`, `call_no_show`, `deal_won`, `payment_refunded`.

Flag `closing-call-variant` (`free_call` / `paid_197`, default `free_call`): document only. Do not create it from this PR. See `docs/closing-flow/README.md`.

Leave `vsl_*`, `redesign_*`, and `roof_estimate_*` alone.

## Proxy / env

```
NEXT_PUBLIC_POSTHOG_KEY=phc_…
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Code already reads `NEXT_PUBLIC_POSTHOG_HOST` and sets `ui_host: 'https://us.posthog.com'`. **To go live on the existing reverse proxy**, set Production + Preview:

```
NEXT_PUBLIC_POSTHOG_HOST=https://n.serviceghost.ai
```

Then redeploy. Do not add any other new env vars.

Init is still deferred until idle, first interaction, or 3.5 s (LCP). Visitors who bounce before that never get a `$pageview`. First-touch cookie is written immediately so UTMs are not lost.

Replay and heatmaps stay **off** in code.

## Migration (staged — do not apply)

`db/migrations/0004_leads_attribution.sql` adds `leads.attribution jsonb`. Numbered 0004 because draft PR 79 already uses `0003_scorecard_v3_attempts.sql`. Form submit still works if the column is missing (the write is try/caught). Apply only after Jason says yes:

```
npm run db:migrate
```

## Test steps (local / preview — do not submit live forms on previews)

1. `npm run typecheck && npm run lint && npm test`
2. Load `/` with `?utm_source=ig&utm_medium=social&fbclid=test` — cookie `sg_ft` is set; later navigations do not overwrite it.
3. Focus the hero or `/assessment` form → `assessment_started`.
4. Hidden fields `ph_distinct_id`, `ph_session_id`, `sg_ft` populate after PostHog init (first interaction).
5. After a **local** submit (never on a Vercel preview: previews hit live DB / SES / GHL): one server `assessment_submitted`, person identified by email, alias `lead_<id>`, no client duplicate.
6. Teaser HTML (fixture with `SCORECARD_AUTOFLOW_FIXTURE=true`) includes the snippet marker `data-sg-ph="1"` when the PostHog key is set, and fires `teaser_viewed`.
7. `/book` ignores `message` events from non-LeadConnector origins.
8. Email HTML links include `utm_source=serviceghost&utm_medium=email&utm_campaign=<teaser|confirmation|pathA>` and `lid=` when a lead id is known.

## The one number

Paid-funnel conversion from `$pageview` → `assessment_submitted` → `teaser_email_sent` → `teaser_viewed`. Do not sum off-funnel events (`vsl_*`, roof estimate).
