# Story-Only Scorecard Implementation — Complete

## Summary
Successfully implemented Path A story-only re-skin of `/scorecard/[prospectId]` matching locked newspaper design. All scoring UI removed from prospect surface; kept internally for operators.

## Deliverables

### ✅ Database Schema
- **File**: `db/schema.ts`
- **Added**: 13 new prospect-facing fields
  - `fixOnCall` — "What we fix on the call"
  - `storyLeak1Title/Observation/JobCost/Door` (Leak 1)
  - `storyLeak2Title/Observation/JobCost/Door` (Leak 2)
  - `storyLeak3Title/Observation/JobCost/Door` (Leak 3)

### ✅ Database Migration
- **File**: `db/migrations/0001_story_only_leaks.sql`
- **Action**: ALTER TABLE adds 13 text columns
- **Run after merge**: `npm run db:migrate`

### ✅ Seed Script
- **File**: `db/seed-story-leaks.ts`
- **Populates**: 3 live prospects with story-only copy
  - American Pipelining Solutions (50ff724e...)
  - Mission Plumbing LLC (2c54f035...)
  - YourOwnBPO (3dd7530b...)
- **Run after migration**: `npx tsx db/seed-story-leaks.ts`

### ✅ Page Re-skin
- **File**: `app/(marketing)/scorecard/[prospectId]/page.tsx`
- **Complete rewrite** matching aps-story-mobile.html design

#### Removed (prospect page):
- ❌ Overall `/100` score
- ❌ Job Leak `/70` and Local `/30` bars
- ❌ Dimension IDs (`01`–`12`)
- ❌ Per-leak `/10` or `/6` scores
- ❌ Rings / multi-score verdict UI
- ❌ SKU price on newspaper
- ❌ Auto-pick worst 3 dims logic

#### Kept (prospect page):
- ✅ Company name, niche, city, site
- ✅ `primaryLeak` as H1
- ✅ Exactly 3 story leaks: title · observation · jobCost · Site/Ghost/Both chip
- ✅ "What we fix on the call" section
- ✅ Book a walkthrough CTA + sticky
- ✅ Private / not indexed footer

#### Preserved (internal/DB):
- ✅ All 12 `jl*` / `ld*` scores + evidence
- ✅ `overallScore`, `recommendedSku`, `skuPrice`
- ✅ `qualificationTier` (for dashboard)

### ✅ Visual Design
- Cream paper (`#F5F0E3`), ink (`#1A162E`), madder (`#9A2929`)
- Instrument Serif headlines, Geist body, IBM Plex Mono labels
- Newspaper structure: Mast → Status → Headline → 3 Leaks → Fix on call → Perforated ticket → Sticky Book
- Radius 0 everywhere
- Grain texture overlay
- Phone-first continuous scroll (390px base, responsive)

## Pull Request
- **Branch**: `cursor/scorecard-story-only-d366`
- **PR**: #54 — https://github.com/thesovereignman/serviceghost/pull/54
- **Status**: Draft (ready for review)

## Next Steps (after merge)

1. **Deploy to staging/production**
2. **Run migration**:
   ```bash
   npm run db:migrate
   ```
3. **Seed story copy**:
   ```bash
   npx tsx db/seed-story-leaks.ts
   ```
4. **Verify live URLs** (should show story-only, no scores):
   - https://serviceghost.ai/scorecard/50ff724e-7be5-4f4a-91ce-9a272bc75b10
   - https://serviceghost.ai/scorecard/2c54f035-5eb5-4a9d-9a4b-1945175e1bfc
   - https://serviceghost.ai/scorecard/3dd7530b-e3b2-413f-9fd5-9505a1a8baf0

## Contract Compliance

### ✅ Product Lock (from LOCKED-CONTRACT.md)
- [x] Prospect page shows NO scores (overall, Job Leak, Local, per-leak)
- [x] Prospect page shows NO dimension IDs
- [x] Prospect page shows NO rings / verdict UI
- [x] Prospect page shows NO SKU price
- [x] Exactly 3 leaks (not auto-picked worst 3)
- [x] primaryLeak as H1
- [x] "What we fix on the call" section
- [x] Book CTA + sticky
- [x] Private / not indexed footer
- [x] Internal scores/evidence preserved (dashboard)

### ✅ Visual Match (from aps-story-mobile.html)
- [x] Cream paper tokens
- [x] Instrument Serif + Geist + IBM Plex Mono
- [x] Newspaper layout structure
- [x] Radius 0
- [x] Grain texture
- [x] Madder accent (leaks, CTA)
- [x] Perforated ticket
- [x] Sticky under thumb

### ✅ Copy Source (from STORY-ONLY-COPY.md)
- [x] APS story copy
- [x] Mission Plumbing story copy
- [x] YourOwnBPO story copy

## Out of Scope (as specified)
- ⏸️ Path A Email (unchanged, hold-send)
- ⏸️ Dashboard rubric redesign
- ⏸️ SES/SNS email delivery

## Files Changed
```
Modified:
  app/(marketing)/scorecard/[prospectId]/page.tsx  (complete rewrite)
  db/schema.ts                                      (13 new fields)

Created:
  db/migrations/0001_story_only_leaks.sql          (ALTER TABLE)
  db/seed-story-leaks.ts                           (seed script)
```

## Testing Notes
- **Manual testing requires**:
  1. DATABASE_URL set in environment
  2. Migration run: `npm run db:migrate`
  3. Seed run: `npx tsx db/seed-story-leaks.ts`
  4. Dev server: `npm run dev`
  5. Visit: http://localhost:3000/scorecard/50ff724e-7be5-4f4a-91ce-9a272bc75b10

- **Expected result**:
  - Cream newspaper design
  - No score numbers (except dollars in jobCost prose)
  - 3 leaks with title, observation, jobCost
  - Book CTA visible
  - Sticky appears on scroll

## Known Dependencies
- Supabase database must be accessible
- `DATABASE_URL` or `DATABASE_URL_POOLED` env var required
- Node 24.x (per package.json engines)

---

**Status**: ✅ Implementation complete, PR created, ready for review/merge/deploy
**Contract**: Exact yes — all locks from LOCKED-CONTRACT.md met
**Branch**: cursor/scorecard-story-only-d366
**PR**: #54
