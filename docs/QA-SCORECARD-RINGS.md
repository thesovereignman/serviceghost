# QA Guide: Ring Scorecard UI (PR #58)

## What changed
Replaced story-only newspaper scorecard (PR #54) with circular ring scorecard matching Jason's locked craft (2026-09-26).

## Route
`/scorecard/[prospectId]` — private UUID-based owner scorecards (Path A)

## Test URLs needed
To properly QA this PR, you need:
1. A scorecard UUID with **incomplete** rings (score < 100) — to verify open state + CTA
2. A scorecard UUID with **complete** rings (score === 100) — to verify closed state (Signal green, no CTA)
3. Desktop browser (≥ 960px) — to verify wide layout
4. Phone browser (< 390px) — to verify scroll + sticky CTA

## What to verify

### Visual locks (all states)
- ✅ NO ticket stub, perforations, "Admit one", "BOOK A WALKTHROUGH", tear-off markup
- ✅ Circular progress rings: hero (190px phone / 280px desktop) + 2 satellites (88px phone / 128px desktop)
- ✅ Rings start 12 o'clock, fill clockwise, stroke only, butt caps
- ✅ Ring colors: madder (#9A2929) when incomplete, Signal green (#C6F230) when closed
- ✅ Cream paper (#F5F0E3), ink (#1A162E), muted (#5C5668), rule hairlines (#C9C1B0)
- ✅ Fonts: Geist (UI), Instrument Serif (verdict), IBM Plex Mono (eyebrows/timers)
- ✅ Plain labels: "Your score", "Phone & website", "Being found nearby"
- ✅ Grain texture overlay present

### Open state (incomplete rings)
- ✅ Madder ring arcs (not full circles)
- ✅ Phone: sticky CTA at bottom
- ✅ Desktop: CTA in flow at bottom (sunk background)
- ✅ CTA text: "Fix my leaks — book a call"
- ✅ Quiet line: "We walk through your leaks · 15–20 min"
- ✅ CTA links to Launch Call booking (LAUNCH_CALL_URL)

### Closed state (score === 100)
- ✅ Ring arcs turn Signal green (#C6F230)
- ✅ NO CTA button shown (neither sticky nor in-flow)

### Content display
- ✅ Hero ring: displays `overallScore / 100`
- ✅ Phone & website ring: sum of 7 JL dimensions / 70
- ✅ Being found nearby ring: sum of 5 LD dimensions / 30
- ✅ Verdict displays `primaryLeak` or default "Jobs are getting away from this shop."
- ✅ Timer leaks: Website (15s), Phones (5–9), Website+phones+Google (14th)
- ✅ 7 Job Leak rooms displayed with red borders + scores
- ✅ 5 Local Dominance rooms displayed with red borders + scores

### Layout

#### Phone (< 960px)
- ✅ Max width 390px, centered
- ✅ Continuous scroll: mast → Status → Map → (sticky CTA)
- ✅ Rings stack vertically: hero, then 2 satellites side-by-side
- ✅ Verdict below rings
- ✅ Timer leaks: 3 columns
- ✅ Room clusters: single column, nodes stack vertically
- ✅ Sticky CTA: fixed at bottom, paper background, ink border top, sunk shadow

#### Desktop (≥ 960px)
- ✅ Max width 1160px, centered
- ✅ Status section: 2-column grid (verdict left | rings right)
- ✅ Rings: hero large + satellites vertical stack
- ✅ Timer leaks: 3 columns, raised background
- ✅ Room clusters: 2 columns side-by-side
- ✅ Nodes within cluster: 2-column grid
- ✅ CTA: in flow at bottom (NOT sticky), sunk background, centered, max-width 520px

### Scorecard not ready state
- ✅ Shows "Scorecard not ready yet" message
- ✅ Clean empty page (no broken UI)
- ✅ Mast + tag present

## Known placeholders
- **Timer values** (15s, 5–9, 14th) are hardcoded — can be wired to evidence fields later
- **Timer hints** (to paint, pm dead, on Maps) are hardcoded

## Database schema (unchanged)
Uses existing `prospect_scorecards` fields:
- Hero: `overallScore`
- JL rooms: `jlSpeedFirstImpression`, `jlPhoneTapToCall`, `jlBookingFormCapture`, `jlAfterHoursMissed`, `jlOfferCta`, `jlOnSiteTrust`, `jlFollowUpTracking`
- LD rooms: `ldMapsGbp`, `ldLocalPackKeywords`, `ldNapConsistency`, `ldServiceGeoPages`, `ldReviewVolumeVsMarket`
- Verdict: `primaryLeak`

## Build status
✅ `npm run build` succeeds with no TypeScript errors
✅ Route compiles as dynamic: `ƒ /scorecard/[prospectId]`

## Related
- Replaces: PR #54 (story-only newspaper UI)
- Preserves: PR #52 (Path A routes, Launch Call booking)
- Matches: `brand/design_handoff/` Job Capture pack (2026-08-04)
