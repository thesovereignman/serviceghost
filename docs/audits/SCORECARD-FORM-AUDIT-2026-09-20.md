# Job Leak Scorecard Form Audit — 2026-09-20

## Executive Summary

**Problem:** Assessment form submissions at https://serviceghost.ai/assessment are NOT triggering:
1. Email notifications to Jason
2. Scorecard delivery to customers  
3. GHL workflow to book Launch Calls

**Root Cause:** Scorecard automation pipeline was built (commit e93fd32, 2026-09-10) but later removed. Current code saves leads to database without any follow-up workflow.

**Impact:** Zero customer engagement after form submit. No scorecard, no booking CTA, no pipeline movement.

---

## Current State (What Works)

### ✅ Form Submission & Database
- **Location:** `components/marketing/assessment-form.tsx`
- **Action:** `app/(marketing)/assessment/actions.ts` → `submitAssessment()`
- **Flow:**
  1. User submits 3 fields: Website, Name, Email
  2. Form validates via Zod schema
  3. Saves to `leads` table with `source: 'assessment'`
  4. PostHog tracks `assessment_submitted` event
  5. Shows success message: "The ghost is reading {website} now"

**Status:** ✅ Working. Leads persist to database.

### ⚠️ Jason Notification (Conditional)
- **Code:** `lib/leads/notify.ts` → `notifyNewLead()`
- **Trigger:** Called after lead insert
- **Condition:** Only fires if `RESEND_API_KEY` is set
- **Behavior:**
  - Sends HTML email to `LEAD_NOTIFY_EMAIL` (default: jason@coolestcompanyever.com)
  - Subject: "New assessment lead: {name}"
  - Reply-to: customer email
  - Body: Table with lead details + dashboard link

**Status:** ⚠️ Works IF configured, but may not be set in production Vercel env.

---

## Broken State (What Doesn't Work)

### ❌ Customer Scorecard Email
**Expected:** Customer receives Job Leak Scorecard within 24 hours.

**Reality:** No email sent. Zero automation.

**Evidence:**
- Form success message promises: "The report lands at {email} within a day"
- Marketing copy: "Free Job Leak Scorecard"
- GHL pipeline stage: "Lead → **Scorecard sent** → Launch Call booked"

**Why Broken:**
Scorecard delivery pipeline was **built** (commit e93fd32) then **removed**:

```bash
# Pipeline existed in commit e93fd32 (2026-09-10):
lib/scorecard/
  - run.ts              # Main orchestrator
  - send-teaser.ts      # Email sender
  - collect-html.ts     # HTML scraper
  - collect-dataforseo.ts # GBP/keyword data
  - generate.ts         # AI scorecard generation
  - quality-gate.ts     # Hold rules before auto-send
app/api/scorecard/run/route.ts  # Trigger endpoint
```

All files removed after commit e93fd32. Current main branch (a760009) has NO scorecard automation.

### ❌ GHL Workflow Integration
**Expected:** Assessment leads sync to GHL sales location, trigger workflows.

**Reality:** GHL sync ONLY works for scraper prospects, NOT form leads.

**Evidence:**
- `lib/ghl/sync-prospect.ts` — syncs qualified **prospects** (from scraper jobs) to GHL
- `syncQualifiedProspectToGhl()` requires `Prospect` type, not `Lead`
- Called in `app/api/apify-webhook/route.ts` after scraper qualify
- **Never called** for assessment form submissions

**Gap:** Two separate data models:
- `leads` table — inbound marketing (assessment, contact)
- `prospects` table — scraper jobs → qualification → scorecards

Assessment leads have no path to GHL workflows.

### ❌ Launch Call Booking CTA
**Expected:** Scorecard email drives customer to book Launch Call.

**Reality:** No email = no CTA = no bookings from assessment funnel.

---

## Missing Infrastructure

### 1. Scorecard Generation Pipeline
**Was built, now deleted.** Required pieces:

| Component | Purpose | Removed Commit |
|-----------|---------|----------------|
| `lib/scorecard/run.ts` | Orchestrate collect → generate → send | After e93fd32 |
| `lib/scorecard/generate.ts` | AI scorecard generation (Anthropic) | After e93fd32 |
| `lib/scorecard/collect-html.ts` | HTML evidence scraper | After e93fd32 |
| `lib/scorecard/send-teaser.ts` | Resend email sender | After e93fd32 |
| `lib/scorecard/quality-gate.ts` | Hold/auto-send rules | After e93fd32 |
| `app/api/scorecard/run/route.ts` | Trigger endpoint (cron/manual) | After e93fd32 |

**Env vars** (were in `.env.example`):
```bash
SCORECARD_AUTO_SEND=false      # Gate before first production run
DATAFORSEO_LOGIN=              # GBP/keyword data (optional)
DATAFORSEO_PASSWORD=
```

### 2. Database Schema
**Missing table:** `scorecard_runs`

Was added in migration `db/migrations/manual_scorecard_runs.sql` (commit e93fd32), likely removed with pipeline.

**Purpose:** Track scorecard generation lifecycle:
- `leadId` → FK to `leads`
- `status` → 'queued' | 'collecting' | 'drafted' | 'held' | 'sent' | 'failed'
- `evidence` → collected HTML/PSI/DataForSEO
- `scores` → Job Leak dimensions
- `teaserHtml` → rendered email
- `qualityFlags` → hold reasons

### 3. GHL Lead → Prospect Bridge
**Missing:** Automation to convert assessment `leads` to `prospects` + scorecard.

**Current flow:**
```
Assessment form → leads table → [DEAD END]
```

**Expected flow:**
```
Assessment form → leads table → enqueue scorecard → generate → quality gate
                                                               ↓
                                                         [auto-send | hold]
                                                               ↓
                                                    email customer → GHL workflow
```

### 4. Resend Configuration
**Risk:** `RESEND_API_KEY` may not be set in Vercel Production.

**Check:**
```bash
# Vercel dashboard → serviceghost project → Settings → Environment Variables
RESEND_API_KEY=     # Must be set
LEAD_NOTIFY_EMAIL=  # Default: jason@coolestcompanyever.com
RESEND_FROM=        # Default: Service Ghost <onboarding@resend.dev>
```

If unset, `lib/leads/notify.ts` logs:
```
[leads] RESEND_API_KEY unset — skipping email notification for lead {id} (assessment)
```

---

## Recommended Fix List

### P0 — Critical (Block Revenue)

#### P0-1: Restore Jason Notification
**What:** Ensure RESEND_API_KEY is set in Vercel Production.

**Why:** Jason gets ZERO alerts when customers submit assessment form.

**How:**
1. Generate Resend API key: https://resend.com/api-keys
2. Vercel dashboard → serviceghost → Settings → Environment Variables
3. Add `RESEND_API_KEY` to Production scope
4. Verify: Submit test form → check jason@coolestcompanyever.com

**Effort:** 5 minutes.

#### P0-2: Manual Scorecard Workflow (Human Process)
**What:** Jason manually reviews assessment leads in dashboard, sends scorecard.

**Why:** Immediate fix while automation rebuilds. Promises were made to customers.

**How:**
1. Dashboard: `/dashboard/leads` → filter `source = 'assessment'`
2. Manual review: Open website, run rubric (`docs/SCORECARD-RUBRIC.md`)
3. Send email: Use saved template with 3–5 leaks + Launch Call CTA
4. Mark lead as "Scorecard sent" (needs status field added)

**Blocker:** Dashboard doesn't show assessment leads prominently. Add filter/badge.

**Effort:** 1 hour to ship dashboard filter + status field.

#### P0-3: Temp Assessment Confirmation Email
**What:** Send immediate "Scorecard queued" email with Launch Call link.

**Why:** Customer expects response "within a day" — set expectation + capture intent early.

**How:**
- Add to `app/(marketing)/assessment/actions.ts` after lead insert
- Send via Resend (reuse `notifyNewLead` pattern)
- Template:
  ```
  Subject: Your Job Leak Scorecard is queued — {domain}
  
  Hi {name},
  
  We're reviewing {domain} now. Your scorecard lands within 24 hours.
  
  Want to book a Launch Call while we finish the scan?
  → {LAUNCH_CALL_URL}
  
  — Service Ghost
  ```

**Effort:** 30 minutes to code + test.

---

### P1 — High (Automate Core Flow)

#### P1-1: Rebuild Scorecard Pipeline (Minimal)
**What:** Restore async scorecard generation + email delivery.

**Why:** Current promise: "within a day" → needs automation at scale.

**Approach:**
1. **Restore deleted files** from commit e93fd32:
   - `lib/scorecard/run.ts`
   - `lib/scorecard/generate.ts`
   - `lib/scorecard/send-teaser.ts`
   - `lib/scorecard/collect-html.ts`
   - `db/migrations/manual_scorecard_runs.sql`

2. **Simplify for v1:**
   - Skip DataForSEO (HTML + PageSpeed only)
   - Skip quality gate (Jason reviews all before auto-send)
   - Manual trigger: POST `/api/scorecard/run` with `leadId`

3. **Wire form submit:**
   - `submitAssessment()` → enqueue scorecard run
   - Async worker processes queue
   - Email customer when ready

**Effort:** 1 day (restore + test + deploy).

**Dependencies:**
- `ANTHROPIC_API_KEY` for AI generation
- `PAGESPEED_API_KEY` (already in `.env.example`)
- New DB table: `scorecard_runs`

#### P1-2: Dashboard Scorecard Review Queue
**What:** `/dashboard/leads` → show pending/held scorecards for Jason to approve.

**Why:** Quality gate before auto-send goes live.

**Features:**
- Filter: `status = 'held'` or `status = 'drafted'`
- Preview: Show generated leaks + recommended SKU
- Actions: "Send to customer" | "Edit" | "Discard"

**Effort:** 4 hours.

#### P1-3: Launch Call CTA in Scorecard Email
**What:** Every scorecard email includes GHL calendar embed.

**Why:** Drive bookings. "Scorecard sent → Launch Call booked" pipeline stage.

**Template:**
```html
<h2>Your Job Leak Scorecard — {domain} ({score}/100)</h2>

<h3>Top 3 Leaks</h3>
{leaks}

<h3>Next Step</h3>
<p>Book a 15-minute Launch Call to fix these leaks:</p>
<a href="{LAUNCH_CALL_URL}">Schedule your Launch Call →</a>
```

**Effort:** Included in P1-1 template.

---

### P2 — Medium (GHL Integration)

#### P2-1: GHL Workflow for Assessment Leads
**What:** Sync assessment leads to GHL sales location, trigger "Scorecard sent" workflow.

**Why:** Unify CRM. GHL is sales system-of-record per `docs/GHL-API.md`.

**Flow:**
1. Assessment form submit → create lead
2. Scorecard sent → call `POST /contacts/upsert` (GHL API)
3. Add tags: `Assessment`, `Scorecard Sent`
4. GHL workflow: "Scorecard Sent" → wait 2 days → SMS follow-up if no Launch Call booked

**Blocker:** Current GHL sync (`lib/ghl/sync-prospect.ts`) only handles scraper prospects.

**Solution:**
- New function: `syncAssessmentLeadToGhl(lead: Lead)`
- Call after scorecard email sent
- Map fields:
  - `name` → contact name
  - `email` → email
  - `websiteUrl` → website
  - `tags` → ['Assessment', 'Scorecard Sent']

**Effort:** 3 hours (code + test).

**Env check:** `GHL_PIT_TOKEN`, `GHL_LOCATION_ID`, `GHL_SYNC_ENABLED=true` already in `.env.example`.

#### P2-2: GHL Pipeline Stage Automation
**What:** Move contact through pipeline as they progress.

**Stages:**
1. Lead → (form submit)
2. Scorecard sent → (email delivered)
3. Launch Call booked → (calendar webhook)
4. Assessment → (upgraded to $999 or Job Capture)

**How:** GHL API `POST /opportunities` + stage transitions.

**Effort:** 2 hours (after P2-1 complete).

---

### P3 — Low (Polish)

#### P3-1: Assessment Lead Dashboard Improvements
- Badge: "Scorecard pending" / "Scorecard sent"
- Quick actions: "Resend scorecard" | "Book for them"
- Notes field: Jason's manual findings

**Effort:** 2 hours.

#### P3-2: Cron Job for Stuck Scorecards
**What:** Daily cron checks `scorecard_runs` for `status = 'collecting'` older than 1 hour.

**Why:** Retry failed scrapes / API timeouts.

**Effort:** 1 hour (copy pattern from `app/api/recover-stuck-jobs/route.ts`).

#### P3-3: DataForSEO Integration (GBP + Keywords)
**What:** Enrich scorecards with:
- Google Business Profile data
- Local pack rankings
- Competitor keyword volumes

**Why:** Richer evidence for "Local Dominance" dimensions.

**Blocker:** Requires `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` account.

**Effort:** Already coded in deleted `lib/scorecard/collect-dataforseo.ts` — restore + wire.

---

## Stack Recommendation

### Option A: GHL-Centric (Preferred per AGENTS.md)
**Use:** GoHighLevel as CRM + automation engine.

**Pros:**
- Canon: "GHL sales location (Gold/Silver dial sync)"
- Client installs already use GHL sub-accounts
- Workflow builder for SMS/email sequences
- Calendar integration built-in

**Cons:**
- Assessment leads need manual sync (not scraped)
- Custom field mapping for Job Leak scores

**Fit:** ✅ Aligns with product stack. GHL is system-of-record.

### Option B: Resend + Internal CRM (Current)
**Use:** Keep leads in Hub database, email via Resend, manual ops.

**Pros:**
- No external CRM dependency for assessment funnel
- Dashboard `/dashboard/leads` already exists
- Faster iteration on scorecard templates

**Cons:**
- Split pipeline: Scraper prospects in GHL, assessment leads in Hub
- Manual handoff to sales (no GHL workflow)
- Doesn't match "GHL sales location" canon

**Fit:** ⚠️ Works short-term, but diverges from arch.

### ✅ Recommendation: Hybrid Path
1. **P0–P1:** Restore scorecard automation, email via Resend (fast)
2. **P2:** Sync assessment leads to GHL after scorecard sent (CRM unification)
3. **P2:** Wire GHL workflows for follow-up sequences

**Rationale:** Ship fixes incrementally without blocking revenue on full GHL rebuild.

---

## Test Plan

### Smoke Test (P0 Validation)
**Goal:** Confirm Jason gets notified.

**Steps:**
1. Vercel env: Set `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`
2. Submit test form: https://serviceghost.ai/assessment
   - Website: `test-plumbing.com`
   - Name: `Test Owner`
   - Email: `test+scorecard@example.com`
3. **Expect:**
   - Lead saved to `leads` table
   - Email arrives at `LEAD_NOTIFY_EMAIL` within 30 sec
   - PostHog event: `assessment_submitted`

### Integration Test (P1 Validation)
**Goal:** Confirm scorecard generation + customer email.

**Steps:**
1. Restore `lib/scorecard/` pipeline (P1-1)
2. Set env: `ANTHROPIC_API_KEY`, `PAGESPEED_API_KEY`
3. Submit test form (same as above)
4. Trigger: `POST /api/scorecard/run` with `leadId` (manual)
5. **Expect:**
   - Scorecard run: `status = 'collecting'` → `'drafted'` → `'sent'`
   - Email arrives at `test+scorecard@example.com`
   - Body: 3–5 leaks + Launch Call CTA
   - Dashboard: Run visible in `/dashboard/leads`

### GHL Sync Test (P2 Validation)
**Goal:** Confirm assessment lead syncs to GHL after scorecard sent.

**Steps:**
1. Complete P1 test (scorecard sent)
2. Call `syncAssessmentLeadToGhl(lead)`
3. **Expect:**
   - GHL contact created with tags `['Assessment', 'Scorecard Sent']`
   - Contact visible in GHL sales location
   - Workflow triggered: "Scorecard Sent" automation

### E2E Happy Path
**Goal:** Full funnel from form submit → booking.

**Steps:**
1. Submit form → assessment lead saved
2. Scorecard generated + emailed (within 24h)
3. Customer clicks Launch Call CTA → books slot
4. GHL contact moves to "Launch Call booked" stage
5. Jason sees booked call in GHL sales pipeline

---

## Open Questions

1. **Why was scorecard pipeline removed?**
   - Commit e93fd32 (2026-09-10) built it
   - Commit a760009 (latest) removed it
   - No removal commit message in log
   - **Action:** Ask Jason for context.

2. **Is Resend configured in production?**
   - `.env.example` shows `RESEND_API_KEY` optional
   - May not be set in Vercel env
   - **Action:** Check Vercel dashboard.

3. **Do customers know scorecard is broken?**
   - Form promises "within a day"
   - How many leads submitted since removal?
   - **Action:** Query `leads` table:
     ```sql
     SELECT COUNT(*), MIN(created_at), MAX(created_at)
     FROM leads
     WHERE source = 'assessment'
       AND created_at > '2026-09-10';
     ```

4. **Should assessment leads share `prospects` table?**
   - Current: Two tables (`leads` vs `prospects`)
   - Pro merge: Unified scorecard model
   - Con merge: Different workflows (inbound vs scraper)
   - **Action:** Decide before P1-1 rebuild.

---

## Next Steps (Immediate)

### For Jason (5 min)
1. [ ] Verify Resend API key in Vercel Production env
2. [ ] Confirm assessment form submissions are NOT being fulfilled
3. [ ] Prioritize P0 vs P1 vs P2 (which ships first?)

### For Dev (1 hour)
1. [ ] Ship P0-1: Verify Resend env vars set
2. [ ] Ship P0-3: Temp "Scorecard queued" confirmation email
3. [ ] Draft P1-1: Restore scorecard pipeline from commit e93fd32

### For Ops (Manual Backfill)
1. [ ] Query unfulfilled assessment leads:
   ```sql
   SELECT id, name, email, website_url, created_at
   FROM leads
   WHERE source = 'assessment'
     AND created_at > '2026-09-10'
   ORDER BY created_at DESC;
   ```
2. [ ] Manually run scorecard for each (use rubric)
3. [ ] Send backfill emails with Launch Call CTA

---

## References

### Code Files Examined
- `components/marketing/assessment-form.tsx` — Form UI
- `app/(marketing)/assessment/actions.ts` — Submit handler
- `lib/leads/notify.ts` — Jason notification email
- `lib/ghl/sync-prospect.ts` — GHL sync (prospects only)
- `db/schema.ts` — `leads` + `prospects` tables
- `.env.example` — Required env vars

### Deleted Files (Commit e93fd32)
- `lib/scorecard/run.ts`
- `lib/scorecard/generate.ts`
- `lib/scorecard/send-teaser.ts`
- `lib/scorecard/collect-html.ts`
- `lib/scorecard/collect-dataforseo.ts`
- `lib/scorecard/quality-gate.ts`
- `app/api/scorecard/run/route.ts`

### Documentation
- `docs/SCORECARD-RUBRIC.md` — Manual review rubric
- `docs/CONTENT-SCORECARD-GTM.md` — Marketing copy rules
- `docs/GHL-API.md` — GHL integration guide
- `docs/GHL-DIAL-QUEUE.md` — Pipeline stages
- `docs/PROMOTE-FROM-DEV.md` — serviceghost-dev lab notes

### Git History
```bash
# Scorecard pipeline built
git show e93fd32

# Scorecard pipeline removed (between e93fd32 and a760009)
git log --oneline e93fd32..a760009
```

---

## Conclusion

**Summary:** Assessment form submissions are being saved but NOT fulfilled. Scorecard automation was built then removed. Jason is likely receiving no notifications (unless Resend is configured). Customers receive no scorecard, no Launch Call CTA, and no GHL workflow engagement.

**Immediate Fix:** Restore Resend notifications (P0-1) and ship temp confirmation email (P0-3) within 1 hour.

**Durable Fix:** Restore scorecard pipeline (P1-1) within 1 day, then wire GHL sync (P2) for unified CRM.

**Owner:** Waiting for Jason to prioritize P0 vs P1 vs P2 and confirm Resend production config.

---

**Audit completed:** 2026-09-20  
**Auditor:** Claude (Cursor Cloud Agent)  
**Branch:** `cursor/audit-scorecard-form-2896`
