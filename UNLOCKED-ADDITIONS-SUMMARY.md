# Unlocked Page Additions - Summary

## ✅ Completed

Added booking CTAs to the unlocked (paid) Scorecard v3 page to help buyers schedule their service call with Jason.

### Changes Made

**1. Slim Thank-You Banner (Top)**
- Green gradient background (`#1F6A96` → `#2980b9`)
- Copy: "✓ Report unlocked! Your $97 will be credited toward Ghost System within 30 days. Book a call with Jason to get started."
- Inline booking link with tracking
- Positioned right after header

**2. Full Booking CTA Block (Bottom)**
- Jason's headshot in circle (falls back to "JU")
- Headline: "Ready to fix these? Book a call with Jason to get started."
- Body: "15 minutes to walk through your scorecard and map out the fix plan. No pitch deck, no obligation. Your $97 will be credited toward the Ghost System ($4,997) within 30 days of purchase."
- Primary button: "Fix My Leaks" → https://serviceghost.ai/book
- Positioned before footer

**3. Updated Unlock Email**
- Added prominent booking CTA section with gray background
- Same copy and button as unlocked page
- Includes $97 credit reminder
- Both HTML and plain-text versions updated

**4. PostHog Tracking**
- New event: `unlocked_book_clicked`
- Properties: `{ scorecard_id, location }` where location is 'banner' or 'bottom_cta'
- Tracks which CTA the buyer clicked

**5. New Screenshots**
- `desktop-1440-unlocked-fold.png` — Desktop showing thank-you banner at top
- `desktop-1440-unlocked-bottom.png` — Desktop showing booking CTA at bottom
- `mobile-390-unlocked-fold.png` — Mobile showing banner
- `mobile-390-unlocked-bottom.png` — Mobile showing bottom CTA
- Total: 4 new screenshots (9 total now)

### Files Changed

- `app/(marketing)/scorecard/[prospectId]/v3/route.ts` — Added banner and bottom CTA injection
- `app/api/scorecard/webhook/route.ts` — Updated email HTML and text with booking section
- `docs/SCORECARD-V3-PAYWALL.md` — Updated with new event and screenshots
- `scripts/screenshot-unlocked.ts` — New script for unlocked page screenshots
- `screenshots/paywall/` — 4 new PNG files

### Copy Guidelines (Applied)

✅ Never mention "HighLevel" or "GoHighLevel"  
✅ Always link to `https://serviceghost.ai/book` (never `leadconnectorhq.com`)  
✅ Button text: "Fix My Leaks"  
✅ Mention $97 credit toward Ghost System within 30 days  
✅ 15 minute call, no pitch deck, no obligation  

### PostHog Event

**Event Name**: `unlocked_book_clicked`

**Properties**:
```json
{
  "scorecard_id": "uuid",
  "location": "banner" | "bottom_cta"
}
```

**Triggers**:
- User clicks booking link in thank-you banner (top)
- User clicks "Fix My Leaks" button in booking CTA block (bottom)

### Testing

Local with fixture:
```bash
SCORECARD_AUTOFLOW_FIXTURE=true npm run dev
# Visit unlocked page:
http://localhost:3000/scorecard/AUTOFLOW_FIXTURE_ID/v3?unlocked=true
```

Preview:
```
<preview-url>/scorecard/AUTOFLOW_FIXTURE_ID/v3?unlocked=true
```

### PR Updated

**PR #94**: https://github.com/thesovereignman/serviceghost/pull/94  
**Commit**: `c568378` - "feat: add booking CTAs to unlocked scorecard page"  
**Status**: Updated with new changes

---

**All requirements met. Ready for Jason's approval from preview link.**
