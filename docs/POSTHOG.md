# PostHog — Service Ghost

**Project:** Service Ghost / Default (`105971`) · token already on Vercel `prospectinghub` as `NEXT_PUBLIC_POSTHOG_KEY`.

SDK is mounted in root layout via `AnalyticsProviders` → pageviews on all routes.

## Canon events (brand handoff · nine)

| Event | Where | Status |
|-------|-------|--------|
| `$pageview` | `PostHogPageView` | Live |
| `assessment_started` | Assessment + hero form first focus | Live |
| `assessment_submitted` | Client + server on lead insert | Live |
| `assessment_delivered` | When report email sends | TODO (notify path) |
| `report_opened` | Assessment email link | TODO |
| `checkout_cta_click` | `/checkout` Stripe button | Live |
| `checkout_paid` | Stripe webhook | TODO |
| `vsl_play` / `vsl_cta_reveal` / `vsl_cta_click` | `/vsl` | Live |
| `precall_vsl_play` | `/before-the-call` | Live when film URL is set |

Deliberately off (handoff): session replay, heatmaps, scroll-depth ad cookies — client init sets `disable_session_recording` + `enable_heatmaps: false`.

## Env

```
NEXT_PUBLIC_POSTHOG_KEY=phc_…
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Production + Preview on Vercel project **prospectinghub**.

## The one number

Paid engagements per entry path — assessments submitted vs VSL CTA clicks. Do not sum funnels.
