# Assessment configuration and activation

Code lives on `codex/business-leak-scorecard`. This document does not mean it is deployed or sending.

## Required application settings

| Setting | Purpose |
|---|---|
| `DATABASE_URL_POOLED` or `DATABASE_URL` | Existing application Postgres, after additive migration 0010 and any later assessment migrations |
| `SG_ASSESSMENT_TOKEN_SECRET` | At least 32 random characters, generated in the deployment secret manager; never commit or paste into chat |
| `SG_ASSESSMENT_PUBLIC_ORIGIN` | `https://serviceghost.ai`; all private email links are restricted to this origin |
| `SG_OPERATOR_TENANT_ID` | Existing Service Ghost operator workspace UUID; requires invited operator membership and MFA |
| `CRON_SECRET` | Authentication for the recurring worker endpoint |
| `SG_ASSESSMENT_INTAKE_ENABLED` | Default off. Enable only after the live intake-to-email acceptance test passes |
| `NEXT_PUBLIC_ASSESSMENT_TURNSTILE_SITE_KEY` and `SG_ASSESSMENT_TURNSTILE_SECRET` | Public form abuse protection; server verifies action, hostname and one-time response before accepting intake |
| `ASSESSMENT_CALENDAR_URL` | The confirmed GHL sales-calendar URL for this free assessment |
| `ASSESSMENT_CALENDAR_VERIFIED` | `true` only after confirming the calendar is 30 minutes and a real booking reaches this application |
| `SG_ASSESSMENT_GHL_LOCATION_ID` | Service Ghost's sales location, never a customer-owned location |
| `SG_ASSESSMENT_GHL_CALENDAR_ID` | The selected free Growth Assessment calendar |
| `SG_ASSESSMENT_GHL_SYNC_ENABLED` | Default off; enables a separate, durable contact-matching job |
| `SG_ASSESSMENT_GHL_EMAIL_DEDUP_VERIFIED` | Enable after verifying the sales location prevents duplicate contacts and matches by email |
| `SG_ASSESSMENT_GHL_EMAIL_WORKFLOWS_DISABLED` | Enable only after verifying contact creation cannot trigger GHL email workflows |
| `GHL_PIT_TOKEN` and `GHL_LOCATION_ID` | Restricted sales-location contact access; location must match the assessment location |
| `SG_ASSESSMENT_REPLY_TO` | Monitored mailbox, initially `hello@serviceghost.ai`; verify delivery and reply capture |
| `SG_ASSESSMENT_REPLY_WEBHOOK_SECRET` | Shared only with the monitored-mailbox receipt bridge; at least 32 random characters |
| `SG_ASSESSMENT_SES_QUEUE_URL` | Output from `infrastructure/assessment/email-events.json` |
| `SG_ASSESSMENT_SES_DLQ_URL` | Dead-letter queue URL from the same stack; unread events pause sending |
| `SG_ASSESSMENT_EMAIL_ENABLED` | Default off. Enable only after end-to-end delivery, suppression, and private-link checks |
| `SG_ASSESSMENT_REMINDERS_ENABLED` | Separate default-off switch. Requires double opt-in, booking mapping, reply receipt feed and unsubscribe verification |
| `SG_ASSESSMENT_RENDER_ENABLED` | Opt-in rendered mobile checks; requires a deployable Playwright browser runtime and bounded network interception |
| `SG_ASSESSMENT_PAGESPEED_ENABLED` and `PAGESPEED_API_KEY` | Optional single mobile performance measurement; absence stays unknown |

AWS sender credentials must come from a restricted runtime identity. The developer Toolkit's read-only user is intentionally unable to send. Do not copy the root browser session or long-lived keys into this app.

Mail contract is fixed to us-west-2, tenant `service-ghost`, transactional stream `sg-tx` / `tx.serviceghostmail.com`, promotional reminder stream `sg-news` / `news.serviceghostmail.com`, with `campaign_id=sg-business-leak-v1`, brand, stream, case, outbox, and message-kind tags. No GHL email-sending API exists in this workflow. Resend remains available for unrelated internal notifications; the legacy prospect Resend sender is disabled.

## External connections still need a real acceptance test

1. Deploy the additive database migration to a staging database first. Back up production and review migration SQL before production application.
2. Deploy the application to a private preview with email switches off. Configure existing invitation-based operator access and MFA.
3. Deploy `email-events.json` in us-west-2. This adds SQS subscriptions to the existing bounce/complaint/delivery topics, preserves email-alert subscriptions, and adds a dead-letter alarm to the existing reputation topic. It does not alter DNS or send mail.
4. Give the runtime identity scoped `ses:SendEmail` access to the Service Ghost tenant, sending identities/configuration sets, `sqs:ReceiveMessage` and `sqs:DeleteMessage` on the assessment queue, and `sqs:GetQueueAttributes` on both the assessment and dead-letter queues. Validate the exact runtime trust policy against the selected host before deploying a role. Use federation/short-lived credentials supported by that host.
5. Configure verified GHL `AppointmentCreate`, `AppointmentUpdate`, and `AppointmentDelete` callbacks to `/api/assessment/events/ghl`. The adapter verifies raw-body `X-GHL-Signature` using Ed25519 and checks location/calendar. Old RSA signatures are not accepted. Bind the correct contact ID to the assessment; ambiguous mappings go to review.
6. Verify the existing Reply-To inbox actually receives replies. Connect a mailbox receipt bridge to `/api/assessment/events/reply`. It sends only event ID, occurred-at timestamp, and the original SES message ID derived from reply headers. Sign the raw body as HMAC-SHA256 of `<Unix milliseconds>.<raw body>`, with `x-sg-timestamp` and `x-sg-signature`. The bridge must verify its own mailbox webhook, ignore auto-replies as appropriate, and never guess a case from an email address alone. This repository supplies the receipt endpoint, not an installed mailbox-provider connector. No website MX changes are necessary.
7. Schedule the authenticated assessment sweep after a successful deployment. Do not depend on an in-request background callback for eventual processing. The endpoint requests a 150-second runtime; verify the hosting plan supports it and the intended schedule. No live schedule has been registered by this build.
8. Test SES mailbox simulator outcomes and one explicitly authorized real inbox end-to-end. No test email has been sent by this build. Verify private report, calendar duration, booking, reply, consent, and unsubscribe behavior before enabling reminders.

## Operating rules

- Provider acceptance is not delivery. A unique outbox intent stores the SES ID. A timeout or expired send lease becomes uncertain and cannot be blindly retried.
- Reconcile a lost response through the signed/queue-trusted SES event and its outbox tag. Hold an unresolved send for operator investigation.
- Permanent bounces, complaints, and opt-outs suppress automatic mail. Late deliveries never remove suppression. SES owns delivery retries after acceptance.
- Email dispatch requires a successful bounded queue drain, with no visible, in-flight, delayed or dead-letter backlog. Queue counts are approximate, so this is a conservative protection, not a claim of atomic ordering across AWS and Postgres. Investigate and reconcile quarantined events before resuming.
- Anonymous intake returns a website-only preview. Questionnaire answers, confirmed booking state and released plans are available only through the separate owner token sent by email. Do not merge these credentials or return the owner token to the submitter.
- Intake has atomic limits of 100 requests/day globally, five/domain/day, and three/recipient/day. Turnstile complements those budgets; deploy host-level request limits before paid or public traffic. A capacity limit is not protection against a determined denial-of-service attack.
- Verified bookings with ambiguous case attribution still stop reminders for all matching recipients. Attribution remains in the operator review queue.
- Two reminders are optional, separately confirmed, due two and five days after the teaser was accepted. Booking, reply, opt-out, and suppression cancel them. Late confirmation does not cause a reminder burst.
- The scorecard score is public website evidence only. Any unknown required check withholds the /100 total. Healthy findings are valid; never manufacture three leaks.
- Logs and error tracking must redact private URL tokens, recipient email addresses and webhook bodies. Disable CDN caching and third-party analytics on private result/confirmation/unsubscribe pages.
- Browser rendering must run with the collector's network interception intact. If the hosting platform cannot support it, keep that switch off and report those checks as unknown.

## Five technical pilot cases

1. Healthy website: supported strengths; no manufactured three-leak result.
2. Inaccessible or non-business URL: exception queue; no fabricated score or email.
3. Double submit + concurrent workers + lost SES response: one case/intent, no duplicate resend; event can reconcile uncertainty.
4. Booking, reply, unsubscribe, complaint, and permanent bounce before reminders: no subsequent reminder; stale/duplicate events do not undo suppression.
5. Healthy completed measurement + released plan: protected links, explicit operator approval, accurate owner/effort/measure/assumptions and 30-day sequence.

## Official integration references

- [AWS Toolkit setup](https://raw.githubusercontent.com/aws/agent-toolkit-for-aws/refs/heads/main/setup-instructions/setup.md)
- [AWS login through console credentials](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sign-in.html)
- [AWS MCP IAM behavior](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/security_iam_service-with-iam.html)
- [SES SendEmail API](https://docs.aws.amazon.com/ses/latest/APIReference-V2/API_SendEmail.html)
- [HighLevel webhook verification](https://marketplace.gohighlevel.com/docs/webhook/WebhookIntegrationGuide/)
- [HighLevel appointment payload](https://marketplace.gohighlevel.com/docs/webhook/AppointmentCreate/)
