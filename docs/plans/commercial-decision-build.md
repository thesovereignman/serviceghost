# Service Ghost commercial decision system — execution ledger

Updated: 2026-09-17. Status: implementation in progress, not deployed.

## Product boundary

Founder direction expands the premium Service Ghost platform to local SMBs broadly, with vertical-aware delivery. Job Capture remains the acquisition wedge; client-owned GHL remains the client OS. This does not change public pricing or the current Job Capture offer. Premium pricing is unset pending pilot cost evidence.

The product helps an owner choose and review commercial decisions, rather than merely generate marketing. Revenue operations, market intelligence, customer/service mix, offers and search feed one managed weekly decision cadence. Wider company leadership, staffing and capital strategy belong to Company Arc.

Each decision includes dated attributed evidence, explicit assumptions, 2–3 options including doing nothing, bounded cost and owner time, capacity implications, reversibility, recommendation, uncertainty, what changes our view, accountable owner, success metric, review date and stop condition. Outcome reviews preserve forecasts versus actuals and teach a reusable lesson. A good result is not by itself proof of a good decision or causal attribution.

## Delivery checkpoints

- [x] Isolated OpenSEO source checkout and recorded upstream commit/license; not integrated or executed.
- [x] Restored four historical Okara research documents selectively from `origin/cursor/okara-competitive-research-3b16`; no branch merge. Crawl bodies/inventory not restored. Historical positioning and price claims are not current product canon.
- [ ] Tenant-scoped identity, memberships, invitation/magic-link login and staff MFA.
- [ ] Versioned business foundation with goals, unit economics, capacity and constraints.
- [ ] Persistent decision briefs, frozen approvals, execution journal and outcome reviews.
- [ ] Native private Launch Room interface; no demo customer metrics.
- [ ] Customer-scoped GHL revenue and search adapters, provenance and freshness.
- [ ] Durable sync/execution jobs, deduplication, retries and uncertain-outcome recovery.
- [ ] Weekly approval batch bound to exact assets, destinations, audience and budget.
- [ ] Billing/entitlements, spend caps, provider cost and human delivery time.
- [ ] Operator workload, account ownership and exception handling.
- [ ] Security tests, observability, recovery drill, staging and live verification.
- [ ] QuickFix controlled pilot with real approved connections; SG dogfood.

## Non-negotiable launch gates

No private data on public `/t/[slug]` pages. No SG sales-location credential fallback for customer work. No invented revenue, estimates presented as measurements, or default approvals. No publish/send/spend authority inferred from a recommendation. Approval of a decision is not approval of a particular asset or external execution. Require separate exact execution scope before automation.

Migration generation, local unit tests, a successful build, applied staging migrations and live operation are separate verification states. Preserve existing checkout changes. Alpha CANON is unavailable on this machine; implementation stays in the verified hot-code repository.

## Implemented checkpoint — 2026-09-17

- `lib/platform/decisions.ts`: strict evidence/option/review contracts; unique IDs, explicit do-nothing alternative, cost bounds, freshness and observation-date checks, content hashing, role policy, state transitions, optimistic revision checks, measurement-consistent outcome reviews.
- `db/schema.ts`, migrations `0001` and `0002`: private identity/session tables, memberships, decisions, append-only-through-repository versions/events, composite tenant foreign keys and persistent rate-limit storage.
- `lib/platform/decision-repository.ts`: transactional tenant-scoped reads/writes, membership recheck, row locks, immutable revision creation, exact-version/hash approvals, execution journal and review validation. No publish/send/spend side effects.
- `lib/platform/auth.ts`, `/api/platform-auth`: invitation-only existing-account magic links; 15-minute hashed single-use tokens; isolated cookies; no password signup; DB rate limits; verified sender required; exact-origin mutation checks. No invitations or real emails sent.
- `/portal`: feature-flagged native paper/ink/madder Launch Room, magic-link request screen, account workspaces and read-only decision journal. No seed metrics. Marketing analytics excluded from platform routes. **Entry/edit/approval/review UI is not yet implemented.**
- Operator data access fails closed until per-session MFA step-up is implemented. The 2FA plugin/schema alone is not counted as verified operator MFA.
- Better Auth pinned `1.6.22`; Drizzle updated to compatible `0.45.2`; Next and eslint-config-next security update to `16.3.5`; `server-only` added. Upstream OpenSEO excluded from lint.

### Verification

- TypeScript and targeted ESLint: passed.
- Unit/offer regression suite: 25 passed (14 new decision tests, 11 existing commercial tests).
- Disposable PostgreSQL: all migrations applied successfully; 12 integration assertions passed (13 tests including parent suite). Covers tenant FK boundaries, membership constraints, hashed/expiring links, concurrent replay, origin checks, legacy-cookie rejection, rate limits and revoked-member email suppression. All mail mocked. This does **not** yet cover the full repository over authenticated HTTP, UI workflows, or deployed RLS.
- Production webpack build: passed, 51 static pages generated, private routes dynamic. Used process-local non-secret build placeholders for malformed pre-existing local env values; no credential file changes. Default Turbopack build hit a local process/port permission error. Not a verified deployment.
- Dependency audit after framework patch: 0 critical, 8 high, 9 moderate, 3 low advisories reported. Remaining items require exposure assessment/remediation; no blanket audit-fix-force run.
- `SG_PLATFORM_ENABLED` remains unset/false in actual configuration. No production DB migration, deployment, external publishing, spend, or customer invitation performed.

### Next implementation slice

1. Complete owner entry/edit/approval/review UI and authenticated end-to-end tests of tenant access and concurrent changes.
2. Finish operator MFA step-up, membership/invitation provisioning, sign-out and session controls.
3. Add versioned business foundation (economics, capacity, customer mix), then connect real tenant revenue/search evidence and decision generation.
4. Implement execution work-item approvals separately from strategic decision approval, followed by durable jobs, billing/cost controls and managed operations.
5. Complete security audit, staging deployment, backup/restore and controlled pilot gates before enabling customer access.

## Decision-interface checkpoint — 2026-09-17

- Added `/portal/[tenantId]/decisions/new` and `/portal/[tenantId]/decisions/[decisionId]` with guided native forms, explicit recommendation selection, multiple evidence records, 2–3 options, UTC date inputs, and unknown-versus-zero baseline handling.
- Owner controls submit for review, approve with explicit acknowledgement, reject, record experiment start, cancel, and review results. Each server action checks exact origin; the repository independently rechecks authenticated membership, permissions, state, version and content hash. No external execution is triggered.
- Revisions are preserved, prior approvals invalidated on edit, and recorded outcome lessons/confounders are visible alongside event history. Member accounts see read-only controls. Added explicit session sign-out.
- Seven form-parser tests cover lossless structured roundtrip, missing numeric input, unknown versus zero, generated IDs, explicit recommendations, bounded collection counts and UTC parsing. Unit/regression total is now 32 passing.
- TypeScript and targeted ESLint passed before the final presentation additions. Full authenticated browser workflows, repository concurrency through HTTP and visual inspection are still outstanding. Do not infer end-to-end verification from parser tests or compilation.
- Next: exercise the real routes with an isolated test tenant, verify owner/member/cross-tenant behavior and stale-approval races, then finish operator MFA and business-foundation onboarding.

## Browser workflow and operator MFA checkpoint — 2026-09-17

- Added a reproducible Playwright suite and `npm run test:platform:e2e`. The runner requires a private disposable PostgreSQL socket, creates a fresh synthetic database, applies all migrations, passes test-only environment values, and starts a local app server. It never seeds a production tenant or sends real email. Browser identity uses the real magic-link verification endpoint with fixture one-use tokens.
- Five real Chromium scenarios now pass: create → submit → approve → start → review → reload; stale approval rejected after revision; member and cross-tenant access including an owner-rendered form submitted by a member; operator enrollment/step-up/expiry/recovery/reset-bypass prevention; per-account attempt limiting across changing client IPs.
- Mobile width 390 and desktop screenshots captured. Mobile reviewed-decision screenshot visually inspected; no horizontal overflow in the automated viewport check. This is not a complete design or accessibility audit.
- Added migration `0003_session_mfa`: session-bound MFA grants, tied to the current factor and removed by session/factor deletion. Grants expire after 30 minutes or session expiry, whichever is earlier. A new email-link session inherits no assurance.
- Added `/portal/security` enrollment and verification, manual authenticator link/secret, one-use recovery codes, and explicit storage acknowledgement. No secret is written to browser storage or analytics.
- Added authentication hooks: an already-configured factor cannot be read, replaced, disabled, or used to generate backup codes from a mailbox-only session. Successful TOTP/recovery checks grant assurance to the correct session, including the rotated enrollment session. An atomic per-account attempt budget supplements the library's IP limits for logged-in step-up.
- Tenant access requires step-up for operators and for any user who opted into MFA. Verified operators can prepare and advance work but cannot approve/reject for an owner; forged approval was rejected in the browser suite.
- The initial browser failure was a test locator issue: an implicit label did not match Playwright's exact label-text query. The control had the correct accessible combobox name; role-based selectors resolved it. Do not report this as a product security defect.
- Still not deployed. Invitation/provisioning lifecycle, business foundations, real data adapters, AI decision generation, execution approvals/jobs, billing/cost controls and launch gates remain outstanding.

### Business foundation contract checkpoint

- Added strict business foundation contracts for business facts, customer fit, positioning, voice, economics, weekly capacity, measurable goal and non-negotiables.
- Numeric inputs preserve unknown as null; zero remains a real value. Reported, measured and assumed values remain distinguishable with source, observation date and limitations. Currency/capacity unit mismatches are rejected.
- Added stable content fingerprints and readiness gaps for unknown/assumed inputs, future observations and expired goals. These are data-quality signals, not a claim that supplied business facts are independently verified.
- Verified 37 unit/regression tests, TypeScript checking and focused lint. Five new foundation tests included in the default suite.
- Foundation persistence, immutable revision/owner-confirmation history, guided onboarding UI and binding decisions to a foundation version are NOT implemented yet. Existing production configuration remains unchanged; this contract alone is not a usable onboarding feature.

### Foundation persistence checkpoint

- Added migration `0004_business_foundations` with tenant/version uniqueness, positive revision constraints, actor references and tenant-scoped confirmation foreign keys. Applied only to a fresh synthetic local database.
- Added authenticated repository operations to read history, append revisions and record owner confirmation of the exact current fingerprint. Operators may prepare context but cannot confirm for owners; members cannot write. This reuses the existing membership and session-MFA boundary.
- Parent tenant locking serializes first saves as well as revisions and confirmations. Expected-version checks reject stale writes; new revisions do not inherit confirmation. Repeating a current-version confirmation is idempotent. Unknown/assumed values remain visible gaps, not purportedly verified facts; future observations and expired goals prevent confirmation.
- Verification: 37 unit/regression tests and 14 integration test results (including parent) passed; typecheck, focused lint and diff whitespace check passed. New integration assertions cover DB revision uniqueness/positivity, cross-tenant confirmation rejection and non-inherited confirmation. They do not yet exercise authenticated repository actions through the browser.
- Remaining immediate work: guided onboarding UI/server actions, authenticated stale-write/role/concurrency tests and binding decision revisions to confirmed business-context versions. No deployment or real-customer migration performed.

### Guided business context checkpoint

- Added private `/portal/[tenantId]/foundation`, linked from the decision journal. Guided fields cover business/customer/offer/voice context, sourced economics and capacity, one outcome and constraints. Review and editing are distinct views; save navigates back to the stored version. Historical versions are visible read-only.
- Added exact-origin server action using authenticated repository authorization, strict form parsing and explicit confirmation acknowledgement. Unknown metrics remain null; monetary values use declared currency units. No form data is placed in local storage or public analytics.
- Added browser scenario exercising actual owner onboarding, persisted unknown values, revision creation, stale confirmation rejection, current-version confirmation and reload. Six Chromium scenarios passed including all existing decision/MFA regressions. Initial failure was an ambiguous test alert selector matching Next's route announcer; narrowed to the product error element, no bypass of validation.
- Verified 39 unit/regression tests, typecheck, focused lint, diff whitespace check and production webpack build using platform-disabled process-only placeholder configuration. The foundation route is dynamic. No production deployment, real-customer migration or messages sent.
- Remaining: browser coverage for foundation-specific forged member/operator actions and concurrent saves, linking decision revisions to confirmed context, more streamlined managed onboarding and visual/accessibility review. Real data adapters, AI decision generation, durable execution, provisioning, billing and launch gates remain in the full goal.

### Context-bound decision checkpoint

- Added migration `0005_decision_context`: nullable legacy-safe revision reference with a composite FK to the same tenant's confirmed foundation version. No invented backfill for old decisions. New/revised drafts select only the latest context if confirmed; they never silently fall back to an older confirmation.
- Context selection and advancing decisions serialize with foundation saves/confirmation using the tenant row lock before the decision lock. Submission, approval and start reject missing or changed context; a new decision revision is required after confirming updated context. Running/reviewed history remains tied to its original context and can still be reviewed or cancelled.
- Decision detail shows the exact bound context read-only. Context edits do not rewrite earlier decision revisions or their approval records.
- Verified 39 unit tests, 14 integration results including the parent, eight Chromium workflows, typecheck, focused lint, whitespace check and platform-disabled webpack production build. Database tests reject references to unconfirmed context. New browser scenarios prove context binding survives updates, missing/changed context blocks advancement, simultaneous foundation saves produce one version, forged member submission fails and cross-tenant foundation access returns 404.
- One initial browser assertion targeted an empty editor error rather than the decision control's status message; corrected the test selector and reran all scenarios. No application validation bypassed.
- Still not deployed; only synthetic databases migrated. Foundation-specific operator confirmation tests, broader accessibility/visual review, real data adapters, intelligence generation/evaluations, durable execution, provisioning, billing and operational launch gates remain.

### Customer CRM adapter and credential boundary checkpoint

- Added a server-only read adapter for HighLevel `GET /opportunities/search`, version `v3`, explicit tenant/location/token input. No SG sales token fallback, configurable external URL, redirect following or response-body logging. Requests omit tasks, notes and calendar events; normalization strips contact details, names and unused fields.
- Checked the current official request contract at https://marketplace.gohighlevel.com/docs/ghl/opportunities/search-opportunity/ on 2026-09-17; detailed opportunity fields also grounded in the existing official-doc archive. Runtime validates the response and fails closed on schema drift or foreign-location records. Not live-provider verified.
- Bounded each page to 100 records and 2 MB, 15-second request timeout and maximum 50 pages. Duplicate IDs fail the read rather than silently producing inaccurate counts. Short pages alone are not treated as exhaustion: an empty page completes traversal; a reached page cap remains partial. Paginated reads are explicitly not atomic historical snapshots.
- Added descriptive pipeline counts and configurable stage-aging observations. Missing/future stage dates remain unknown. Opportunity values/statuses are not labelled revenue, deposits, profit, unique customers, causal attribution or response speed. Cash/deposit/profit outputs remain null until appropriate sources exist.
- Added AES-256-GCM customer-token envelopes with random nonces, tenant/provider/location-bound authenticated data and versioned key IDs. Deployment keys stay outside the database/client via `SG_CREDENTIAL_KEYS`; old keys can be retained during rotation. No keys generated or actual credentials stored.
- Eight synthetic adapter/vault tests pass, alongside TypeScript, focused lint and whitespace checks. Tests cover PII stripping, fixed destination, no implicit sales config, mismatched locations, pagination repeats/caps, oversized/invalid responses, sanitized failures, absent cash metrics, ciphertext tampering/scope swaps and retained/removed rotation keys.
- This is NOT a connected customer account. Next: authorized connection persistence/provisioning UI, durable sync jobs with snapshots and retries, freshness visibility and evidence links into decisions. No real CRM requests, emails, external writes, deployment or provider costs incurred in this checkpoint.

### Customer connection authorization checkpoint

- Added migration `0006_customer_connections`, a single versioned GHL connection per tenant and token-free authorization/revocation events with tenant-scoped foreign keys. Credentials are encrypted before insertion; revocation increments the version and removes the active ciphertext. Database constraints disallow authorized rows without credentials and revoked rows retaining credentials.
- Added owner-only connection authorization/replacement/revocation repository operations. Membership is checked within transactions; parent-row serialization and expected versions prevent stale changes. Public read shapes explicitly exclude ciphertext. SG operator/member roles cannot authorize on behalf of an owner.
- Added private `/portal/[tenantId]/connections` and exact-origin server actions. UI requires explicit location/read authorization, a customer token and acknowledgement. The password input is cleared immediately on submission and never prefilled from storage. Read authorization is expressly NOT a verified live connection. The UI explains that SG revocation does not revoke the token at HighLevel or erase backups/history.
- Browser test harness provisions a new synthetic vault key for each disposable run. Nine browser scenarios passed, including encrypted persistence, secret exclusion from returned HTML, revoked credential removal, stale revocation rejection, member-forged authorization rejection and cross-tenant connection denial. No live CRM calls occur in this lifecycle yet.
- Also verified: 39 unit/regression tests, eight adapter/vault tests, 15 integration results including parent, typecheck, focused lint, whitespace checks and production webpack build with platform-disabled process-only placeholders. All migrations applied only to disposable synthetic databases; no actual credentials or customer connections configured.
- Next: durable version-bound sync jobs, retry/lease recovery, normalized snapshots, freshness and source evidence in the portal. Then intelligence generation/evaluations, execution approvals, provisioning/invitations, billing/operations and controlled pilot launch gates. Full goal remains incomplete.

### Durable collection worker checkpoint — 2026-09-17

- Wired the previously orphaned `lib/platform/opportunity-sync.ts` and migration `0007` into the product. Added `/api/platform-sync`, a cron-authenticated worker (constant-time `CRON_SECRET` comparison, 503 while the platform flag is off, at most five jobs per invocation). It is not browser-reachable, returns only job IDs and states, and performs no send, publish, spend or decision transition.
- Added an owner-only collection request on `/portal/[tenantId]/connections`: exact-origin server action, per-attempt request key, and a repeat request that resolves to the pending job instead of queuing a second provider read. Members see read-only text; a member submitting an owner-rendered form is rejected by the repository.
- The portal now shows collected evidence with its retrieval date, coverage, descriptive counts and the adapter's own limitations, plus collection history with attempt and error codes. Absent data reads as "nothing collected yet"; a snapshot that cannot be summarized is reported as unreadable rather than rendered as partial results. This also puts the previously unused `lib/platform/opportunity-insights.ts` behind a real surface. Customer record identifiers are not rendered.
- **Defect found and fixed during verification:** job eligibility, lease expiry, the enqueue interval and backoff were compared against the worker's clock while `available_at` is written by the database. A job could be invisible to the worker immediately after being queued, and a skewed app clock could have treated a live lease as expired. All four comparisons now happen in the database (`now()`, `make_interval`). This was reproduced deterministically before the fix, not inferred.
- Extracted the retry/outcome rules into `lib/platform/opportunity-sync-policy.ts` so they are testable without a database. Unattributed failures stay terminal; only transport, rate-limit, changed-pagination and 5xx provider responses are retried, and retries apply to reads only.
- Added `scripts/platform-test-db.sh` to create and destroy the disposable socket-only PostgreSQL instance both private suites require.

#### Verification

- 45 unit/regression tests (six new policy tests), typecheck, focused lint: passed.
- 22 integration results including the parent suite on a fresh disposable database: passed. Six new worker tests cover a stored snapshot, retryable failure requeued with backoff, terminal unauthorized failure, revoke during collection discarding the result, a superseded authorization cancelled before any provider call, expired-lease reclaim and the attempt ceiling. New constraint tests cover request-key idempotency, the attempt and version checks, the lease consistency check and cross-tenant snapshot rejection. Migration `0007` is now covered by the destructive-statement check.
- Ten Chromium scenarios passed, including a new one: authorize, queue, repeat request resolving to the same job, unauthenticated and wrong-secret worker calls rejected without touching the job, stored evidence rendering with its retrieval date, and a member's forged request rejected.
- Production webpack build passed: 52 static pages, `/api/platform-sync` and all portal routes dynamic. Process-local non-secret placeholders were used for the same malformed local env values noted earlier; no credential file was changed.
- **No provider was contacted anywhere in this work.** Integration tests inject a synthetic fetcher; the browser test inserts a synthetic snapshot in place of the worker. A collection against a real HighLevel account has still never run, so the adapter remains unverified against live provider behaviour.
- `SG_PLATFORM_ENABLED` remains false. `vercel.json` gained a function duration entry for the worker but **deliberately no cron schedule**: scheduling it would begin invoking the worker as soon as this deploys, ahead of the launch gates. Registering the schedule is a deployment-time step.
- Still outstanding: binding snapshots to decision evidence with freshness gating, the OpenSEO port, invitation/provisioning, execution approvals, billing and spend caps, dependency advisory remediation, security audit, staging and the controlled pilot.

### Collected retrieval as decision evidence checkpoint — 2026-09-17

- A stored retrieval can now be cited as decision evidence. The evidence row is **generated, never typed**: `lib/platform/snapshot-evidence.ts` derives statement, source, retrieval instant, recheck instant and limitations from the stored snapshot, and the repository re-derives and byte-compares that row both when a decision is saved and again at every advancing transition. Write-time derivation is what prevents a real retrieval id being posted beside a fabricated claim and sitting in a draft under a collection provenance line.
- `evidenceSchema` gained one optional `snapshotId`. Contract rules: at most one cited retrieval per decision; a cited row must be `kind: 'reported'` with no separate source link; and Service Ghost collection attribution cannot appear on a row that cites no retrieval. **Adding the optional field does not move `briefHash`** — `briefHash(fixtureBrief())` remains `c326b3e5a0de5f55852285c12fc4bc81bf39f22d7fe534dc97eb6c24a6d01e08`, now pinned by a test, so every stored revision still self-checks and every recorded approval still matches its content hash.
- Migrations `0008_snapshot_tenant_key` (UNIQUE on `opportunity_snapshots(tenant_id, id)`) and `0009_decision_evidence_snapshot` (nullable `decision_revisions.evidence_snapshot_id` + composite tenant-scoped FK). Split deliberately into two generated migrations: a single generate emits the foreign key before the unique constraint it requires, which fails with 42830. Both take `ACCESS EXCLUSIVE` on populated tables; on a live database they are brief but not free.
- Advancing to `in_review`, `approved` or `running` now checks, in this order: the brief's citation matches the revision's recorded snapshot id, the retrieval still exists, it is readable, the derived row still matches it byte-for-byte, its retrieval time is not later than its storage time, and it is under 24 hours old. Integrity failures are reported as tampering, never as staleness. Reviewing and cancelling an already-running decision are deliberately **not** gated — an unusable retrieval must never trap an owner who wants to stop.
- Freshness has one verdict function, one anchor (the retrieval instant) and one clock (the database's), shared by the connections page, the decision editor and the gate, so two screens cannot disagree about one row. `Full traversal` was replaced everywhere with wording the data supports: `coverage: 'complete'` means only that traversal reached an empty page.
- Owner-facing: an attach card on the decision editor showing the retrieval date, coverage, record counts and the adapter's limitations, with the one-day expiry stated **before** attaching; a read-only generated evidence row; full-precision provenance and a freshness line on the decision detail and journal pages. Customer record, pipeline and stage identifiers never reach a decision page — asserted in the browser suite.

#### Verification

- 62 unit tests (17 new: 9 derivation, 4 contract, 2 form, 2 policy), 8 adapter tests, 23 integration results including the parent suite, 11 Chromium scenarios, typecheck, focused lint (2 pre-existing warnings in unrelated files), and a production webpack build: 52 static pages, `/api/platform-sync` and all portal routes dynamic, with the same process-local non-secret placeholders for malformed local env values and no credential file changed. The default Turbopack build still hits the local process/port permission error recorded earlier.
- **Defect found and fixed during verification, reproduced not reasoned about:** a raw `sql\`now()\`` fragment read back as a string, not a `Date`, because drizzle only applies its decoders to real columns. Every page rendering a stored retrieval crashed. It is fixed by reusing the `created_at` column's decoder, and it was caught only by the browser suite — the integration tests never reach the session-bound repository path.
- One browser failure was a **test locator defect**, not a product defect: `.sg-room-error` matched both the card's stale-retrieval warning and the editor's status element. The assertion was narrowed to the editor's own status element; no product check was loosened.
- The new browser scenario proves, end to end: a fresh retrieval becomes bound evidence and can be reviewed and approved; an altered snapshot blocks `running` with the tampering message and records no event; reverting it allows `running`; a tampered retrieval still allows cancelling; a dated retrieval saves in a draft but blocks submission with the decision left in `draft`; a forged citation and a fabricated claim beside a real citation are both rejected before anything is written.
- **No provider was contacted anywhere in this work.** Unit and browser fixtures are synthetic snapshots; the adapter remains unverified against live GoHighLevel behaviour.
- `SG_PLATFORM_ENABLED` remains false, nothing is deployed, and `vercel.json` still has **no cron schedule** for `/api/platform-sync`. Consequence to state plainly: in any deployed environment the new 24-hour freshness gate is inert, because an owner blocked by staleness cannot obtain a fresh retrieval until that schedule is registered. Registering it stays a deployment-time step.

#### Known consequences and hazards

- **The 24-hour window applies to the whole chain.** Draft → in_review → approved → running must complete within a day of the retrieval. Refreshing a citation requires a new revision, and a new revision discards a recorded approval. This is disclosed on the attach card before an owner attaches, not at the approve button.
- **Editing the derived wording is a breaking change.** Any future change to the generated statement, source or limitations, or to `STAGE_AGE_DAYS`, makes every already-stored citation fail re-derivation until it is attached again. The pinning unit test is the guard.
- **A cited retrieval becomes undeletable.** `decision_revisions` is append-only and the FK is `ON DELETE no action`, so a snapshot holding customer opportunity, pipeline and stage identifiers cannot be removed without destroying decision history. Accepted deliberately — the composite tenant-first FK is the only database-level cross-tenant guarantee here, as there is no RLS — and recorded as an open obligation for a customer deletion request.
- **A retrieval collected under an authorization later revoked or replaced stays usable evidence.** The read lawfully happened under the then-current authorization; voiding it later would rewrite a dated record. Such a retrieval becomes unusable within a day anyway.

Still outstanding: the OpenSEO port; refreshing a binding without invalidating an approval; redaction or deletion of a cited snapshot; more than one cited retrieval per decision; invitation and provisioning lifecycle; execution work-item approvals; billing, entitlements and spend caps; dependency advisory remediation (8 high, 9 moderate); security audit, observability and a recovery drill; staging deployment; the controlled pilot.
