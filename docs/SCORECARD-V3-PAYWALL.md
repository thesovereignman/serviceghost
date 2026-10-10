# Scorecard V3 Paywall

The Scorecard V3 teaser paywall shows the score and the first 3 leaks for free, then gates the full report behind a $97 payment.

## Features

1. **Full v3 design teaser** - Score and leaks 1-3 are fully readable
2. **Blur & fade** - Content after leak 3 is blurred with a gradient fade
3. **Rising paywall card** - Appears when leak 3 scrolls past, with:
   - Jason's headshot (falls back to initials if missing)
   - StoryBrand copy
   - Primary CTA: "Unlock the full report: $97" (Stripe Checkout)
   - Secondary CTA: "Fix My Leaks: 15 minutes, no obligation" → serviceghost.ai/book
   - Credit note: "Credited toward Ghost System within 30 days"
4. **Mobile sticky bar** - Same CTAs on mobile (390px)
5. **PostHog tracking** - Events: `teaser_viewed`, `leaks_scrolled_past`, `paywall_card_shown`, `unlock_clicked`, `call_clicked`, `unlock_paid`
6. **Stripe Checkout** - $97 payment with scorecard_id in metadata
7. **Webhook handler** - Marks report as unlocked, sends receipt email via SES
8. **Unlock email** - Transactional email with report link

## Environment Variables

Required for the paywall to work:

```bash
STRIPE_SECRET_KEY=sk_test_... # or sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_SCORECARD_UNLOCK_PRICE_ID=price_...
```

## Database Migration

Run the migration to add the `unlocked_at` field:

```bash
npm run db:migrate
```

The migration file is `db/migrations/0005_scorecard_v3_paywall.sql`.

## Stripe Setup

1. **Create a Product** in Stripe Dashboard:
   - Name: "Job Leak Scorecard Unlock"
   - Price: $97 USD one-time payment
   - Copy the Price ID (starts with `price_`)

2. **Set Environment Variable**:
   ```bash
   STRIPE_SCORECARD_UNLOCK_PRICE_ID=price_...
   ```

3. **Create Webhook**:
   - URL: `https://serviceghost.ai/api/scorecard/webhook`
   - Events: `checkout.session.completed`
   - Copy the signing secret (starts with `whsec_`)

4. **Set Webhook Secret**:
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

## Testing Locally

1. Start the dev server with fixture enabled:
   ```bash
   SCORECARD_AUTOFLOW_FIXTURE=true npm run dev
   ```

2. Visit: http://localhost:3000/scorecard/AUTOFLOW_FIXTURE_ID/v3

3. Test Stripe webhooks with the Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/scorecard/webhook
   stripe trigger checkout.session.completed
   ```

## Routes

- `/api/scorecard/unlock?id=<scorecardId>` - Redirects to Stripe Checkout
- `/api/scorecard/webhook` - Handles `checkout.session.completed` webhook
- `/scorecard/<id>/v3?unlocked=true` - Shows success message after unlock

## PostHog Events

Track the paywall funnel:

1. `teaser_viewed` - Teaser page loaded
2. `leaks_scrolled_past` - User scrolled past leak 3
3. `paywall_card_shown` - Paywall card appeared
4. `unlock_clicked` - User clicked "$97 unlock" button
5. `call_clicked` - User clicked "Fix My Leaks" call link (teaser)
6. `unlock_paid` - Payment succeeded, report unlocked
7. `unlocked_book_clicked` - User clicked booking CTA on unlocked page (includes `location`: 'banner' or 'bottom_cta')

## Security

- Content after leak 3 is NOT in the DOM/HTML in readable form (skeleton/placeholder only)
- View source cannot bypass the paywall
- Unlocked state is checked server-side from the database
- Stripe webhook signature is verified before processing

## Screenshots

Screenshots saved in `screenshots/paywall/`:

**Teaser (locked):**
- `desktop-1440-fold.png` - Desktop at the fold
- `desktop-1440-paywall.png` - Desktop with paywall card visible
- `mobile-390-fold.png` - Mobile at the fold
- `mobile-390-paywall.png` - Mobile with paywall card visible

**Unlocked (paid):**
- `desktop-1440-unlocked.png` - Full unlocked report (legacy)
- `desktop-1440-unlocked-fold.png` - Desktop unlocked at fold (showing thank-you banner)
- `desktop-1440-unlocked-bottom.png` - Desktop unlocked at bottom (showing booking CTA)
- `mobile-390-unlocked-fold.png` - Mobile unlocked at fold
- `mobile-390-unlocked-bottom.png` - Mobile unlocked at bottom

## Copy Guidelines

- Never mention "HighLevel" or "GoHighLevel" in public copy
- Always use "Fix My Leaks" for the call CTA (not "audit" on cold)
- Link to `https://serviceghost.ai/book` (never `api.leadconnectorhq.com`)
- Primary offer: "$97" unlocks the report
- Credit: "Credited toward Ghost System within 30 days"
