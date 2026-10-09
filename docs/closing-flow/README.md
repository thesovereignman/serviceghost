# Closing flow (draft, off by default)

Teaser lock, one CTA phrase, qualify-before-book, a $97 unlock stub, a HighLevel follow-up hook, and a PostHog `closing-call-variant` test.

**Master switch:** `CLOSING_FLOW_ENABLED`. Only the string `true` turns it on. Unset / any other value keeps every page, route, and email byte-identical to the base branch (PR 80).

Do **not** merge, deploy to production, change Vercel / Stripe / HighLevel / PostHog settings, apply migrations, submit forms on Vercel previews, or create the PostHog flag from this PR.

## Env vars (all optional, all default off)

| Variable | Default | What it does |
|---|---|---|
| `CLOSING_FLOW_ENABLED` | unset | Master switch. `"true"` only. |
| `SCORECARD_PAYWALL_ENABLED` | unset | $97 unlock link. Renders only when this **and** `CLOSING_FLOW_ENABLED` are `"true"`. |
| `CLOSING_FOLLOWUP_ENABLED` | unset | Lets the webhook send the full-report email and create a setter task. Still requires the master switch **and** `VERCEL_ENV=production`. |
| `CLOSING_WEBHOOK_SECRET` | unset | Header `x-closing-webhook-secret` (or `Authorization: Bearer`). Constant-time compare. Route is 503 until set. |
| `GHL_SETTER_USER_ID` | unset | HighLevel user assigned `Setter call: {{name}}`. |
| `GHL_QUALIFY_FIELD_KEYS` | see defaults | JSON map of query-param keys for the GHL calendar widget. |
| `NEXT_PUBLIC_STRIPE_REPORT_LINK` | unset | $97 Payment Link. Hidden if unset. Appends `client_reference_id` and `prefilled_email`. |
| `NEXT_PUBLIC_STRIPE_CALL_LINK` | unset | $197 call Payment Link for variant `paid_197`. Hidden / falls back to free booking if unset. |

`SCORECARD_AUTOFLOW_ENABLED` is unchanged and stays off.

Default GHL qualify field keys:

```json
{
  "trade": "trade",
  "monthly_inbound_calls": "monthly_inbound_calls",
  "monthly_lead_spend": "monthly_lead_spend",
  "closing_variant": "closing_variant",
  "scorecard_url": "scorecard_url"
}
```

Booking redirect also sends `first_name`, `email`, `phone`, and inbound `utm_*`. If the calendar widget ignores custom params, the answers are still stored on `leads.qualification` (after migration 0005).

## Migration (do not apply)

`db/migrations/0005_lead_closing.sql` adds `leads.qualification jsonb` and `leads.report_unlocked boolean`. Writes are try/caught so a missing column never breaks a request. Preview (`VERCEL_ENV=preview`) refuses the qualify write.

## PostHog flag (do not create from this PR)

Create later, by hand, only after Jason says yes:

| Setting | Value |
|---|---|
| Key | `closing-call-variant` |
| Type | Multivariate / string |
| Variants | `free_call` (control), `paid_197` |
| Default / fallback | `free_call` |
| Rollout | 0% until Jason says otherwise |
| Evaluation | Client-side `posthog.getFeatureFlag('closing-call-variant')` |
| Missing / blocked / flag off | Code treats it as `free_call` |

### Events (same catalog as PR 80)

Client (closing HTML): `cta_view`, `qualify_submit`, `booking_click`, `unlock_click`.

Server webhook: `call_booked`, `closed_won`.

Every one of those carries `variant`, `lead_id`, `prospect_id`, `placement`.

Existing snippet events (`report_viewed`, `cta_clicked`, `call_booking_widget_completed`) stay.

## Local verify (fixture only)

```
CLOSING_FLOW_ENABLED=true SCORECARD_AUTOFLOW_FIXTURE=true npm run dev
```

Open `/scorecard/e2e00000-0000-4000-a000-000000000003/v3`. Do not POST qualify against a Vercel preview.

## Proceed Access

`6d7c0a3a-4202-4d6a-a193-a5cf84c51027` still serves `content/scorecard-v3/proceed-access.html` byte for byte. The static page is too large to restyle safely in this PR.

## Do not

- Merge this PR
- Deploy to production
- Apply migration 0005 (or 0003 / 0004)
- Set Vercel env, create Stripe Payment Links, or create the PostHog flag
- Submit any form or POST any endpoint on a Vercel preview (shared live DB / SES / HighLevel)
- Invent dollar figures, testimonials, or StoryBrand lines. `[JASON: …]` slots stay until Jason writes them
