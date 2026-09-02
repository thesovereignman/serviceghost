# Stripe catalog (Service Ghost)

**Account:** COOLESTCOMPANYEVER.COM LLC (`acct_1TMOvpILIFxrXu7c`) — live mode via Stripe MCP.

## Products (created 2026-08-05)

| Offer | Stripe product | Price | Payment Link |
|-------|----------------|-------|--------------|
| Job Capture Launch — 50% deposit | `prod_V14aqs3SDuako8` | $2,498.50 (`price_1U12RaILIFxrXu7cuiuDeNst`) | https://buy.stripe.com/28E00k6sebmo19Q8Z633W00 |
| Job Leak Assessment (warm) | `prod_V14bjBt9Tnyxjq` | $999 (`price_1U12RtILIFxrXu7cOI7u4HeV`) | https://buy.stripe.com/5kQ9AUg2O624aKq1wE33W01 |

Site wiring: `NEXT_PUBLIC_STRIPE_CHECKOUT_URL` / `NEXT_PUBLIC_STRIPE_ASSESSMENT_URL` / `NEXT_PUBLIC_STRIPE_NAMECRAWL_URL` on Vercel project **`prospectinghub`** (serves serviceghost.ai). Code defaults in `lib/marketing/urls.ts`.

Deposit link redirects to `/book` after pay. Assessment link redirects to `/assessment`.

**Not created yet:** Namecrawl Placement Sprint ($299) — set `NEXT_PUBLIC_STRIPE_NAMECRAWL_URL` after the Payment Link exists. Website Launch ($1,997), Ghost Agent setup ($997), Ghost Agent monthly ($497/mo).

## Launch Call

https://cal.com/coolestcompanyever/service-ghost → embedded on `/book` (`NEXT_PUBLIC_LAUNCH_CALL_URL`).
