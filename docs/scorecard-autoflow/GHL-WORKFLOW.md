# GoHighLevel Scorecard Teaser Workflow Setup

This document describes the GoHighLevel workflow configuration required for the automatic scorecard teaser email flow.

## Overview

When someone submits the assessment form on serviceghost.ai, the system:
1. Generates their scorecard using the v2 pipeline (DataForSEO + scoring)
2. Builds a teaser summary (score, primary leak, 3 headline findings)
3. Syncs the teaser to GoHighLevel as custom fields
4. Adds the tag `sg-scorecard-teaser-ready` to trigger the email workflow

**The GHL workflow itself must be built manually in the GHL UI** — it cannot be created via API. This document provides the exact configuration.

---

## Custom Fields to Create

Go to **Settings → Custom Fields** and create these **Contact** custom fields:

| Field Key (exact) | Field Label | Field Type | Notes |
|-------------------|-------------|------------|-------|
| `sg_scorecard_score` | SG Scorecard Score | Text | 0-100 numeric score (stored as string) |
| `sg_scorecard_grade` | SG Scorecard Grade | Text | 'Strong' \| 'Leaking' \| 'Bleeding' \| 'Critical' |
| `sg_scorecard_primary_leak` | SG Primary Leak | Text | Human-readable primary issue |
| `sg_scorecard_finding_1` | SG Finding 1 | Text | AI visibility (always first) |
| `sg_scorecard_finding_2` | SG Finding 2 | Text | Competitor or GBP gap |
| `sg_scorecard_finding_3` | SG Finding 3 | Text | Reviews or local visibility |
| `sg_booking_link` | SG Booking Link | Text | Launch Call booking URL |
| `hub_lead_id` | Hub Lead ID | Text | Internal lead UUID (already exists) |

**Important:** The `Field Key` must match exactly — the sync code writes to these keys.

---

## Workflow Configuration

### Workflow Name
**Scorecard Teaser Email**

### Trigger
- **Type:** Tag Added
- **Tag:** `sg-scorecard-teaser-ready`

### Action 1: Send Email

**Subject:**
```
{{contact.first_name}}, your Job Leak Scorecard is ready
```

**Body (plain text or HTML):**

```html
<p>Hi {{contact.first_name}},</p>

<p>I ran your site through our Job Leak Scorecard — here's what stood out:</p>

<h3>Your Score: {{contact.custom_field.sg_scorecard_score}}/100 ({{contact.custom_field.sg_scorecard_grade}})</h3>

<p><strong>Biggest leak:</strong><br>
{{contact.custom_field.sg_scorecard_primary_leak}}</p>

<p><strong>What we found:</strong></p>
<ul>
  <li>{{contact.custom_field.sg_scorecard_finding_1}}</li>
  <li>{{contact.custom_field.sg_scorecard_finding_2}}</li>
  <li>{{contact.custom_field.sg_scorecard_finding_3}}</li>
</ul>

<p>These aren't guesses — this is measured against your actual competitors in {{contact.city}} (if you provided it, otherwise "your market").</p>

<p><strong>Want the full report?</strong><br>
Book a 15-minute call and I'll walk you through:</p>
<ul>
  <li>The exact leaks we found (with screenshots)</li>
  <li>Where your competitors are beating you</li>
  <li>The 3 fixes that give you the biggest ROI</li>
</ul>

<p><a href="{{contact.custom_field.sg_booking_link}}" style="display: inline-block; background: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Book Your Call</a></p>

<p>No pitch, no pressure — just your numbers and what they mean.</p>

<p>— Jason<br>
Service Ghost</p>

<p style="font-size: 11px; color: #999;">
If you'd rather not hear from us, reply with "unsubscribe" and I'll remove you immediately.
</p>
```

**From:** `jason@serviceghost.ai` (or your verified sender)  
**Reply-To:** `hello@serviceghost.co`

---

## Testing the Workflow

### 1. Test Custom Fields
In GHL, manually add the `sg-scorecard-teaser-ready` tag to a test contact, then fill in the custom fields:

```
sg_scorecard_score: 68
sg_scorecard_grade: Leaking
sg_scorecard_primary_leak: Not showing up when people ask ChatGPT or Google AI for shops like yours
sg_scorecard_finding_1: You're invisible when people ask ChatGPT or Google AI for shops like yours
sg_scorecard_finding_2: Your Google Business Profile is live but could use more content to stand out
sg_scorecard_finding_3: Only 3 reviews in the last 90 days — fresh reviews signal you're active and busy
sg_booking_link: https://link.serviceghost.co/widget/booking/eoNaOAb4piFQtpRhoXsi
```

The workflow should fire and send the email with those values merged.

### 2. Test End-to-End (Staging)
1. Set `SCORECARD_AUTOFLOW_ENABLED=true` and configure `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` in Vercel (Preview env)
2. Submit the assessment form at `https://<preview-url>.vercel.app/assessment`
3. Check the lead in `/dashboard/leads` — `scorecardJobStatus` should progress: `queued` → `running` → `ready`
4. Check GHL — the contact should have the teaser fields populated and the `sg-scorecard-teaser-ready` tag
5. Verify the email was sent (check GHL's email logs or the contact's activity)

---

## Production Checklist

Before enabling in production:

- [ ] All 8 custom fields created in GHL (exact keys)
- [ ] Workflow created and **enabled**
- [ ] Test email sent and reviewed (check merge fields, links, formatting)
- [ ] Booking link tested (opens to correct GHL widget)
- [ ] `GHL_SYNC_ENABLED=true` set in Vercel Production
- [ ] `SCORECARD_AUTOFLOW_ENABLED=true` set in Vercel Production
- [ ] `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD` set in Vercel Production
- [ ] Migration `0002_scorecard_autoflow.sql` applied to production database
- [ ] Dry-run test on staging passed end-to-end

---

## Monitoring

### Where to Check
1. **Vercel Logs:** Search for `[scorecard-runner]` to see job execution and errors
2. **Database:** Check `leads.scorecard_job_status` and `leads.scorecard_job_error` for failed jobs
3. **GHL Activity:** Check contact timeline for tag additions and email sends
4. **PostHog:** `assessment_submitted` events should have corresponding scorecard job metrics (to be added)

### Common Issues
- **Job stays in `queued`:** API route not reachable or CRON_SECRET mismatch
- **Job fails with DataForSEO error:** Credentials missing or API rate limit hit
- **Email not sent:** Custom fields missing, workflow disabled, or tag not added
- **Merge fields blank:** Field keys don't match (case-sensitive)

---

## Cost Estimate

DataForSEO costs per lead (from dataforseo.com/pricing, 2026-10-08):

| API Call | Purpose | Cost |
|----------|---------|------|
| Maps search | Business discovery | $0.002 |
| Maps search | Primary keyword + competitors | $0.002 |
| Business info | GBP data | $0.001 |
| Reviews | Business reviews (20 results) | $0.002 |
| Reviews × 3 | Competitor reviews (20 each) | $0.006 |
| Organic SERP | AI visibility | $0.002 |

**Total per lead: $0.015** (baseline, all calls successful)

At 100 assessments/month: **$1.50/month**  
At 500 assessments/month: **$7.50/month**

**Cost cap:** $0.50 per lead (configurable via `SCORECARD_COST_CAP_USD`)  
Pipeline stops when next call would exceed cap, saves partial results.

---

## Notes

- This flow only emails people who submitted the assessment form asking for a scorecard (not cold outreach)
- The teaser does NOT include the full private scorecard link — that's reserved for the Launch Call
- The booking link is configurable via `GHL_BOOKING_LINK` env var (defaults to the existing Launch Call widget)
- GHL workflow cannot be created via API — must be built in the UI as described above
