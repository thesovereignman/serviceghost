# Funnel tracking

Source of truth for events: `lib/analytics/funnel.ts`.
Attribution fields: `lib/analytics/attribution.ts`.
Destination: PostHog (`NEXT_PUBLIC_POSTHOG_KEY`).

## Matrix

| Event | Trigger | Properties | Destination | Verified |
|---|---|---|---|---|
| `scorecard_viewed` | `/assessment` mount (`ScorecardViewed`) | `scorecard_variant`, landing path | PostHog (client) | Code wired; needs PostHog project check |
| `scorecard_started` | First focus on Scorecard form | `surface`, trade/geo/problem if known | PostHog (client) | Code wired |
| `scorecard_submitted` | Successful Scorecard submit | website, attribution, `offer=job-leak-scorecard` | PostHog client + server | Code wired |
| `scorecard_cta_clicked` | Secondary CTA click | `cta_location`, landing_page | PostHog (client) | Code wired |
| `launch_call_cta_clicked` | Primary CTA click | `cta_location`, trade/geo/problem, offer, price | PostHog (client) | Code wired |
| `launch_call_booked` | Cal.com booking confirmed | — | **Pending** Cal.com webhook → PostHog | Not implemented. Click is not a booking. |
| `deposit_cta_clicked` | `/checkout` Stripe button | offer, `amount_cents=249850` | PostHog (client) | Code wired |
| `deposit_started` | Navigate to Stripe Payment Link | `provider=stripe-payment-link` | PostHog (client) | Code wired |
| `deposit_paid` | Stripe payment succeeded | — | **Pending** Stripe webhook | Payment Link success URL is `/book` — not a reliable paid signal |
| `install_completed` | Install marked live | — | **Pending** GHL / ops | Do not simulate |
| `ghost_agent_retained` | Month 2+ Ghost Agent paid | — | **Pending** Stripe/GHL | Do not simulate |

## Booking

Production calendar: **Cal.com** `https://cal.com/coolestcompanyever/service-ghost` (override `NEXT_PUBLIC_LAUNCH_CALL_URL`).
Embedded on `/book`. UTMs and `trade` / `geo` / `problem` are appended to the embed URL when present in session storage.

`launch_call_booked` requires a Cal.com webhook (or embed `bookingSuccessful` listener). Do not infer booking from a CTA click.

## Deposit

Production: Stripe Payment Link `https://buy.stripe.com/28E00k6sebmo19Q8Z633W00` — **$2,498.50** Job Capture deposit (`docs/STRIPE.md`).
Visitor id is appended as `client_reference_id` when available. Success URL currently `/book`.

`deposit_paid` needs a Stripe webhook into PostHog/GHL. Do not treat checkout click as paid.

## Attribution persistence

`AttributionCapture` writes first/latest UTMs, landing page, referrer, visitor_id, session_id to `localStorage`.
Scorecard hidden fields submit the same keys. Trade/problem pages set `trade` / `problem` via `FunnelContext`.
