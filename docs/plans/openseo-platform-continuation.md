# OpenSEO + platform build — continuation brief

Created: 2026-09-17 (after the Codex session hit a usage cap mid-slice).
Companion to the execution ledger: `docs/plans/commercial-decision-build.md`.
Do not treat this file as a record of completed work. It is the resume plan only.

## Where the previous session actually stopped

Evidence from the worktree (not from conversation memory):

- Last ledger checkpoint written: **Customer connection authorization** (migration `0006_customer_connections`, `/portal/[tenantId]/connections`, nine Chromium scenarios).
- Work done *after* that checkpoint and never recorded, tested, or wired:
  - `db/migrations/0007_opportunity_sync.sql` + `db/migrations/meta/0007_snapshot.json` — `opportunity_sync_jobs` (state machine, attempt cap 3, lease token/expiry, per-tenant `request_key` idempotency) and `opportunity_snapshots` (one snapshot per job, tenant-scoped composite FK).
  - `lib/platform/opportunity-sync.ts` — `enqueueOpportunitySync`, `getOpportunitySyncState`, `runNextOpportunitySync` (claim with `for update skip locked`, lease fencing, revoke/version re-check at commit, retry classification, exponential backoff).
- The module is **orphaned**: nothing imports it. No worker route, no portal UI, no unit/integration/browser tests, no ledger entry.
- Baseline is otherwise green: `npm test` 39/39 pass, `npx tsc --noEmit` clean.
- The OpenSEO port itself has **not started**. Only checkpoint 1 is done: isolated checkout at `integrations/upstream/open-seo/`, pinned commit `7b9ee0e4fa800e5bae9ca76f49cb273a9c677204`, MIT license recorded, excluded from the repo and from lint.

## Blockers to clear before writing more code

1. **Git is unusable on this machine.** Every `git` call fails with the Xcode license prompt. The last recorded commit on `commercial-truth-funnel` is from 2026-09-10; every platform file is dated 2026-09-17. A full day of platform work is uncommitted and unverifiable. Fix first (needs the founder's password, an agent cannot run it):

   ```bash
   sudo xcodebuild -license accept
   ```

   Then confirm `git status` works and commit the current tree as one checkpoint before touching anything.
2. **No DataForSEO credentials.** `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` are empty in `.env.example`; no key is configured. Nothing in the OpenSEO port can be verified against live data until an account and a spend cap exist.
3. **`SG_PLATFORM_ENABLED` is false everywhere.** Nothing is deployed; all migrations so far have only been applied to disposable synthetic databases. That stays true until the launch gates in the ledger are met.

## Slice 1 — finish the interrupted sync slice — DONE 2026-09-17

Goal: `opportunity-sync.ts` becomes a used, tested, observable feature instead of dead code. Delivered; see the durable collection worker checkpoint in the ledger. Verification also found and fixed an app-clock/database-clock defect in job eligibility and lease expiry. Next agent starts at Slice 2.

1. Worker entry point: `app/api/platform-sync/route.ts`, modelled on `app/api/recover-stuck-jobs/route.ts` — `CRON_SECRET` bearer check, no browser callability, bounded batch per invocation, no publish/send/spend side effects.
2. Owner-facing surface on `/portal/[tenantId]/connections`: request-a-sync action (exact-origin server action, client-generated `request_key` for idempotency), job history with state/attempts/error code, and the snapshot's **retrieval date** shown as provenance. Label it collected evidence, never "your current results".
3. Tests, matching the existing standard:
   - unit: retry classification, backoff, state transitions, lease-lost path;
   - integration (`lib/platform/database.integration.test.ts`): duplicate `request_key` returns the same job, expired lease reclaim, revoke-during-run discards the snapshot, attempt cap terminal `failed`, cross-tenant denial;
   - browser (`scripts/platform-e2e.ts`): owner enqueues with a stubbed fetcher, member cannot enqueue, snapshot and freshness render after the worker runs.
4. Ledger entry in `commercial-decision-build.md` stating plainly that this is still synthetic — no live GHL account contacted.

Gate: typecheck, focused lint, `npm test`, `npm run test:platform:integration`, `npm run test:platform:e2e`, production build, commit.

## Slice 2 — sync output becomes decision evidence — DONE 2026-09-17

- Bind a snapshot to decision evidence records with source, observation date and freshness, reusing the existing evidence contracts in `lib/platform/decisions.ts`. Delivered; see the collected-retrieval checkpoint in the ledger. Verification found and fixed a drizzle raw-`now()` decoding defect that crashed every page rendering a stored retrieval. Next agent starts at Slice 3 (the OpenSEO port).
- Stale snapshots block submission/approval the same way missing confirmed business context already does.
- Keep the existing prohibition: opportunity values are not revenue, deposits, profit, unique customers, or causal attribution.

## Slice 3 — the OpenSEO port (search evidence)

Scope discipline from `integrations/README.md` still holds: port workflows, never the upstream shell. Upstream is TanStack Start + Cloudflare Workers + Alchemy; none of that comes across.

Port in this order, each as its own slice:

1. **DataForSEO client subset** — `integrations/upstream/open-seo/src/server/lib/dataforseo/` (~5.9k lines: `client.ts`, `envelope.ts`, `core.ts`, `serp.ts`, `keyword-metrics.ts`, `labs.ts`, `backlinks.ts`, `lighthouse.ts`, `ai.ts`). Copy only the modules needed, keep the MIT copyright header on reused code, and record which files were taken and from which pinned commit.
2. **Credential + cost boundary** — DataForSEO credentials stay server-side, held the same way customer GHL tokens are (`lib/platform/credential-vault.ts`, AES-256-GCM, tenant/provider-bound). Per-tenant call budgets, cost attribution per job, and a hard spend cap that fails closed. No workflow runs without a budget check.
3. **Workflows as sync jobs** — reuse the `opportunity_sync_jobs` lease/retry machinery rather than inventing a second job system. Order by evidence value for a home-service owner: keyword research → rank tracking → site audit → AI visibility → competitor/backlinks last.
4. **Portal surfaces** — inside the existing tenant shell only. No second product identity, no OpenSEO auth, billing, or workspace model.
5. Run `docs/SEO-AEO-LAUNCH-GATE.md` before any of this touches a public surface.

Upstream references worth reading before porting, not copying: `src/server/features/{keywords,rank-tracking,audit,ai-search,backlinks}`, `src/server/workflows/{RankCheckWorkflow,SiteAuditWorkflow}.ts`, `src/server/mcp/tools/dataforseo-research-tools.ts`.

## Slice 4 — remaining platform gates (unchanged from the ledger)

Invitation/provisioning lifecycle · execution work-item approvals separate from decision approval · billing/entitlements and spend caps · operator workload and exception handling · dependency advisory remediation (8 high / 9 moderate outstanding) · security audit, observability, backup/restore drill · staging deploy · QuickFix controlled pilot.

## Resume prompt for the next agent session

> Read `docs/plans/openseo-platform-continuation.md` and `docs/plans/commercial-decision-build.md`. Confirm git works and the tree is committed. Then execute Slice 1 only: wire `lib/platform/opportunity-sync.ts` to a cron-authenticated worker route and the connections portal, add unit/integration/browser coverage, run the full verification gate, and append a ledger checkpoint. Do not start the OpenSEO port in the same slice. Do not deploy, migrate production, contact a real GHL account, or send email.
