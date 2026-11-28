# AWS SES Integration — Service Ghost Scorecard Emails

**PR**: [#50](https://github.com/thesovereignman/serviceghost/pull/50)  
**Branch**: `cursor/ses-scorecard-email-69f5`  
**Date**: 2026-09-21

## Summary

Wired Service Ghost scorecard/assessment form submissions to send emails via AWS SES (region us-west-2) using the verified domain `news.serviceghostmail.com`, with Resend fallback.

**Path A (operator-triggered)**: Added operator-triggered scorecard delivery email — operators can now email the private newspaper scorecard URL directly from the prospect dashboard. See "Email Flow" below.

## What Changed

### Added Files
- `lib/email/ses.ts` — AWS SES v2 client wrapper with sandbox rejection handling
- `lib/email/templates.ts` — Email templates (customer confirmation + Jason notification)

### Modified Files
- `lib/env.ts` — Added SES env vars (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, SES_FROM_EMAIL) + NEXT_PUBLIC_LAUNCH_CALL_URL
- `lib/leads/notify.ts` — Refactored to use SES (preferred) → Resend (fallback) routing + added `sendScorecardReadyEmail` (Path A)
- `lib/email/templates.ts` — Added `generateScorecardReadyEmail` template (Path A)
- `app/(marketing)/assessment/actions.ts` — Added customer confirmation email on form submit
- `app/(dashboard)/dashboard/prospects/[id]/scorecard-actions.ts` — Added `emailScorecardLink` server action (Path A)
- `components/prospects/ScorecardTeaser.tsx` — Added "Email scorecard link" button + success/error UI (Path A)
- `.env.example` — Documented SES configuration with sandbox notes
- `package.json` — Added `@aws-sdk/client-sesv2` dependency

## Email Flow (Per Submission)

### Assessment Form Submission (Automatic)
1. **Lead saved to database** (always succeeds)
2. **Jason notification** — internal alert via SES or Resend
3. **Customer confirmation** — immediate "scorecard queued" email with Launch Call CTA

### Scorecard Ready (Manual / Path A)
Operator-triggered from `/dashboard/prospects/[id]` after filling scorecard:
1. Operator clicks **"Email scorecard link"** button in scorecard teaser
2. Email sends to prospect's email on file (transactional, not cold)
3. Email includes:
   - Private newspaper URL: `/scorecard/[prospectId]`
   - Launch Call CTA from NEXT_PUBLIC_LAUNCH_CALL_URL
   - Personalized greeting using prospect name
4. Scorecard status auto-updates to "delivered" on successful send
5. UI shows success/failure feedback (no silent failures)

Both emails use:
- **From**: `Service Ghost <scorecards@news.serviceghostmail.com>` (SES)
- **From**: Resend default or RESEND_FROM (Resend fallback)
- **Reply-To**: `hello@serviceghost.co` (prospect replies land in this inbox)

## Configuration

### Reply-To Header

**Address**: `hello@serviceghost.co`  
**Purpose**: Prospect replies to transactional emails land in this inbox  
**Scope**: Path A scorecard-ready emails + assessment confirmation emails

The Reply-To header ensures that when prospects reply to scorecard or assessment emails, their responses go to the monitored inbox (hello@serviceghost.co) rather than the transactional sending address (scorecards@news.serviceghostmail.com). This keeps the customer conversation in a single inbox without requiring inbound MX receiving on the SES domain.

Set via `SES_REPLY_TO_EMAIL` environment variable (defaults to `hello@serviceghost.co`).

### Required Environment Variables (SES)

```bash
# AWS credentials (IAM user with SES send permissions)
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>

# SES region (must match verified domain location)
AWS_REGION=us-west-2

# Sender email (must be from verified SES domain)
SES_FROM_EMAIL=Service Ghost <scorecards@news.serviceghostmail.com>

# Reply-To address for transactional emails (prospect replies land here)
SES_REPLY_TO_EMAIL=hello@serviceghost.co

# Jason's notification inbox (should be SES-verified for sandbox)
LEAD_NOTIFY_EMAIL=jason@coolestcompanyever.com

# Launch Call booking URL (used in customer confirmation CTA)
NEXT_PUBLIC_LAUNCH_CALL_URL=https://api.leadconnectorhq.com/widget/booking/aEIKtWO9w0fY8BzcAsZT
```

### Optional (Resend Fallback)

```bash
RESEND_API_KEY=<resend-key>
RESEND_FROM=Service Ghost <leads@yourdomain.com>
```

### Routing Logic

1. **SES credentials set** → prefer SES
2. **SES fails (non-sandbox error)** → fall back to Resend
3. **SES sandbox rejection** → log error, DO NOT fall back (expected)
4. **No SES, no Resend** → log skip, form still saves lead

## SES Sandbox Limitations

### Current State (Updated 2026-09-23)
- **Production access approved** for us-west-2
- Can now send to any recipient email without verification
- Sandbox restrictions removed

### Remaining Best Practices
While production access removes sandbox restrictions, still recommended:
- Set up SNS bounce/complaint notifications
- Configure account-level suppression list
- Monitor sending reputation in SES console
- ✅ Higher sending limits (50k/day default)
- ✅ Better deliverability reputation

## Verified Domain

**Domain**: `news.serviceghostmail.com`  
**Status**: ✅ Verified + DKIM Successful (SES us-west-2)  
**Use**: Scorecard notifications, lead alerts

### DNS Records (Already Set)
- SES verification TXT
- DKIM CNAMEs (3x)
- SPF record (optional but recommended)

## Testing

### Local Development

1. **Set .env.local**:
   ```bash
   AWS_ACCESS_KEY_ID=<test-key>
   AWS_SECRET_ACCESS_KEY=<test-secret>
   AWS_REGION=us-west-2
   SES_FROM_EMAIL=Service Ghost <scorecards@news.serviceghostmail.com>
   SES_REPLY_TO_EMAIL=hello@serviceghost.co
   LEAD_NOTIFY_EMAIL=<your-verified-email>
   NEXT_PUBLIC_LAUNCH_CALL_URL=https://api.leadconnectorhq.com/widget/booking/aEIKtWO9w0fY8BzcAsZT
   ```

2. **Verify your test email** in AWS SES Console:
   - SES → Verified identities → Create identity
   - Choose "Email address"
   - Enter test email
   - Check inbox for verification link

3. **Submit assessment form**: `/assessment` page
4. **Check logs**: Should see `[email] sent via SES to <email>`
5. **Check inbox**: Both Jason notification + customer confirmation

### Sandbox Testing Checklist

- [ ] Jason notification arrives (LEAD_NOTIFY_EMAIL verified)
- [ ] Customer confirmation arrives (test email verified)
- [ ] Unverified customer email logs "SES SANDBOX REJECTION" clearly
- [ ] Form still saves lead when email fails
- [ ] Launch Call CTA in customer email links correctly

### Resend Fallback Testing

```bash
# Remove SES creds, add Resend
unset AWS_ACCESS_KEY_ID
unset AWS_SECRET_ACCESS_KEY
RESEND_API_KEY=<your-key>
RESEND_FROM=Service Ghost <test@yourdomain.com>
```

Should see: `[email] sent via Resend to <email>`

### No Email Provider Testing

```bash
# Remove both
unset AWS_ACCESS_KEY_ID
unset AWS_SECRET_ACCESS_KEY
unset RESEND_API_KEY
```

Should see: `[email] no email provider configured — skipping notification`  
Lead still saved to database.

## Deployment (Vercel)

### Production Environment Variables

Set in Vercel project settings (Production scope):

```bash
AWS_ACCESS_KEY_ID=<prod-access-key>
AWS_SECRET_ACCESS_KEY=<prod-secret-key>
AWS_REGION=us-west-2
SES_FROM_EMAIL=Service Ghost <scorecards@news.serviceghostmail.com>
SES_REPLY_TO_EMAIL=hello@serviceghost.co
LEAD_NOTIFY_EMAIL=jason@coolestcompanyever.com
NEXT_PUBLIC_LAUNCH_CALL_URL=https://api.leadconnectorhq.com/widget/booking/aEIKtWO9w0fY8BzcAsZT

# Optional Resend fallback
RESEND_API_KEY=<backup-key>
RESEND_FROM=Service Ghost <backup@domain.com>
```

### Preview Deployments

Same vars in Preview scope (or skip for branch testing).

## IAM Permissions (AWS)

Minimum required IAM policy for SES user:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ses:SendEmail",
        "ses:SendRawEmail"
      ],
      "Resource": "*"
    }
  ]
}
```

Or use AWS managed policy: `AmazonSesSendingAccess`

## Customer Confirmation Email

### Template Overview
- **Subject**: "Your Job Leak Scorecard is being prepared — {website}"
- **Content**:
  - Personalized greeting
  - Confirmation of scorecard request
  - 24-48 hour turnaround time
  - Launch Call CTA (primary action)
  - Reply-to encouragement
- **Design**: Responsive HTML, Service Ghost branded

### Launch Call CTA

Button links to: `NEXT_PUBLIC_LAUNCH_CALL_URL` (GHL booking widget)  
Falls back to: `/book` page if env var unset

## Monitoring

### Success Logs
```
[email] sent via SES to customer@example.com (messageId: 01234567-89ab-cdef-0123-456789abcdef)
```

### Sandbox Rejection Logs
```
[ses] SES SANDBOX REJECTION — recipient not verified.
In SES Sandbox, only verified email addresses can receive mail.
To: customer@example.com.
Error: Email address is not verified
```

### Fallback Logs
```
[email] SES failed: <error-message>
[email] sent via Resend to customer@example.com
```

### Skip Logs
```
[email] no email provider configured — skipping notification for lead 123 (assessment)
```

## Future Work (Out of Scope)

- [ ] Full scorecard generation pipeline (currently deleted)
- [ ] Automated scorecard delivery email (24-48h follow-up)
- [ ] SES production access request
- [ ] Email open/click tracking
- [ ] Drip campaign for non-responders
- [ ] A/B test confirmation email variants

## Related

- **Prior audit**: `docs/audits/SCORECARD-FORM-AUDIT-2026-09-20.md`
- **GHL docs**: `docs/GHL-API.md`, `docs/GHL-DIAL-QUEUE.md`
- **Launch Call**: `/book` page, GHL integration

## Contacts

- **Owner**: Jason Rashidnia (jason@coolestcompanyever.com)
- **Domain**: news.serviceghostmail.com (SES us-west-2)
- **PR**: https://github.com/thesovereignman/serviceghost/pull/50
