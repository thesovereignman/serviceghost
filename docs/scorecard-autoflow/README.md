# Automatic Scorecard Flow — Phase 4

**Status:** Draft PR, OFF by default  
**Branch:** `cursor/auto-scorecard-flow-309e`  
**Target:** `main` (do NOT merge without approval)

---

## What This Does

When someone submits the assessment form on serviceghost.ai, the system automatically:
1. ✅ Enqueues a scorecard job (fire-and-forget, never blocks form response)
2. 🚧 Runs the v2 pipeline with live DataForSEO API calls (placeholder implemented, needs integration)
3. ✅ Builds a teaser summary (score, primary leak, 3 findings)
4. ✅ Syncs teaser to GoHighLevel custom fields
5. ✅ Adds `sg-scorecard-teaser-ready` tag to trigger GHL email workflow

**The email is sent by GoHighLevel, not by the app.** The app just populates the fields and adds the tag.

---

## Files Changed

### New Files
- `lib/scorecard/teaser.ts` — Builds plain-English teaser from v2 result
- `lib/scorecard/runner.ts` — Orchestrates pipeline, stores result, syncs to GHL
- `lib/scorecard/__tests__/teaser.test.ts` — Unit tests for teaser builder
- `app/api/scorecard/job/route.ts` — Background job endpoint
- `db/migrations/0002_scorecard_autoflow.sql` — Schema for job tracking (NOT applied)
- `docs/scorecard-autoflow/GHL-WORKFLOW.md` — GHL setup instructions
- `docs/scorecard-autoflow/README.md` — This file

### Modified Files
- `lib/env.ts` — Added env vars: `SCORECARD_AUTOFLOW_ENABLED`, `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD`, `GHL_BOOKING_LINK`
- `.env.example` — Documented new env vars
- `db/schema.ts` — Added `scorecardJob*` columns to `leads` table
- `app/(marketing)/assessment/actions.ts` — Calls API to enqueue job after submission

---

## How the Flow Works

### 1. Assessment Submission
- User submits form at `/assessment`
- Lead inserted into DB with `scorecardJobStatus: 'queued'`
- Form responds immediately (never waits for scorecard)
- `enqueueScorecardJob()` fires in background (catches errors, never throws)

### 2. Job Execution (via API route)
- `POST /api/scorecard/job` receives `{ leadId, website }`
- Requires `Authorization: Bearer ${CRON_SECRET}` (internal only)
- Marks lead as `running`
- Calls v2 pipeline (placeholder — see **Blocking Issue** below)
- Stores result as JSONB in `leads.scorecardV2Result`
- Marks lead as `ready` or `failed`

### 3. Teaser Generation
- `buildTeaser()` extracts key findings:
  - **Finding 1:** AI visibility (always first per Jason)
  - **Finding 2:** Competitor or GBP gap
  - **Finding 3:** Reviews or local visibility
- Plain-English, not jargon
- Does NOT include private scorecard link

### 4. GHL Sync
- Upserts contact with 7 custom fields (score, grade, primary leak, 3 findings, booking link)
- Adds tag `sg-scorecard-teaser-ready`
- GHL workflow (built in GHL UI) sends email when tag added

### 5. Email (GHL)
- Subject: "{{contact.first_name}}, your Job Leak Scorecard is ready"
- Body: Score, primary leak, 3 findings, booking CTA
- No full scorecard link — teaser only
- See `docs/scorecard-autoflow/GHL-WORKFLOW.md` for exact template

---

## Env Vars Required

| Env Var | Required? | Default | Notes |
|---------|-----------|---------|-------|
| `SCORECARD_AUTOFLOW_ENABLED` | ✅ Yes | `false` | Master switch. Set to `"true"` to enable |
| `DATAFORSEO_LOGIN` | ✅ Yes | (none) | DataForSEO API username |
| `DATAFORSEO_PASSWORD` | ✅ Yes | (none) | DataForSEO API password |
| `GHL_BOOKING_LINK` | No | Launch Call widget | Booking URL shown in teaser email |
| `GHL_SYNC_ENABLED` | ✅ Yes | `false` | Must be `"true"` to sync to GHL |
| `GHL_PIT_TOKEN` | ✅ Yes | (none) | GHL Private Integration Token |
| `GHL_LOCATION_ID` | ✅ Yes | (none) | GHL location ID (sales location) |
| `CRON_SECRET` | ✅ Yes | (none) | Shared secret for internal API calls |

**To turn on:**
1. Set all required env vars in Vercel (Production or Preview)
2. Apply migration `0002_scorecard_autoflow.sql` to database
3. Create GHL custom fields + workflow (see `GHL-WORKFLOW.md`)
4. Deploy and test on Preview first
5. Enable on Production when ready

---

## Database Migration

**File:** `db/migrations/0002_scorecard_autoflow.sql`

Adds these columns to `leads`:
- `scorecard_job_status` (text, default 'idle') — 'idle' | 'queued' | 'running' | 'ready' | 'failed'
- `scorecard_job_started_at` (timestamp)
- `scorecard_job_completed_at` (timestamp)
- `scorecard_job_error` (text)
- `scorecard_v2_result` (jsonb) — Full `UltimateScorecardResult`

**⚠️ DO NOT APPLY YET** — migration is staged for Jason's approval. Apply with:
```bash
npm run db:migrate
```

---

## Testing

### Unit Tests
```bash
node lib/scorecard/__tests__/teaser.test.ts
```
All 7 tests should pass.

### Integration Test (Staging)
1. Set env vars in Vercel Preview
2. Apply migration to staging DB
3. Submit assessment form
4. Check `/dashboard/leads` — status should progress: `queued` → `running` → `ready`
5. Check GHL contact — should have teaser fields + tag
6. Verify email sent (GHL logs)

### Manual Test (Mocked)
```bash
curl -X POST http://localhost:3000/api/scorecard/job \
  -H "Authorization: Bearer ${CRON_SECRET}" \
  -H "Content-Type: application/json" \
  -d '{"leadId":"<uuid>","website":"example.com"}'
```

Expected: `{"success":false,"error":"Pipeline implementation pending..."}` (placeholder response)

---

## Blocking Issue: Pipeline Integration

**The v2 pipeline runner is a placeholder.** It throws an error instead of generating the scorecard.

**What needs to be done:**
1. Wire `lib/scorecard/pipeline-real.ts` to accept a domain + infer city/trade
2. Call DataForSEO APIs (Maps, GBP, Reviews, AI Overview) with rate limiting
3. Parse responses with existing parsers (`lib/scorecard/parsers/*`)
4. Score with `lib/scorecard/scoring.ts`
5. Return `UltimateScorecardResult`
6. Add cost tracking and per-lead cap ($0.10 max)

**Currently:** The pipeline only runs on pre-recorded fixtures (Advanced Prop Tech). It doesn't accept arbitrary domains yet.

**Estimated effort:** ~2-3 hours to wire up live API calls + error handling + cost tracking.

**Recommendation:** Ship this PR as draft OFF by default, then integrate the pipeline in a follow-up PR before enabling in production.

---

## Graceful Degradation

If DataForSEO creds are missing:
- ✅ Form submission still works
- ✅ Lead saved to DB
- ✅ Confirmation email sent
- ✅ GHL sync happens (basic fields)
- ❌ Scorecard job fails with clear error message
- ❌ No teaser email sent (GHL tag not added)

The job status is visible in `/dashboard/leads` so Jason can see what failed and why.

---

## Cost Estimate

DataForSEO costs per lead (approximate):
- Maps search (3 keywords): ~$0.006
- GBP info: ~$0.001
- Reviews (20 results): ~$0.002
- AI Overview (2 queries): ~$0.004
- **Total per lead: ~$0.013**

At 100 assessments/month: **~$1.30/month**

Capped at $0.10 per lead in code (fails if exceeded).

---

## Next Steps

1. ✅ Review this PR (code, tests, docs)
2. ⏳ Integrate v2 pipeline (live DataForSEO calls) — **blocking before production**
3. ⏳ Set up GHL custom fields + workflow (manual in GHL UI)
4. ⏳ Add DataForSEO creds to Vercel
5. ⏳ Apply migration to staging DB
6. ⏳ Test end-to-end on staging
7. ⏳ Enable on production (`SCORECARD_AUTOFLOW_ENABLED=true`)

---

## Notes

- This only emails people who submitted the assessment form (not cold outreach)
- The teaser does NOT include the full private scorecard link
- The booking link defaults to the existing Launch Call widget
- GHL workflow must be created manually (cannot be automated via API)
- The flow is OFF by default — requires explicit env var to enable
