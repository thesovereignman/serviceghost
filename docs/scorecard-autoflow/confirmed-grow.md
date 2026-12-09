# Confirmed Grow requests from jason.report and the serviceghost.ai assessment

Grow and Both results offer a Growth preview. Service Ghost sends the confirmation email and the finished preview. Grok receives only the business website and an opaque job ID. The request grants permission to deliver this scorecard. It does not enroll the owner in marketing.

## Release

1. Apply `db/migrations/0007_grow_opt_in_delivery.sql` and then `db/migrations/confirmed-grow-scorecards.sql` to the Service Ghost database, both before the deploy that contains this code (the confirm path writes the new columns). Deploy the backend with `SCORECARD_GROW_ENABLED` unset.
2. Set the dedicated routine’s webhook URL and complete Authorization header in Service Ghost's sensitive Production variables `SCORECARD_GROW_WEBHOOK_URL` and `SCORECARD_GROW_WEBHOOK_SECRET`. The routine is named **jason.report confirmed Grow scorecard**. The existing form-fill alert has a different webhook.
3. Check the existing transactional sender, suppression checks, cron secret, and Turnstile configuration. The production widget must allow `jason.report`. The browser submits directly to `https://serviceghost.ai/api/jason-grow`.
4. Install the evidence-based builder from this revision on the paused Grok routine, then run the two offline packets below to verify its checkout. After approval for paid research and production use, resume the dedicated routine, set `SCORECARD_GROW_ENABLED=true`, and redeploy Service Ghost. Release the jason.report form when the backend is ready. Disabling the flag and redeploying pauses intake, dispatch and preview mail. Queued work remains in PostgreSQL.
5. For an approved live test, use an owner-controlled website and inbox. Open the emailed link first and verify zero jobs. Press **Confirm my email**, verify one job after a repeat, then follow the same job through Grok, publication and the inbox.

## Both forms, limits and notices

With `SCORECARD_GROW_ENABLED=true` in production, confirming either form queues the same `sg_grow_scorecard_jobs` row, keyed by the lead UUID: the jason.report Grow form (`source='jason-report-grow'`) and the serviceghost.ai assessment (`source='assessment'`). The routine payload is unchanged for both. With the flag off, the assessment keeps its legacy confirm path. `SCORECARD_AUTOFLOW_ENABLED` and `/api/scorecard/job` are not used by this lane.

Each confirm takes one advisory lock and decides in the same transaction:

- `host_30d`: a non-skipped job for the same business host (lowercased, `www.` removed) was created in the last 30 days, from either form and any email.
- `daily_cap`: `SCORECARD_GROW_DAILY_CAP` (default 5) non-skipped jobs were already created since midnight America/Los_Angeles.

A request over a limit is stored with `state='skipped'` and its `skip_reason`. It is never dispatched, the prospect sees "Jason has your request and will look at it personally", and no build is promised.

The drain cron then sends, once per job:

1. An internal alert to `LEAD_NOTIFY_EMAIL` for every request, including skipped ones. It shows the source, business host, outcome, the masked contact (`j***@domain`) and the job ID. The existing form-fill alert is unchanged.
2. For queued jobs only, a plain "we're building it" email to the confirmed owner, signed Jason Rashidnia with the postal footer. It has no price, link or delivery time beyond "after Jason reviews it". It replaces the assessment's legacy "on its way" receipt so the prospect gets one email, not two.

Lane email goes through the verified SES transactional sender (`SES_FROM_EMAIL`) when SES is configured. Resend is a fallback only when SES is not configured, and `onboarding@resend.dev` is refused in production. The drain response includes `growNotices` and `growStuck` (accepted jobs without a delivered preview after 24 hours).

## Job and publication

The five-minute Service Ghost cron posts `{"type":"jason.report.grow.confirmed","job_id":"<uuid>","website":"https://<business-host>"}` to the dedicated Grok routine. Retries use the same ID. The bot researches public Growth signals, builds the teaser and full report, and prepares artifacts for review. Record inaccessible sources in the report. Obtain separate owner permission for any calls or test inquiries.

### Build from the confirmed business’s evidence

The routine collects a new packet for the job. Bind its `business.host` to the authenticated webhook’s website and its `jobId` to the webhook’s `job_id`. Record the report’s as-of date. Each observation needs a matching local source record, a capture date, a source type and a SHA-256 of the record bytes. Include a factual `extract` and a `provenance` list in that record. For a confirmed job, each provenance entry names the job’s original private capture under `captures/` in the packet directory and its SHA-256. The builder verifies those bytes before proposing a publication receipt. Use a neutral capture identifier and redacted, business-level observations. Keep customer names, contact details and individual inquiry records out of report findings.

A report can use a signed-out Maps result, a completed answer to a local buyer question or a business’s own response logs. Preserve the query, market, date and sample size where relevant. Mark inaccessible sources unavailable. A failed fetch, an empty inbox sample or a missing Google listing field cannot establish a failed business practice.

Invoke the repository builder with the authenticated event, the packet, a separate teaser UUID and a new output directory. This writes files for review. The command makes no network requests.

```sh
node lib/scorecard/grow-builder/confirmed-job.mjs event.json evidence.json "$TEASER_UUID" output
```

The builder calculates each check from typed observations. It leaves unavailable or conflicting measurements unscored and reports the number of checks and weight assessed. The headline percentage is earned points divided by the available points for that business. With zero assessed points, the report has no numeric score. A working intake form supplies evidence of an inquiry path. A dated first-party inquiry sample is required to score what happened after an inquiry.

Reproduce the two archival examples offline from the repository root using Node 24 and a new output directory:

```sh
node lib/scorecard/grow-builder/cli.mjs --out /tmp/grow-comparison \
  --business advancedproptech.com tests/fixtures/grow-builder/advanced-prop-tech/pack.json \
  --business nobullshitmarketing.com tests/fixtures/grow-builder/no-bullshit-marketing/pack.json
```

Open `index.html` from that directory for the comparison. The individual reports link to their own dated evidence. The archival packets have no confirmed job ID and are for offline review.

A Protect request leads to [a Protect demo](https://jason.report/contact/#protect-demo). A Grow report does not infer how the team handles suspicious outside requests.

In the reviewed artifact PR, register the teaser in the existing static page and slug maps. Add the job ID to `lib/scorecard/grow-preview-publications.ts` with the business host, teaser UUID, title, numeric score and SHA-256 of the final source HTML. The teaser must contain the matching `sg-grow-preview` marker, title and visible score. Use a manual inquiry CTA by default. A dedicated, owner-approved Stripe link also requires its exact URL as `approvedCheckoutUrl`. The paid full report follows its existing review and release process.

## Verification

A confirmed lead and one queue row establish inbox confirmation. A webhook acknowledgment establishes transport acceptance. The published teaser must match the reviewed artifact at its canonical production URL before Service Ghost will email it. A stored mail provider ID establishes that the provider accepted the message. Check the receiving inbox or provider delivery record for actual delivery.

If acknowledgment is lost, the dispatcher retries with the same job ID. If the provider's mail idempotency window has elapsed with an ambiguous result, reconcile the original provider record before resending. Suppression or a changed inbox stops delivery. Keep the request ID and status when investigating. Never log the confirmation link, authorization header, or email body.
