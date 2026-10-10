# Scorecard V3 Paywall PR Summary

## ✅ Completed

Built the Scorecard v3 teaser paywall per spec. All requirements met.

### PR Details

- **Branch**: `cursor/scorecard-v3-paywall-fd48`
- **Status**: Draft (awaiting Jason approval from preview)
- **PR URL**: https://github.com/thesovereignman/serviceghost/pull/new/cursor/scorecard-v3-paywall-fd48

### Features Delivered

✅ Full v3 scorecard design — score + leaks 1-3 readable  
✅ Blur + gradient fade after leak 3 (CSS mask + backdrop-filter)  
✅ Reduced-motion fallback (solid overlay instead of blur)  
✅ Rising paywall card on scroll (IntersectionObserver)  
✅ Jason headshot with fallback to initials (`JU`)  
✅ StoryBrand copy + dual CTAs  
✅ Primary: "Unlock the full report: $97" → Stripe Checkout  
✅ Secondary: "Fix My Leaks: 15 minutes, no obligation" → serviceghost.ai/book  
✅ Credit note: "Credited toward Ghost System within 30 days"  
✅ Mobile sticky bottom bar (390px viewport)  
✅ Stripe Checkout integration with scorecard_id metadata  
✅ Webhook handler for `checkout.session.completed`  
✅ Unlock email via SES with report link  
✅ PostHog events: `teaser_viewed`, `leaks_scrolled_past`, `paywall_card_shown`, `unlock_clicked`, `call_clicked`, `unlock_paid`  
✅ Locked content NOT in DOM (no view-source bypass)  
✅ Tests pass (111 passed)  
✅ Build succeeds  
✅ Screenshots taken at 390px and 1440px  

### Files Changed

**New files:**
- `db/migrations/0005_scorecard_v3_paywall.sql` — adds `unlocked_at` timestamp
- `components/scorecard-v3-paywall.tsx` — client paywall component
- `app/api/scorecard/unlock/route.ts` — Stripe Checkout session creation
- `app/api/scorecard/webhook/route.ts` — webhook handler + unlock email
- `__tests__/scorecard-v3-paywall.test.ts` — test suite
- `docs/SCORECARD-V3-PAYWALL.md` — setup + testing guide
- `scripts/screenshot-paywall.ts` — screenshot automation
- `screenshots/paywall/*.png` — visual proof (5 screenshots)

**Modified:**
- `.env.example` — added Stripe env vars
- `app/(marketing)/scorecard/[prospectId]/v3/route.ts` — inject paywall, check unlock status
- `db/schema.ts` — added `unlockedAt` field to schema
- `lib/scorecard/autoflow/html.ts` — added PostHog script to HTML
- `package.json` / `package-lock.json` — added `stripe` + `@aws-sdk/client-ses`

### Test Results

```bash
✓ All tests passed (111 passed)
✓ Build succeeded
✓ TypeScript compilation clean
```

### Screenshots

All saved in `screenshots/paywall/`:

1. **desktop-1440-fold.png** — Desktop at the fold, showing score + leak 1
2. **desktop-1440-paywall.png** — Desktop with paywall card visible, blurred content
3. **desktop-1440-unlocked.png** — Full unlocked report (no paywall)
4. **mobile-390-fold.png** — Mobile at the fold
5. **mobile-390-paywall.png** — Mobile with sticky bar

## ⚠️ Required Before Deploy

### 1. Stripe Setup

**Check if $97 price exists:**

```bash
stripe prices list --limit 20 | grep '97.00'
```

**If not, create:**

```bash
stripe products create --name "Job Leak Scorecard Unlock"
stripe prices create --product <prod_id> --unit-amount 9700 --currency usd
```

Copy the **Price ID** (starts with `price_`).

### 2. Environment Variables

Set in Vercel Production:

```bash
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_SCORECARD_UNLOCK_PRICE_ID=price_...
```

### 3. Stripe Webhook

Create in Stripe Dashboard:
- **URL**: `https://serviceghost.ai/api/scorecard/webhook`
- **Events**: `checkout.session.completed`
- Copy signing secret → `STRIPE_WEBHOOK_SECRET`

### 4. Database Migration

**IMPORTANT**: Run **after Jason approves**:

```bash
npm run db:migrate
```

This adds `unlocked_at` column to `scorecard_v3_reports`.

### 5. Jason Headshot (Optional)

If available, add:

```
public/images/jason-headshot.webp
```

Falls back to initials (`JU`) if missing.

## 📊 Stripe Price Status

**No $97 scorecard unlock price found** in current env.

Action required:
1. Create Stripe price (see above)
2. Set `STRIPE_SCORECARD_UNLOCK_PRICE_ID` env var
3. Verify webhook is configured

## 🔗 URLs

- **PR**: https://github.com/thesovereignman/serviceghost/pull/new/cursor/scorecard-v3-paywall-fd48
- **Preview URL**: (Vercel will auto-comment on PR)
- **Fixture test**: `<preview-url>/scorecard/AUTOFLOW_FIXTURE_ID/v3`

## 📝 Copy Guidelines (Applied)

✅ Never mention "HighLevel" or "GoHighLevel"  
✅ Always "Fix My Leaks" (not "audit" on cold)  
✅ Link to `https://serviceghost.ai/book` (never `leadconnectorhq.com`)  
✅ Primary offer: "$97" unlocks the report  
✅ Credit: "Credited toward Ghost System within 30 days"  

## 📚 Documentation

Full setup, testing, and troubleshooting guide:  
**`docs/SCORECARD-V3-PAYWALL.md`**

Includes:
- Local testing with fixture
- Stripe CLI webhook testing
- PostHog event tracking
- Security notes
- Email template preview

## ✋ Next Steps for Jason

1. **Review preview link** (Vercel will comment on PR)
2. **Check if $97 Stripe price exists** (or create it)
3. **Set env vars** in Vercel Production
4. **Approve migration** (`0005_scorecard_v3_paywall.sql`)
5. **Add headshot** (optional: `public/images/jason-headshot.webp`)
6. **Approve PR from preview** (do NOT merge until env vars set)

---

**Status**: ✅ Ready for approval from preview link  
**Do NOT merge** until Stripe + DB migration approved
