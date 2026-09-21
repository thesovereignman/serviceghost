# GHL Site Lead Sync

Marketing form submissions → GoHighLevel sales CRM integration.

## Overview

When visitors submit the **Job Leak Assessment** or **Contact** form on serviceghost.ai, leads are saved to the `leads` table AND synced to the **Service Ghost sales location** in GoHighLevel.

This differs from the **prospect sync** (`lib/ghl/sync-prospect.ts`), which handles Gold/Silver dial-ready prospects from the Apify scraper after qualification.

## Flow Diagram

```
┌─────────────────────┐
│ User submits form   │
│ (assessment/contact)│
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Validate + insert   │
│ into `leads` table  │
└──────────┬──────────┘
           │
           ├─────────────────────┐
           │                     │
           ▼                     ▼
┌─────────────────────┐  ┌──────────────────┐
│ notifyNewLead()     │  │ GHL_SYNC_ENABLED?│
│ (email notification)│  └────────┬─────────┘
└─────────────────────┘           │
                                  ▼
                         ┌────────────────────┐
                         │ syncMarketingLead  │
                         │ ToGhl(lead)        │
                         └─────────┬──────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
              ▼                    ▼                    ▼
     ┌────────────────┐   ┌────────────────┐  ┌────────────────┐
     │ Upsert contact │   │ Add tags:      │  │ Log (no throw) │
     │ name, email,   │   │ • Assessment   │  │ on failure     │
     │ phone, website,│   │   OR           │  └────────────────┘
     │ company        │   │ • Contact Form │
     └────────────────┘   │ • serviceghost │
                          │   .ai          │
                          └────────────────┘
```

## Required Environment Variables

Set these in **Vercel** (Production + Preview) and `.env.local` (local dev):

| Variable | Source | Purpose |
|----------|--------|---------|
| `GHL_PIT_TOKEN` | GoHighLevel → Settings → Integrations → Private Integration Token | Sales location API token (`contacts.write` scope) |
| `GHL_LOCATION_ID` | GoHighLevel → Settings → Company | Sales location ID (e.g., `xxxxxxxxxxxxxxxxxxxx`) |
| `GHL_SYNC_ENABLED` | Set to `true` | Gate — must be `"true"` (string) to enable sync |

### How to Find Values

**GHL_PIT_TOKEN:**
1. Log into GoHighLevel (SG sales location)
2. Settings → Integrations → Private Integration Token
3. Create/copy token with `contacts.write` + `contacts.readonly` scopes

**GHL_LOCATION_ID:**
1. GoHighLevel → Settings → Company
2. Copy Location ID from the top of the page

## Code Structure

### New Sync Module

```
lib/ghl/sync-lead.ts
```

**Input:** `SyncableLead` (from `leads` table row)  
**Output:** `{ synced: boolean; contactId?: string; reason?: string }`

**Behavior:**
- Returns `{ synced: false, reason: 'sync_disabled' }` when `GHL_SYNC_ENABLED !== 'true'`
- Never throws to caller — catches errors, logs, returns failure status
- Upserts contact WITHOUT tags first (upsert overwrites all tags if present)
- Then calls `addTags()` separately to append tags without overwriting

**Tags Applied:**

| Form Source | Tags |
|-------------|------|
| `assessment` | `Assessment`, `serviceghost.ai` |
| `contact` | `Contact Form`, `serviceghost.ai` |

### Integration Points

**Assessment form:**
- `app/(marketing)/assessment/actions.ts`
- Calls `syncMarketingLeadToGhl(lead)` after `notifyNewLead(lead)`
- Both functions run in parallel (no await chaining) — email and GHL sync are independent

**Contact form:**
- `app/(marketing)/contact/actions.ts`
- Same pattern as assessment

## Custom Fields (Optional)

The sync writes these custom fields to GHL contacts:

| Field Key | Source | Purpose |
|-----------|--------|---------|
| `hub_lead_id` | `lead.id` (UUID) | Links back to `leads` table row |
| `source` | `lead.source` | Form source (`assessment` / `contact`) |
| `business_type` | `lead.businessType` | Business type if provided (contact form only) |

You must **create matching custom fields** in the GHL sales location for these to populate:

1. GoHighLevel → Settings → Custom Fields
2. Add Text fields: `hub_lead_id`, `source`, `business_type`

If fields don't exist, GHL silently ignores them (no error).

## Pipeline + Opportunities (Future)

Current implementation creates **contacts + tags only**. Tags can trigger automation/workflow enrollment.

**Next step:** Create opportunities in the **Job Capture** (or **Marketing**) pipeline at stage **Lead** using the Opportunities API. See GHL docs:  
https://marketplace.gohighlevel.com/docs/opportunities

## Relationship to SES Email Sync

PR #50 (`cursor/ses-scorecard-email-69f5`) adds SES-based email confirmation for assessment form submissions.

**Composition:**
1. User submits assessment form
2. Lead inserted into `leads` table
3. **Email confirmation** sent via `lib/email/ses.ts` (if `AWS_*` env vars set)
4. **GHL sync** runs via `syncMarketingLeadToGhl()` (if `GHL_SYNC_ENABLED=true`)

Both are independent — either can succeed/fail without affecting the other.

## Testing

### Local Dev

1. Copy `.env.example` → `.env.local`
2. Set `GHL_SYNC_ENABLED=true` + real `GHL_PIT_TOKEN` + `GHL_LOCATION_ID`
3. Start dev server: `npm run dev`
4. Submit assessment form at `http://localhost:3000/assessment`
5. Check GoHighLevel sales location → Contacts for new entry

### Vercel Preview / Production

1. Set all three env vars in Vercel project settings
2. Deploy + submit form
3. Check server logs for `[ghl-lead-sync]` entries (errors logged, never thrown)

## Error Handling

**Philosophy:** GHL sync is **non-critical** — form submission succeeds even if sync fails.

**Pattern:**
```typescript
try {
  // upsert + addTags
} catch (err) {
  console.error('[ghl-lead-sync] failed', { leadId, source }, err)
  return { synced: false, reason: err.message }
}
```

**User experience:** No visible error. Lead still lands in database + PostHog + email notification.

## Related Docs

- **GHL API reference:** [`docs/GHL-API.md`](./GHL-API.md)
- **Prospect sync (Gold/Silver dial):** [`lib/ghl/sync-prospect.ts`](../lib/ghl/sync-prospect.ts)
- **GHL dial queue setup:** [`docs/GHL-DIAL-QUEUE.md`](./GHL-DIAL-QUEUE.md)
- **SES email integration:** [`docs/SES-INTEGRATION.md`](./SES-INTEGRATION.md) (PR #50)

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Sync skipped (logs say `sync_disabled`) | Set `GHL_SYNC_ENABLED=true` in Vercel |
| 401 Unauthorized | Check `GHL_PIT_TOKEN` has `contacts.write` scope |
| Contact created but no tags | Verify `addTags()` didn't fail silently — check server logs |
| Custom fields empty in GHL | Create matching custom fields in GHL → Settings → Custom Fields |
| Form submission fails entirely | Check database connection + `leads` table schema — GHL sync never throws to user |
