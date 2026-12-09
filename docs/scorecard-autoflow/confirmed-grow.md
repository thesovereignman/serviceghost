# Confirmed Grow requests from jason.report

Grow and Both results offer a Growth preview. Service Ghost sends the confirmation email and the finished preview. Grok receives only the business website and an opaque job ID. The request grants permission to deliver this scorecard. It does not enroll the owner in marketing.

## Release

1. Apply `db/migrations/0007_grow_opt_in_delivery.sql` and then `db/migrations/confirmed-grow-scorecards.sql` to the Service Ghost database. Deploy the backend with `SCORECARD_GROW_ENABLED` unset.
2. Set the dedicated routine’s webhook URL and complete Authorization header in Service Ghost's sensitive Production variables `SCORECARD_GROW_WEBHOOK_URL` and `SCORECARD_GROW_WEBHOOK_SECRET`. The routine is named **jason.report confirmed Grow scorecard**. The existing form-fill alert has a different webhook.
3. Check the existing transactional sender, suppression checks, cron secret, and Turnstile configuration. The production widget must allow `jason.report`. The browser submits directly to `https://serviceghost.ai/api/jason-grow`.
4. Confirm the installed Grok builder can produce independent reports from two different businesses’ evidence. The original handoff contains a per-business renderer. A successful build of its archived example tests rendering only. After approval for paid research and production use, resume the dedicated routine, set `SCORECARD_GROW_ENABLED=true`, and redeploy Service Ghost. Release the jason.report form when the backend is ready. Disabling the flag and redeploying pauses intake, dispatch and preview mail. Queued work remains in PostgreSQL.
5. For an approved live test, use an owner-controlled website and inbox. Open the emailed link first and verify zero jobs. Press **Confirm my email**, verify one job after a repeat, then follow the same job through Grok, publication and the inbox.

## Job and publication

The five-minute Service Ghost cron posts `{"type":"jason.report.grow.confirmed","job_id":"<uuid>","website":"https://<business-host>"}` to the dedicated Grok routine. Retries use the same ID. The bot researches public Growth signals, builds the teaser and full report, and prepares artifacts for review. Record inaccessible sources in the report. Obtain separate owner permission for any calls or test inquiries.

In the reviewed artifact PR, register the teaser in the existing static page and slug maps. Add the job ID to `lib/scorecard/grow-preview-publications.ts` with the business host, teaser UUID, title, numeric score and SHA-256 of the final source HTML. The teaser must contain the matching `sg-grow-preview` marker, title and visible score. Use a manual inquiry CTA by default. A dedicated, owner-approved Stripe link also requires its exact URL as `approvedCheckoutUrl`. The paid full report follows its existing review and release process.

## Verification

A confirmed lead and one queue row establish inbox confirmation. A webhook acknowledgment establishes transport acceptance. The published teaser must match the reviewed artifact at its canonical production URL before Service Ghost will email it. A stored mail provider ID establishes that the provider accepted the message. Check the receiving inbox or provider delivery record for actual delivery.

If acknowledgment is lost, the dispatcher retries with the same job ID. If the provider's mail idempotency window has elapsed with an ambiguous result, reconcile the original provider record before resending. Suppression or a changed inbox stops delivery. Keep the request ID and status when investigating. Never log the confirmation link, authorization header, or email body.
