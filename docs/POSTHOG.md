# PostHog — Service Ghost

**Project:** Service Ghost / Default (`105971`) · token already on Vercel `prospectinghub` as `NEXT_PUBLIC_POSTHOG_KEY`.

SDK is mounted in root layout via `AnalyticsProviders` → pageviews on public production routes only.

## Canon events

| Event | Where | Status |
|-------|-------|--------|
| `$pageview` | `PostHogPageView` | Live — skipped on `/team`, `/dashboard`, `/login`, `/ops`, localhost, `*.vercel.app` |
| `assessment_started` | Assessment + hero form first focus | Live |
| `assessment_submitted` | **Server only**, under the visitor’s `distinct_id` (form field `ph_distinct_id`), then aliased to email | Live |
| `launch_call_booked` | `/book/confirmed` (GHL thank-you URL and/or `msgsndr-booking-complete` postMessage) | Live in code — needs GHL redirect (Jason) |
| `assessment_delivered` | When report email sends | TODO (notify path) |
| `report_opened` | Assessment email link | TODO |
| `checkout_cta_click` | `/checkout` Stripe button | Live |
| `checkout_paid` | Stripe webhook | TODO |
| `vsl_play` / `vsl_cta_reveal` / `vsl_cta_click` | `/vsl` | Live |

Deliberately off (handoff): session replay, heatmaps, scroll-depth ad cookies — client init sets `disable_session_recording` + `enable_heatmaps: false`.

## Env

```
NEXT_PUBLIC_POSTHOG_KEY=phc_…
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Production on Vercel project **prospectinghub**. Preview deploys and localhost do not capture (code-side).

## The one number

Paid engagements per entry path — assessments submitted vs booked calls (`launch_call_booked`). Do not sum funnels.

---

## Jason — do this outside the repo

Code cannot set GHL, Search Console, or PostHog project settings. Do not merge until you have run the GHL step, or booked calls will stay at zero.

### 1. GHL calendar thank-you redirect (required)

Calendar id: `eoNaOAb4piFQtpRhoXsi` (`NEXT_PUBLIC_LAUNCH_CALL_URL`).

1. Sales location → **Calendars** → open the Launch Call calendar.
2. **Calendar settings** → confirmation / additional options.
3. After booking, **redirect to a custom URL** (not only an in-widget message):
   - `https://serviceghost.ai/book/confirmed`
4. Save. Book a test slot (then cancel it).
5. You should land on `/book/confirmed` (full page, not stuck inside the iframe) and see `launch_call_booked` in PostHog live events.

**Why redirect plus postMessage:** the LeadConnector iframe is another origin, so PostHog cannot see the “Book” click. The widget usually posts `['msgsndr-booking-complete', { calendarId }]` to the parent (`/book` listens and sends the visitor to `/book/confirmed`). Many GHL embeds never change the parent URL, so the thank-you redirect is the backup — especially when someone opens the calendar outside the iframe. `/book/confirmed` is `noindex` and fires the event once per tab.

### 2. PostHog project settings (project 105971)

Code already skips internal paths and preview hosts. Mirror that in the project so historical events drop out of insights:

1. **Project settings → Person & properties → Internal / test accounts** (wording varies):
   - Filter persons with email matching Jason’s.
   - Filter by pathname starts with `/team`, `/dashboard`, `/login`, `/ops`.
   - Filter by host `localhost`, `127.0.0.1`, `*.vercel.app`.
2. **Data management → Actions:** create action `launch_call_booked` (exact event name) and mark it as a conversion.
3. Funnel to save: `$pageview` on `/book` → `launch_call_booked`.
4. Funnel to save: `assessment_started` → `assessment_submitted` (use the event; do not require a client duplicate). Filter `source = server` if any old client events remain.

Do **not** change PostHog API keys, reverse proxy, or session recording from this PR.

### 3. `/team` is noindex, not password-gated

`/team/setter` remains a shareable internal URL (same as the handout index copy). It is `noindex,nofollow`, `Disallow` in robots, and sends `X-Robots-Tag`. PostHog does not load there. Putting it behind `APP_PASSWORD` would also unlock `/dashboard` lead PII for anyone given the password. A separate team password is a later ops choice.
