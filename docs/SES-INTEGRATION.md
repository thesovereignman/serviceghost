# AWS SES Integration — Service Ghost Scorecard Emails

**PR**: [#50](https://github.com/thesovereignman/serviceghost/pull/50)  
**Branch**: `cursor/ses-scorecard-email-69f5`  
**Date**: 2026-09-21

## Summary

Wired Service Ghost scorecard/assessment form submissions to send emails via AWS SES (region us-west-2) using the verified domain `news.serviceghostmail.com`, with Resend fallback.

## What Changed

### Added Files
- `lib/email/ses.ts` — AWS SES v2 client wrapper with sandbox rejection handling
- `lib/email/templates.ts` — Email templates (customer confirmation + Jason notification)

### Modified Files
- `lib/env.ts` — Added SES env vars (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, SES_FROM_EMAIL) + NEXT_PUBLIC_LAUNCH_CALL_URL
- `lib/leads/notify.ts` — Refactored to use SES (preferred) → Resend (fallback) routing
- `app/(marketing)/assessment/actions.ts` — Added customer confirmation email on form submit
- `.env.example` — Documented SES configuration with sandbox notes
- `package.json` — Added `@aws-sdk/client-sesv2` dependency

## Email Flow (Per Submission)

1. **Lead saved to database** (always succeeds)
2. **Jason notification** — internal alert via SES or Resend
3. **Customer confirmation** — immediate "scorecard queued" email with Launch Call CTA

Both emails use:
- **From**: `Service Ghost <scorecards@news.serviceghostmail.com>` (SES)
- **From**: Resend default or RESEND_FROM (Resend fallback)

## Configuration

### Required Environment Variables (SES)

```bash
# AWS credentials (IAM user with SES send permissions)
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>

# SES region (must match verified domain location)
AWS_REGION=us-west-2

# Sender email (must be from verified SES domain)
SES_FROM_EMAIL=Service Ghost <scorecards@news.serviceghostmail.com>

# Jason's notification inbox (should be SES-verified for sandbox)
LEAD_NOTIFY_EMAIL=jason@coolestcompanyever.com

# Launch Call booking URL (used in customer confirmation CTA)
NEXT_PUBLIC_LAUNCH_CALL_URL=https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi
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

### Current State
- Account is in **SES Sandbox**
- Only **verified recipient emails** can receive mail
- Sending to unverified recipients returns `MessageRejected` error

### Who Can Receive (Must Be Verified)
- Jason's notification email (LEAD_NOTIFY_EMAIL)
- Test customer emails (add in SES console)

### What Happens on Sandbox Rejection
```
[ses] SES SANDBOX REJECTION — recipient not verified.
In SES Sandbox, only verified email addresses can receive mail.
To: customer@example.com
Error: Email address is not verified
```

Form submission **still succeeds** — lead is saved, error is logged clearly.

### Moving to Production

Request **production access** in AWS SES console:
1. AWS Console → SES → Account dashboard → Request production access
2. Explain use case (transactional scorecard confirmations)
3. Provide sample email content
4. Typically approved within 24 hours

Once approved:
- ✅ Send to any email without verification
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
   LEAD_NOTIFY_EMAIL=<your-verified-email>
   NEXT_PUBLIC_LAUNCH_CALL_URL=https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi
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
LEAD_NOTIFY_EMAIL=jason@coolestcompanyever.com
NEXT_PUBLIC_LAUNCH_CALL_URL=https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi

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
