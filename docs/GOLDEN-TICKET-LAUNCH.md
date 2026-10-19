# Golden Ticket release

Prepared October 18, 2026. Publication of the page and opening entries are separate operations.

Public page: `https://serviceghost.ai/giveaway`.
Owner controls: `https://serviceghost.ai/dashboard/giveaway` using the existing Service Ghost login.

## Founder-approved launch terms

- Sponsor confirmed by Jason: **Jason Rashidnia**, presented by Service Ghost, **5411 Doc Pricher Rd., Plant City, FL 33565**.
- Jason confirmed the prize covers setup and the first month, in response to the question naming GHL, hosting, phone and AI usage. No mandatory paid continuation; no usage caps have been supplied or invented.
- Jason approved the linked full rules in chat on October 18: open October 18, 9 p.m. Eastern; close October 23, 9 p.m. Eastern or at 50 submissions; draw October 24, noon Eastern; adult US local-service owners/authorized representatives; one entry per person/business; 48-hour winner response; email-first notifications.
- Exact approved text is in `lib/giveaway/launch-draft.ts`. That historical filename is retained because it was the file linked for approval. Rules and fulfillment are approved; runtime message-delivery verification remains a separate gate.
- The proposed $1,000 promotional credit remains unapproved and is excluded from automated notices. SMS is off unless `GIVEAWAY_SMS_ENABLED=true`; enable only after real delivery and opt-out checks.

## Verified configuration

The authenticated Vercel CLI can access the project. The previous connector's 403 did not establish that production variables were missing. Production already has DATABASE_URL and GHL settings. Its GHL token passed a read-only location request for Service Ghost (`NYmYVqVZwVYD1f0hE3Qa`) on October 18. A new sensitive GIVEAWAY_TOKEN_SECRET was provisioned for production.

The giveaway patch is based on current production main `1b67ef9`, preserving current homepage, scorecards and pricing routes. It uses its campaign-specific approved prize name instead of restoring obsolete global offer code.

## Deployment setup

`/api/giveaway/setup` requires the existing CRON_SECRET bearer credential for every request. It supports the fixed additive migration, the exact founder-approved configuration, two fixed TEST ONLY emails to the previously verified owner contact, and atomic activation after an operator confirms receipt. It cannot accept SQL, arbitrary terms or recipients, select a winner or publish a winner. GET reports database, GHL and receipt-secret readiness without personal records or credentials.

Use `scripts/giveaway-release-check.ts` with a secure environment file to initialize and verify a deployment. `--initialize` creates storage; `--configure` saves the approved rules in draft; `--test-email` sends the two fixed owner tests once. Inspect actual delivery before `--activate`, which asserts operator verification and opens/schedules entry under the exact approved rules. Never paste secrets into chat, command arguments, logs or git. Activation, terms comparison, and approval recording share the campaign row lock.

The cron handler is configured for GET. Provider uncertainty is reconciled by an operator before retry, preventing an automatic duplicate after a timeout. Winner and alternate acceptance remain explicit owner controls.

## Verification

- Isolated PostgreSQL regression suite: 46 tests passed, including setup authorization, atomic activation races, recipient restrictions and idempotent diagnostics. GHL mocked; no real entrant messages.
- Production build passed on October 18 after integration onto current main.
- Browser QA passed actual form submission, database persistence, private receipt, opt-ins off by default, UTM storage, 320/390px overflow checks and the campaign sharing-image URL. It uses a separate local-only database and synthetic `example.test` entries, never application storage or actual sends.
- Public campaign is separate from the marketing shell. ELU is absent and PostHog is excluded, protecting receipt URLs and form data. UTM attribution persists with the entry without depending on Referer headers.
- Campaign remains noindex and outside the indexable sitemap. Existing site routes, pricing, robots, canonical policy and account login are preserved. No invented testimonials or entrants.

## Drawing-day operation

At `/dashboard/giveaway`, review entries against the published eligibility rules, freeze the eligible pool after the entry deadline, and select the potential winner no earlier than the published drawing time. Verify eligibility and acceptance, then publish the winner's agreed display name. Publication queues one result email per entrant through GHL. Sales fit and marketing consent must not influence eligibility or random selection. The drawing is an owner action, not an unattended scheduled draw.

## Sources for final rules review

- [FTC contests and sweepstakes guidance](https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business): free entry and accurate disclosures; state requirements require review.
- [Vercel cron documentation](https://vercel.com/docs/cron-jobs): scheduled requests use GET and UTC schedules.

This file records setup, not a legal opinion or an assertion that entries are open.
