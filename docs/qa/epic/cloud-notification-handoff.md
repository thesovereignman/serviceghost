# Cloud notification verification — November 12, 2026

## Actual owner receipt: NOT VERIFIED

No live notification test was sent. The cloud Vercel connector returned 403 for environment metadata on project `prj_2aKaMyHBLmuyMEyPoNxcg0SqPK71`, team `team_qM43MlOdY6fS2z9TVVFPPdA6`. This cloud has no email-provider variables, Vercel token, installed Vercel CLI or standard Vercel CLI credential file. Historical Gmail messages do not establish fresh receipt. Configure authorized cloud access through secret settings, never chat or git. No production settings were changed.

Once access is available, load only needed email configuration into memory, assert `LEAD_NOTIFY_EMAIL` is `jason@coolestcompanyever.com`, and call only `notifyNewLead` with a clearly labeled TEST fixture and unique name. Record the exact generated subject before the single send, then search Gmail `in:anywhere to:jason@coolestcompanyever.com subject:"<exact subject>"` and inspect the matching message timestamp and body. Provider acceptance is not inbox proof. Do not rerun on an uncertain result without checking Gmail first. Do not call submitAssessment, confirmation email, DB, CRM or autoflow for this test.

## Existing webhook contract (read-only inspection)

`lib/leads/scorecard-form-alert.ts` POSTs JSON `{name,email,company,filledAt,rowId}` to `SCORECARD_FORM_ALERT_WEBHOOK_URL`. Authorization is the exact `SCORECARD_FORM_ALERT_SECRET`, without an added Bearer prefix. `filledAt` contains ISO and Los Angeles time; timeout is three seconds. Missing URL skips, and failures have no durable retry or delivery record. Website, phone, trade and campaign are absent. The receiver has not been identified as the Grok Scorecard bot.

The draft change awaits the webhook promise inside Next `after`, allowing the cloud invocation to remain alive for the bounded attempt. Mocked regression tests hold the promise open and reject it. This does not establish remote receipt, durable execution or bot activation.

## Concrete activation review still required

Before sending any webhook test or changing configuration, verify the receiver owner, endpoint contract, cloud worker execution and idempotency by persisted lead UUID (`rowId`). Obtain a receiver-supported schema for website, phone, trade and campaign before changing the payload. Confirm how jobs are acknowledged, tracked, retried and deduplicated against the separate existing xAI scorecard autoflow. Prepare a receiver-specific implementation only after that evidence is available. Do not silently activate two scan paths.

No webhook POST, paid scan, prospect message, merge, deployment, DNS change or Grok setting change was performed. The existing branch deployment exclusion remains in place.

## Cloud validation

28 targeted tests passed across the assessment action and webhook suites; changed-file ESLint, TypeScript typecheck and `git diff --check` passed. All integration calls in these tests were mocked.
