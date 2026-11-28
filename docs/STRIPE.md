# Stripe catalog (Service Ghost)

**Account:** COOLESTCOMPANYEVER.COM LLC (`acct_1TMOvpILIFxrXu7c`) — live mode via Stripe MCP.

## Campaign revenue in PostHog

The production reconciliation job reads the LLC’s Stripe balance ledger and checks every checkout or invoice line against Service Ghost’s product allowlist. Payments on mixed-brand invoices are omitted. The event `sg_stripe_cash_movement` records each posted payment, refund and dispute movement once in its settlement currency, before processing fees. A source record without an acquisition match appears as unattributed.

For Ghost System campaigns, send visitors to `https://serviceghost.ai/checkout` with the campaign tags. With optional tracking consent, the checkout button passes Stripe an opaque reference to the original measured source. A direct Stripe link shared elsewhere can collect payment without that reference. For an invoiced sale with a known website lead, staff can set `serviceghost_lead_id` in Stripe invoice metadata before collection. The reconciliation checks that exact lead for measured acquisition within 90 days. Email addresses, customer names, raw Stripe IDs and invoice descriptions are excluded from PostHog.

For a sale from a booked call, set `serviceghost_appointment_id` in Stripe invoice metadata before collection. Use the appointment ID from the Service Ghost calendar inside GrowthOS. For a verified booking made in the preceding 90 days, PostHog receives a shared opaque appointment key. The payment can inherit the booking’s measured campaign. If the appointment or its attribution is still syncing, the job retries for up to 48 hours while processing other receipts. It then records whatever can be verified. Refunds and disputes reuse the original payment attribution.

The scorecard checkout can match its server-issued report ID to its originating lead when the checkout records consent. Subscription renewals can retain the original Service Ghost checkout reference. The verified Stripe account ID and product allowlist live in `lib/analytics/stripe-revenue.ts`. Review new products there before treating their collections as Service Ghost revenue. After a project-token rotation, refresh the verified SHA-256 for PostHog project 105971 in `lib/analytics/campaign-sink.ts`.

## Products (created 2026-08-05)

| Offer | Stripe product | Price | Payment Link |
|-------|----------------|-------|--------------|
| Job Capture Launch — 50% deposit | `prod_V14aqs3SDuako8` | $2,498.50 (`price_1U12RaILIFxrXu7cuiuDeNst`) | https://buy.stripe.com/28E00k6sebmo19Q8Z633W00 |
| Job Leak Assessment (warm) | `prod_V14bjBt9Tnyxjq` | $999 (`price_1U12RtILIFxrXu7cOI7u4HeV`) | https://buy.stripe.com/5kQ9AUg2O624aKq1wE33W01 |

Site wiring: `NEXT_PUBLIC_STRIPE_CHECKOUT_URL` / `NEXT_PUBLIC_STRIPE_ASSESSMENT_URL` on Vercel project **`prospectinghub`** (serves serviceghost.ai). Code defaults in `lib/marketing/urls.ts`.

Deposit link redirects to `/book` after pay. Assessment link redirects to `/assessment`.

**Not created yet:** Website Launch ($1,997), Ghost Agent setup ($997), Ghost Agent monthly ($497/mo).

## Launch Call

https://cal.com/coolestcompanyever/service-ghost → embedded on `/book` (`NEXT_PUBLIC_LAUNCH_CALL_URL`).
