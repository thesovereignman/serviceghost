# PostHog — Service Ghost

**Project:** Service Ghost / Default (`105971`) · token already on Vercel `prospectinghub` as `NEXT_PUBLIC_POSTHOG_KEY`.

SDK is mounted in root layout via `AnalyticsProviders` → pageviews on public production routes only after an affirmative optional-tracking choice.

## Canon events

| Event | Where | Status |
|-------|-------|--------|
| `$pageview` | `PostHogPageView` | Consent-gated; skipped on `/team`, `/dashboard`, `/login`, `/ops`, `/giveaway`, localhost, `*.vercel.app`. Query strings are removed. |
| `assessment_started` | Assessment + hero form first focus | Live |
| `assessment_submitted` | **Server only**, after persisted lead and optional-tracking consent; visitor ID is aliased to opaque `lead_<id>` | Live — includes safe first-touch UTMs, UUID `$session_id`, path-only `$current_url`; no submitted website/contact details |
| `waitlist_submitted` | Persisted capacity waitlist or seat claim with consent | `intent` is `waitlist` or `claim-seat`. |
| `roof_estimate_submitted` | Persisted roof-estimate lead with consent | `intent` separates homeowner estimates and contractor requests; historical events also had a browser duplicate. |
| `contact_submitted` | Server only, after the contact lead row is created and optional tracking is granted | Includes opaque lead ID, browser/session correlation when available, and consented first-touch properties. |
| `cta_clicked` | `Fix My Leaks with Jason` (`TrackedLink`) and checkout | Live |
| Booked call | GHL appointment outcome | Not sent from the public site. Verify an appointment through GHL before reporting it. |
| `assessment_delivered` | When report email sends | TODO (notify path) |
| `report_opened` | Assessment email link | TODO |
| `checkout_cta_click` | `/checkout` Stripe button (Ghost System deposit) | Live |
| `unlock_paid` | Signed scorecard Stripe webhook, with paid status and checkout consent metadata | $97 report only; legacy sessions without consent evidence are excluded. Not Ghost System revenue. |
| `vsl_play` / `vsl_cta_reveal` / `vsl_cta_click` | `/vsl` | Live |

Dropped on purpose (closed PR #80 paid funnel): `report_viewed` paid flags, `call_paid`, `$197` call, Website Launch / Job Capture CTA labels.

Raw scorecard report and teaser HTML send no browser PostHog events. Historical stored report HTML is stripped of the former PostHog bootstrap when served.

Deliberately off (handoff): session replay, heatmaps, scroll-depth ad cookies — client init sets `disable_session_recording` + `enable_heatmaps: false`.

## First-touch attribution

Cookie `sg_ft` (90 days, `SameSite=Lax`, first write wins) is written only after optional-tracking consent: `utm_*`, `gclid`, `fbclid`, landing path, referrer.

- The browser records the first eligible, consented landing. Browser events and server assessment/contact events receive `first_touch_utm_*`, `first_touch_referring_domain` (hostname), and `first_touch_landing_path` (top-level section) when available. If a visitor first allows measurement on a later page, the earlier landing is unknown.
- Use native session-entry properties for the current visit. New server assessment/contact events put the SDK session entry’s validated campaign tags in `utm_*` only when a browser session is available. Earlier assessment events used these keys for first touch.
- Meta Ads URL Parameters: `utm_source=meta&utm_medium=paid_social&utm_campaign={{campaign.id}}&adset_id={{adset.id}}&ad_id={{ad.id}}`. Use canonical numeric Meta object IDs (14–20 digits) in these fields. Tagged Google CPC links accept gclid, gad_source, gad_campaignid, gbraid and wbraid. For other channels, use safe source/medium/campaign slugs. Untagged organic visits rely on the incoming referrer.
- Assessment + hero forms post hidden `ph_distinct_id`, `ph_session_id`, `sg_ft`, `ph_current_url`.
- Server `assessment_submitted` copies first-touch UTMs onto the event. DB write to `leads.attribution` is try/catch so a missing column does not break the form.
- Email book + scorecard links go to `serviceghost.ai/book` (not the GHL widget) with `utm_source=serviceghost`, `utm_medium=email`, campaign `confirmation` / `teaser` / `pathA`, without a lead identifier. Older booking links drop `lid` before rendering.

**Staged only — do not apply:** `db/migrations/0004_leads_attribution.sql` (`leads.attribution` jsonb). Numbered 0004 so it does not clash with draft PR #79’s 0003. Do not run `db:migrate` / `db:push` from this PR.

## Env

```
NEXT_PUBLIC_POSTHOG_KEY=phc_…
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Production on the **coolcompany / serviceghost** Vercel project. Preview deploys and localhost do not capture (code-side).

## Production booking and payment outcomes

The authenticated booking poll reads the Service Ghost location `DTafylVf1SnoEKcB82ZB` in GrowthOS. It checks the 15-minute Audit Call and the 30-minute Service Ghost Appointments calendars every 30 minutes, covering appointments scheduled within the past or next 90 days. Its dedicated private integration has read-only access to location, calendar, appointment and contact records.

Group `ghl_appointment_state` by `appointment_key`. Choose the highest `state_version` before filtering by `booked_at` and status. `scheduled_for` identifies the calendar slot. Reschedules, cancellations, removals and a move outside the two calendars update the same appointment. `source_unavailable` identifies a previously observed appointment whose detail now returns 404. `calendar_id` and `calendar_name` identify the sales calendar. Public /book visits, calendar callbacks and submitted forms remain separate events.

The public booking widget can pass a one-time-generated opaque reference in `utm_content` after the visitor allows analytics. The server accepts a match only when HighLevel returns this reference inside the contact’s first calendar attribution, on the same calendar as the appointment, and the stored acquisition falls within 90 days of booking. `matched_contact_acquisition` means original acquisition. An existing contact, direct calendar visit, missing source tag, or declined tracking can appear as `unmatched`. A booking proceeds even if the attribution lookup fails. PostHog receives the source, medium, campaign and an opaque appointment key.

The separate payment poll records Stripe cash movements and refunds in `sg_stripe_cash_movement`. See [the Stripe integration](STRIPE.md) for its reconciliation rules.

### 2. PostHog project settings (project 105971)

Code already skips internal paths and preview hosts. Mirror that in the project so historical events drop out of insights:

1. **Project settings → Person & properties → Internal / test accounts** (wording varies):
   - Filter persons with email matching Jason’s.
   - Filter by pathname starts with `/team`, `/dashboard`, `/login`, `/ops`.
   - Filter by host `localhost`, `127.0.0.1`, `*.vercel.app`.
2. Do not create a booked-call conversion from `/book/confirmed`; use a GHL appointment record or authenticated webhook.
3. A navigation funnel may use `$pageview` on `/book` as booking-page interest only.
4. Funnel to save: `assessment_started` → `assessment_submitted` (use the event; do not require a client duplicate). Filter `source = server` if any old client events remain.

The isolated booking and Stripe migrations are documented with this integration.

### 3. `/team` is noindex, not password-gated

`/team/setter` remains a shareable internal URL (same as the handout index copy). It is `noindex,nofollow`, `Disallow` in robots, and sends `X-Robots-Tag`. PostHog does not load there. Putting it behind `APP_PASSWORD` would also unlock `/dashboard` lead PII for anyone given the password. A separate team password is a later ops choice.
