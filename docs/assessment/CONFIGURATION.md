# Assessment configuration and activation

Code lives on `feat/business-leak-funnel`: Codex's funnel (1ae2369) integrated onto origin/main with the founder decisions below. This document does not mean it is deployed or sending.

## Phase 1 as integrated (founder decisions)

- **Names (D1):** the free automatic teaser is the **Business Leak Scorecard**; the free 30-minute call and reviewed plan is the **Growth Assessment**. Both render from `OFFER.scorecard` in `lib/commerce/offer.ts`. PostHog keys stay `assessment_started` / `assessment_submitted` and offer `job-leak-scorecard`.
- **Homepage and `/book` (D3):** main's Job Capture homepage stays. The scorecard form lives in the homepage `#scan` section (and hero) and on `/assessment`. `/book` and `/book?intent=job-capture` are the 15-minute Launch Call; `/book?intent=assessment` is the free 30-minute Growth Assessment panel.
- **Page-level gate (B5):** until `isAssessmentIntakeReady()` passes, those pages render main's live form and action (lead, internal alert, owner confirmation, sales-CRM sync). Once ready, they render the durable intake, which alerts Jason after commit and never sends the legacy confirmation or the tag-writing CRM sync.
- **Calendar (D4):** a dedicated 30-minute GHL calendar, never the Launch Call calendar. `getAssessmentCalendarUrl()` accepts only an HTTPS `/widget/booking/<id>` URL on a host in `ASSESSMENT_CALENDAR_HOSTS` (`api.leadconnectorhq.com`, `link.serviceghost.co`), requires `<id>` to equal `SG_ASSESSMENT_GHL_CALENDAR_ID`, and refuses the Launch Call ID (`eoNaOAb4piFQtpRhoXsi`, or the ID in `NEXT_PUBLIC_LAUNCH_CALL_URL`) on every host, since GHL serves the same ID on both. The `/widget/bookings/<slug>` form is refused because it carries no checkable ID. Covered by `lib/marketing/urls.test.ts`.
- **Switch changes need a redeploy.** `/` and `/assessment` are statically rendered, so the page-level gate is evaluated at build time. After changing any `SG_ASSESSMENT_*`, calendar or Turnstile variable, redeploy. The durable action re-checks readiness at runtime and falls back to the legacy capture if the switches were turned off under an old page, so no lead is lost in between.
- **Scope (D7):** Phase 1 only. Every `SG_ASSESSMENT_*` switch defaults off; reminders stay off and the reminder checkbox is hidden while they are.
- **Database:** migrations `0001_operator_identity`, `0002_business_assessment`, `0003_rls_lockdown`, `0004_story_only_leaks` (production's known drift: RLS, the seeded story columns, constraint names) `0005_email_guard` (the email send log and suppression list) and `0006_intake_limits` (marketing-only opt-outs and the public-form intake counters) on top of main's `0000_flowery_ultragirl`. Apply them only through `docs/db/PRODUCTION-MIGRATION-RUNBOOK.md` with `npm run db:migrate` (the guarded runner); `drizzle-kit push`/`migrate` refuse non-local hosts.

## Required application settings

| Setting | Purpose |
|---|---|
| `DATABASE_URL_POOLED` or `DATABASE_URL` | Existing application Postgres, after migrations 0001–0007 are applied with the production runbook (0002 depends on 0001's `platform_users`) |
| `SG_ASSESSMENT_TOKEN_SECRET` | At least 32 random characters, generated in the deployment secret manager; never commit or paste into chat |
| `SG_ASSESSMENT_PUBLIC_ORIGIN` | `https://serviceghost.ai`; all private email links are restricted to this origin |
| `SG_PLATFORM_ENABLED`, `SG_PLATFORM_URL`, `SG_AUTH_SECRET` | Private operator portal (`/portal`): invite-only magic link on the SES transactional stream, then authenticator MFA |
| `SG_OPERATOR_TENANT_ID` | Service Ghost operator workspace UUID (runbook section 8); requires an `sg_operator` membership and MFA |
| `CRON_SECRET` | Authentication for the recurring worker endpoint |
| `SG_ASSESSMENT_INTAKE_ENABLED` | Default off. Enable only after the live intake-to-email acceptance test passes |
| `NEXT_PUBLIC_ASSESSMENT_TURNSTILE_SITE_KEY` and `SG_ASSESSMENT_TURNSTILE_SECRET_KEY` | Public form abuse protection; server verifies action, hostname and one-time response before accepting intake. **Also needed by the live legacy `/assessment` and hero forms** (with `SG_ASSESSMENT_PUBLIC_ORIGIN`): their owner confirmation is sent only after a passed challenge (SES-RULES P6). Until both keys are set, those forms still save the lead, alert staff and sync the CRM, but send no owner confirmation |
| `ASSESSMENT_CALENDAR_URL` | The dedicated 30-minute Growth Assessment calendar widget URL, `https://api.leadconnectorhq.com/widget/booking/<id>` (or the same `<id>` on `link.serviceghost.co`); never the Launch Call calendar |
| `ASSESSMENT_CALENDAR_VERIFIED` | `true` only after confirming the calendar is 30 minutes and a real booking reaches this application |
| `SG_ASSESSMENT_GHL_LOCATION_ID` | Service Ghost's sales location, never a customer-owned location |
| `SG_ASSESSMENT_GHL_CALENDAR_ID` | Required. The Growth Assessment calendar ID; must equal the `<id>` in `ASSESSMENT_CALENDAR_URL`, or the calendar (and therefore the intake) stays off. Booking events are matched on this ID |
| `SG_ASSESSMENT_GHL_SYNC_ENABLED` | Default off; enables a separate, durable contact-matching job |
| `SG_ASSESSMENT_GHL_EMAIL_DEDUP_VERIFIED` | Enable after verifying the sales location prevents duplicate contacts and matches by email |
| `SG_ASSESSMENT_GHL_EMAIL_WORKFLOWS_DISABLED` | Enable only after verifying contact creation cannot trigger GHL email workflows |
| `GHL_PIT_TOKEN` and `GHL_LOCATION_ID` | Restricted sales-location contact access; location must match the assessment location |
| `SES_REPLY_TO` | Reply-To for assessment email (replaces `SG_ASSESSMENT_REPLY_TO`). A mailbox proven to receive mail; `hello@serviceghost.ai` has no MX today (SES-RULES §7 row 3). Assessment email is refused while it is unset, so the production intake stays closed (`isAssessmentIntakeReady()`). The private pages invite a reply ("reply to that email for help") only while it is set, and say a reply stops reminders only when `SG_ASSESSMENT_REPLY_WEBHOOK_SECRET` is set too (F4, P9) |
| `SG_SENDER_POSTAL_ADDRESS` | The founder's postal address for commercial mail (C1): street address, USPS PO box or registered CMRA mailbox. Never invented. The teaser carries the Growth Assessment CTA, so the guard refuses it (`postal_address_missing`) while this is unset, and the production intake stays closed. The legacy form confirmation then goes out purely transactional, without its Launch Call CTA |
| `SG_EMAIL_LINK_SECRET` | 32+ random characters. Signs the brand-wide "stop all email" links (`/email/unsubscribe/…`, `lib/email/opt-out.ts`). The legacy confirmation carries its Launch Call CTA only when this and `SG_SENDER_POSTAL_ADDRESS` are both set. Keep it stable: rotating it breaks links already sent (U4 needs them to work for 30 days, 60 for Canada) |
| `SG_EMAIL_HASH_SECRET` | **Required in production before merge**, 32+ random characters, Production and Preview scope. Keys every recipient and domain hash the app stores (`email_sends`, `email_suppressions`, `email_marketing_opt_outs`, `intake_attempts`; `lib/email/hash.ts`), so they cannot be reversed from a candidate address. Unset in production, the guard refuses every send (`email_hash_unavailable`): owner confirmations, sign-in links and Path A stop, and staff alerts arrive through the K3-a fallback with "[SES refused: email_hash_unavailable]" in the subject. **Never rotate it**: every stored suppression would stop matching. It also keys the client-IP hash when `SG_INTAKE_HASH_SECRET` is unset |
| `SG_INTAKE_HASH_SECRET` | Optional, 32+ random characters. Keys the client-IP hash behind the per-IP intake cap instead of `SG_EMAIL_HASH_SECRET`. With neither set, production stores no IP hash and skips the per-IP cap (an unkeyed IPv4 hash is as good as the address); development falls back to a SHA-256 salted with the UTC day |
| `SES_SENDING_DISABLED` | Kill switch: `true` stops every SES send (staff alerts then use the K3-a Resend fallback). Unset keeps sending on |
| `SES_FROM_LOCAL_PART` | Optional From local part on `tx.`/`news.serviceghostmail.com` (default `hello`; `noreply` forms are refused) |
| `AWS_ROLE_ARN` | IAM role for Vercel OIDC federation (K2). When set, the SES and SQS clients use short-lived role credentials instead of static keys |
| `SG_ASSESSMENT_REPLY_WEBHOOK_SECRET` | Shared only with the monitored-mailbox receipt bridge; at least 32 random characters |
| `SG_ASSESSMENT_SES_QUEUE_URL` | Output from `infrastructure/assessment/email-events.json`. **Production scope only** (P8): outside `VERCEL_ENV=production` the app refuses it, does not drain the queue and keeps assessment mail blocked, and the production intake stays closed. One queue serves production; a preview that drained it would take production's bounces and complaints |
| `SG_ASSESSMENT_SES_DLQ_URL` | Dead-letter queue URL from the same stack, Production scope only; any dead-lettered event pauses sending |
| `SG_ASSESSMENT_ALLOW_NONPROD_QUEUE` | Leave unset. `true` lets a non-production deployment use the queue URLs, only for a supervised test against a queue nobody else drains |
| `SG_ASSESSMENT_EMAIL_ENABLED` | Default off. Enable only after end-to-end delivery, suppression, and private-link checks |
| `SG_ASSESSMENT_REMINDERS_ENABLED` | Separate default-off switch. Requires double opt-in, booking mapping, reply receipt feed and unsubscribe verification |
| `SG_ASSESSMENT_RENDER_ENABLED` | Opt-in rendered mobile checks. Playwright is a dev/test dependency only (D6), so this stays off on Vercel and those checks stay unknown |
| `SG_ASSESSMENT_PAGESPEED_ENABLED` and `PAGESPEED_API_KEY` | Optional single mobile performance measurement; absence stays unknown |

AWS sender credentials must come from a restricted runtime identity. The developer Toolkit's read-only user is intentionally unable to send. Do not copy the root browser session or long-lived keys into this app.

Every email goes through `lib/email/guard.ts` and then `lib/email/ses.ts`, the only module that builds a `SendEmailCommand` (`lib/email/source-scan.test.ts` enforces it). Read `docs/email/SES-RULES.md` first. The guard takes the stream, subject and commercial class from the campaign registry mirror in `lib/email/campaigns.ts`, checks consent (the recipient's own case; reminders also need the confirmed double opt-in), the brand-wide `email_suppressions` list (and, for news mail only, the marketing-only opt-outs in `email_marketing_opt_outs`, migration 0006), the caps (50 a day for the whole brand, plus campaign, recipient, domain and per-intent limits) and the content (template subject, Privacy/Terms links, and on the teaser the postal address and the stop-all link), then records the send in `email_sends` (migration 0005). The transport is fixed to us-west-2, tenant `service-ghost`, `sg-tx` / `tx.serviceghostmail.com` for the teaser, consent and plan emails, and `sg-news` / `news.serviceghostmail.com` for reminders (paused in Phase 1), with `campaign_id` (`sg-business-leak-v1` or `sg-business-leak-reminders-v1`), brand, stream, case, outbox, message-kind and send tags, one SDK attempt and no fallback provider. The SES event consumer writes hard bounces and complaints for every Service Ghost campaign to `email_suppressions`, and the sweep drains the event queue whenever it is configured, even with every assessment switch off. An assessment "stop all" unsubscribe or operator suppression is brand-wide too; "only stop reminders" is brand-wide for news mail only. No GHL email-sending API exists in this workflow. The CRM job uses the strict email-only upsert in `lib/ghl/client.ts` (no tags, names or phones). main's other senders use the same path: the internal lead alert (guard, stream `internal`, K3-a Resend fallback to the staff allowlist only), the legacy owner confirmation (guard, no submitted text, no fallback; the Launch Call CTA only with the postal address and the stop-all link) and Path A (transport directly, founder decision 2026-09-25).

## Required checks before every merge

Nothing runs these automatically: the repository has no CI workflow and Vercel only runs `next build`. Run them by hand and paste the results into the PR.

1. `npm run test:all`: typecheck, `npm test` (offer, copy invariants, calendar and `/book` rules), `npm run test:email` (transport, guard, K3-a fallback, Path A, SES events, templates and the single-send-path source scan) and `npm run test:assessment`. Install Chromium first (`npx playwright install --with-deps chromium`); with `CI` or `SG_REQUIRE_BROWSER=1` set, a missing browser fails instead of skipping 3 rendering tests.
2. On a disposable cluster (`eval "$(PGBIN=<PostgreSQL 17 bin> scripts/platform-test-db.sh)"`; with only PostgreSQL 16 installed, `SG_TEST_ALLOW_OLD_PG=1` runs the suites on 16): `npm run test:platform:integration`, `npm run test:assessment:integration`, `npm run test:email:integration` and `npm run test:assessment:ui`, then `scripts/platform-test-db.sh stop "$SG_TEST_PG_SOCKET"` (removes only that cluster).
3. `npm run test:assessment:intake-ui`: the durable forms with the intake on (Cloudflare Turnstile test keys) and the single-load `/book` widget. Needs network access to Cloudflare and GHL.
4. `npm run build`.

## Before switching the intake on: stale public promises (P20)

With the intake on, the scorecard is sent automatically; a person reviews only exceptions and the 30-day plan. The pages below still promise a human-reviewed scan, a ranked fix list or a report "back within a day" whatever the switches say. Rewrite them (with the founder's approval of the copy) before `SG_ASSESSMENT_INTAKE_ENABLED` goes on. Legacy-only copy (main's `/assessment` page, `AssessmentForm`, the legacy hero form) disappears automatically when the intake is ready and is not listed.

| Where | Text |
|---|---|
| `components/marketing/footer.tsx:48` | `FooterSite` default tagline "Automated, human-reviewed, back within a day." (every page using the default; the durable `/assessment` page already passes its own) |
| `lib/seo/jsonld.ts:154` | `FLAGSHIP_OFFERS` scorecard description "Free human-reviewed scan … back within a day" (JSON-LD on `/` and `/pricing`) |
| `lib/seo/faqs.ts:17` | `PRICING_FAQS` "A human-reviewed scan … back within a day" |
| `lib/seo/pseo/markets.ts:401` | Market FAQ "(human-reviewed, back within a day)" on all `/markets/*` pages |
| `app/(marketing)/pricing/page.tsx:111,115,402` | "read by a person, back within a day", "Human review", "Ranked fix list", "Free, back within a day" |
| `app/(marketing)/how-it-works/page.tsx:27` | "We map site and phone gaps" |
| `components/marketing/vsl-player.tsx:196` | "Free · within a day · nothing to cancel" |
| `lib/og/outward-og-card.tsx:150`, `public/brand/og-card.svg:25` | "back within a day" on the OG card |

## External connections still need a real acceptance test

1. Apply migrations 0001–0007 with `docs/db/PRODUCTION-MIGRATION-RUNBOOK.md` (backup, read-only pre-flight, rehearsal on a schema-only restore, baseline row, guarded apply). Never `db:push` production.
2. Deploy the application to a private preview with email switches off. Configure existing invitation-based operator access and MFA.
3. Deploy `infrastructure/assessment/email-events.json` in us-west-2 (steps in `infrastructure/assessment/README.md`). This adds SQS subscriptions to the existing bounce/complaint/delivery topics, filtered on the message body to `mail.tags.brand = service-ghost`. It preserves the email-alert subscriptions and adds a dead-letter alarm to the existing reputation topic. It does not alter DNS or send mail.
4. Deploy `infrastructure/assessment/runtime-role.json` (same README). It creates the Vercel OIDC provider for team `coolcompany` (or reuses it) and the role `sg-vercel-production-runtime`, which only project `serviceghost` in production can assume. The role gets `ses:SendEmail` on the two sending identities and configuration sets with `ses:TenantName = service-ghost`, and receive/delete/change-visibility on the event queue plus `sqs:GetQueueAttributes` on both queues. Set `AWS_ROLE_ARN` and the two queue URLs on Vercel **Production only**, enable OIDC federation (team issuer), then retire the static AWS keys.
5. Configure verified GHL `AppointmentCreate`, `AppointmentUpdate`, and `AppointmentDelete` callbacks to `/api/assessment/events/ghl`. The adapter verifies raw-body `X-GHL-Signature` using Ed25519 and checks location/calendar. Old RSA signatures are not accepted. Bind the correct contact ID to the assessment; ambiguous mappings go to review.
6. Verify the existing Reply-To inbox actually receives replies. Connect a mailbox receipt bridge to `/api/assessment/events/reply`. It sends only event ID, occurred-at timestamp, and the original SES message ID derived from reply headers. Sign the raw body as HMAC-SHA256 of `<Unix milliseconds>.<raw body>`, with `x-sg-timestamp` and `x-sg-signature`. The bridge must verify its own mailbox webhook, ignore auto-replies as appropriate, and never guess a case from an email address alone. This repository supplies the receipt endpoint, not an installed mailbox-provider connector. No website MX changes are necessary.
7. The authenticated sweep is registered in `vercel.json` every 2 minutes with a 150-second `maxDuration`; Vercel sends `Authorization: Bearer $CRON_SECRET`. Verify the hosting plan allows that schedule and duration. While `SG_ASSESSMENT_INTAKE_ENABLED`, `SG_ASSESSMENT_EMAIL_ENABLED` and the verified GHL contact sync are all off, it returns `{ ok: true, skipped: 'assessment_disabled' }` without touching SQS or the database (`lib/assessment/sweep-gate.ts`), so it is harmless even before migrations 0001–0007 exist. Once `SG_ASSESSMENT_SES_QUEUE_URL` and `SG_ASSESSMENT_SES_DLQ_URL` are set, it drains the SES event queue even then, because bounces and complaints suppress recipients for every Service Ghost campaign; that needs migration 0005. Apply the migrations before switching anything on.
8. Test SES mailbox simulator outcomes and one explicitly authorized real inbox end-to-end. No test email has been sent by this build. Verify private report, calendar duration, booking, reply, consent, and unsubscribe behavior before enabling reminders.

## Operating rules

- Provider acceptance is not delivery. A unique outbox intent stores the SES ID. A lost SES response, or an expired send lease after the guard reserved the send in `email_sends`, becomes uncertain and cannot be blindly retried. An error before the guard reserved anything (so SES was never called) is failed, not uncertain (P15).
- A send refused for configuration (the `SES_SENDING_DISABLED` kill switch, missing AWS credentials, an unset `SES_REPLY_TO` or `SG_SENDER_POSTAL_ADDRESS`, an assessment or reminder switch turned off, the email tables not migrated, a link or calendar that does not match `SG_ASSESSMENT_PUBLIC_ORIGIN` / the verified calendar) is *blocked*: it stays queued, is tried again every 15 minutes without using one of its three attempts, and raises one `email_blocked` review event. It goes out by itself once the configuration is fixed.
- An operator can requeue an uncertain, failed or cancelled email from its card in `/portal/assessments/<id>` ("Requeue this email", with a note). The requeue resets the attempts, resolves that email's worker review events and is recorded as a `requeue_email` event with the operator, the note and the previous state. It is refused for a suppressed recipient, and for an email SES is known to have accepted (a provider message ID on the outbox row, or an accepted `email_sends` row). Requeue an uncertain email only after the SES events and the send log show it was not accepted. The send-time checks (suppression, case state, caps, the guard) still apply.
- Reconcile a lost response through the signed/queue-trusted SES event and its outbox tag. Hold an unresolved send for operator investigation.
- Permanent bounces, complaints, and opt-outs suppress automatic mail. Late deliveries never remove suppression. SES owns delivery retries after acceptance.
- Unsubscribes have two scopes (`lib/email/unsubscribe.ts`). "Stop all email from Service Ghost" (the visible link in every commercial email) suppresses the address for every campaign except sign-in links. "Only stop booking reminders", and the RFC 8058 one-click POST from the reminders' `List-Unsubscribe` header, stop reminders and other marketing (news) only; the requested scorecard and the reviewed plan still go out (R1). Hard bounces and complaints block everything. `/api/assessment/unsubscribe` and `/api/email/unsubscribe` accept the one-click body as `multipart/form-data` or `application/x-www-form-urlencoded`, need no cookie or login, and answer 200, never a redirect; a GET changes nothing and opens the preference page. Before reminders go live, confirm on a real delivered message that the DKIM `h=` tag covers both unsubscribe headers (U3).
- Email dispatch requires a successful bounded queue drain (`lib/assessment/event-drain.ts`, P7): every Service Ghost event read in that sweep was applied, the queue then read empty on a long poll or the drain caught up to messages less than two minutes old (the bounded staleness rule), and the dead-letter queue reports no messages. Messages that are not Service Ghost events (other brands on the shared topics, subscription notices, plain text, anything unparseable without a Service Ghost marker) are acknowledged and ignored, so they never reach the dead-letter queue and never hold dispatch (P6); a malformed Service Ghost event stays in the queue, is retried every sweep and after five reads is dead-lettered. The main queue's approximate counts are not used: they lag and count other brands' traffic. This is a conservative protection, not a claim of atomic ordering across AWS and Postgres; SES's tenant-level suppression list is the backstop. Investigate and reconcile dead-lettered events before resuming: the gate stays closed while the dead-letter queue has any message.
- An operator hold ("Hold for review", or "Not eligible" under "Set eligibility and re-score") lasts until "Approve existing result". Finishing or retrying the website collection saves the result but never lifts the hold, and never moves a booked (or later) case back to "scorecard ready" or queues its teaser automatically (P17). Approval sets the case ready, moves a case still at "requested" to "scorecard ready" (a later stage is kept), and requeues every email the hold cancelled, including a released plan. The reviewed plan email is sent whatever the case status, because releasing it is itself the operator's decision; a hold still cancels a plan that has not gone out (P16).
- Anonymous intake returns a website-only preview. Questionnaire answers, confirmed booking state and released plans are available only through the separate owner token sent by email. Do not merge these credentials or return the owner token to the submitter.
- The durable intake has atomic limits of 100 requests/day globally, five/website domain/day, and three/recipient/day. Both public forms (the durable intake and main's legacy form) also share `lib/intake/limits.ts` (migration 0006): five submissions per client IP per 24 hours (the IP is trusted only from Vercel's own headers, stored only as a keyed hash), five per registrable recipient domain per 24 hours (gmail.com and other large providers exempt), and on the legacy form a repeat from the same address within 24 hours saves the lead without a second alert, confirmation or CRM sync. Turnstile complements those budgets on the durable intake (the legacy form has none). A capacity limit is not protection against a determined denial-of-service attack: add the Vercel WAF rule below before paid or public traffic.
- Addresses are checked when the form collects them (P7): syntax, the role blocklist (postmaster, abuse, noc, hostmaster, webmaster, security), a disposable-domain list and an MX lookup with a timeout. A domain without MX is refused on the form. A failed or timed-out lookup is review, not accept: the durable intake holds the case for an operator (no automatic teaser); the legacy form saves the lead and alerts staff but sends no confirmation.
- Verified bookings with ambiguous case attribution still stop reminders for all matching recipients. Attribution remains in the operator review queue.
- Two reminders are optional, separately confirmed, due two and five days after the teaser was accepted. Booking, reply (once the reply bridge is connected), opt-out, and suppression cancel them. Late confirmation does not cause a reminder burst, and neither does an outage, a paused switch or a requeue: at send time a reminder more than 24 hours past its slot is cancelled (`stale_reminder`), and the worker takes the requested teaser, confirmation and plan before any reminder (R4).
- The scorecard score is public website evidence only. Any unknown required check withholds the /100 total. Healthy findings are valid; never manufacture three leaks.
- Logs and error tracking must redact private URL tokens, recipient email addresses and webhook bodies. Disable CDN caching and third-party analytics on private result/confirmation/unsubscribe pages.
- Browser rendering must run with the collector's network interception intact. If the hosting platform cannot support it, keep that switch off and report those checks as unknown.

## Revoking one case's private links (R10 stopgap)

The owner and preview links are HMAC tokens derived from `SG_ASSESSMENT_TOKEN_SECRET` and the case ID (`lib/assessment/access.ts`). They are deterministic, cannot be revoked one at a time, last 90 days and appear in URL paths, so they can end up in request logs. Until per-case revocable tokens exist (R10, Phase 2), revoke a leaked or misdirected link by expiring its case. This is a production write: the founder runs it by hand in the Supabase SQL editor, on the one case, after reading it back first.

```sql
-- 1. Read it back: exactly one row, the right business.
select id, website_url, token_expires_at from assessment_cases where id = '<case uuid>';
-- 2. Expire it.
update assessment_cases set token_expires_at = now() where id = '<case uuid>';
```

What that does, from the code:

- The result and preview links stop opening (`getAssessmentByToken`), and the questionnaire and the reminder confirmation stop accepting changes.
- Every email still queued for the case is cancelled at send time (`eligibility_changed`), because its links would not open. That includes a released plan.
- The unsubscribe link keeps working: unsubscribes never check the expiry.
- There is no undo short of setting `token_expires_at` back to a future time, which makes the same old links work again.

Do not rotate `SG_ASSESSMENT_TOKEN_SECRET` to revoke links. Validation compares stored hashes, so links already sent keep working, while every new email for an existing case would carry links that do not open.

## Host-level rate limit (Vercel WAF, recommended)

This branch does not configure Vercel. The founder adds this custom rule in the project's Firewall settings (or with `vercel firewall rules`) before the intake gets paid or public traffic. It sits in front of the app-side caps above.

| Field | Value |
|---|---|
| Name | `Scorecard form rate limit` |
| If | Request method **equals** `POST`, **and** request path **is any of** `/`, `/assessment` (the pages whose server actions submit the scorecard forms), **and** request header `next-action` **exists** |
| Then | **Rate limit**: fixed window, 60 seconds, 5 requests, keyed by **IP**; when exceeded, **Deny** (429) |

Add a second, looser rule for the unsubscribe endpoints only if abuse shows up: path **starts with** `/api/assessment/unsubscribe` or `/api/email/unsubscribe`, method `POST`, rate limit 30 per 60 seconds per IP, action **Deny**. Never **Challenge** them: mailbox providers send the RFC 8058 one-click POST without a browser and must get a 200.

Log a week of traffic with the rule in **Log** mode first if you are unsure about the threshold, then switch it to **Deny**.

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
