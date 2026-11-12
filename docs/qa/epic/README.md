# EPIC listener campaign — review handoff

Built from the November 12, 2026 handoff against `origin/main` (`cde53f4`). No production release was performed.

## Visitor flow

`/epic` → shared assessment form/action → existing lead storage and fulfillment → `/epic/thanks` → `/epic/job-capture-kit` → optional `/book`.

All three routes use existing Daylight tokens, typography and brand assets with a compact campaign shell, clean canonicals and `noindex, follow`. The existing explicit sitemap excludes them. The kit contains every supplied script and checklist item, clipboard controls, and browser print/save-as-PDF support. Letter-size print output is two pages.

## Pipeline and attribution

- Reuses `AssessmentForm`, `submitAssessment`, the six-field Zod schema, website normalization, honeypot, ten-minute duplicate lookup, lead table, notifications, confirmation email, GHL sync and scorecard autoflow.
- EPIC returns a fixed `/epic/thanks` URL after insertion or an existing duplicate. Insert failures, empty insert results, filled honeypots and preview-mode submissions cannot claim a new request was received.
- Controlled inputs and native-reset prevention retain all values, including the selected trade, after errors. Errors are announced/focused. A synchronous guard and pending button block repeat clicks.
- EPIC has no marketing/SMS checkbox; the server forces SMS consent false. No provider, database, migration, sequence or paid service was added.
- `leads.source` stays `assessment` for existing CRM routing. Structured sanitized campaign attribution is saved in `leads.notes`, including `/epic`, `epic_begins_podcast`, `podcast`, and `epic_begins_contra_costa_2026_11_12`.
- With existing optional tracking consent, safe explicit current UTMs override existing first-touch values and defaults; attribution also updates the existing optional attribution column when available. Without consent, only static campaign defaults are recorded.
- Existing consent-gated analytics are reused. `epic_scorecard_submitted` runs server-side after a new insert, never on thank-you refresh. No name, email, business website or phone is added to events, URLs or browser storage.

## Differences from the brief and limitations

1. **Six fields, not three:** current schema requires website, name, email, mobile, business name and trade. Existing requirements are preserved; three-field promises were removed.
2. **Human review is not enforced by current autoflow:** generated teasers can be emailed automatically. New campaign copy promises the score and top three leaks without asserting every delivery is reviewed by Jason. Existing evergreen/email copy is unchanged.
3. **Timing remains 24 to 48 hours:** shared form and campaign use `SCORECARD_DELIVERY_TIMING`. The free offer does not promise the existing paid full report.
4. **Recent duplicates retain original attribution:** email/domain matches within ten minutes get kit access without a new lead/event; original attribution is not overwritten.
5. **Remote GHL workflows remain unverified:** existing contact/tag sync does not propagate a dedicated SMS-consent field. No new workflow enrollment was added. Confirm external workflows do not interpret assessment tags as marketing consent before launch.
6. **Existing abuse protection:** honeypot and duplicate lookup remain; no CAPTCHA or rate limit was present in this action or added by this task.

## Validation

- Locked install: `npx --yes npm@11.11.0 ci --ignore-scripts --no-audit --no-fund`.
- `npm run test -- --run`: **412 passed, 46 skipped; 40 passing suites and one skipped suite**. Campaign action tests mock DB, `after`, email, CRM, autoflow, alerts and analytics.
- `npm run typecheck -- --incremental false`: pass. `npm run build`: pass with dummy local configuration and no service credentials.
- Targeted ESLint over every changed JS/TS file and `git diff --check`: pass. No formatting script exists.
- Full `npm run lint`: **202 existing errors, 72 warnings**, predominantly unrelated scorecard pages/scripts. No unrelated lint repairs included.
- `scripts/epic-browser-smoke.mjs`: pass at 390×844, 768×1024 and 1440×900. Covers metadata, overflow/runtime errors, required fields, invalid website/email, trade retention, network/server retry, pending dedupe, mocked success, clean URL, refresh, kit access, clipboard, print, optional booking, and existing `/`, `/assessment`, `/privacy`, `/terms`, `/book` routes.
- Every browser form POST is intercepted, external browser requests blocked. No live test lead, email, CRM record, scan or paid API call was created.

To repeat, run a local server with `SKIP_ENV_VALIDATION=1 VERCEL_ENV=preview DATABASE_URL=postgresql://fixture:fixture@127.0.0.1:1/epic_fixture`, then `EPIC_LOCAL_URL=http://127.0.0.1:3017 EPIC_QA_OUTPUT=/private/tmp/epic-qa node scripts/epic-browser-smoke.mjs`. The test refuses remote hosts. Real local/preview submissions intentionally return an unsaved-request message; browser success is mocked and persistence is tested separately with mocked action tests.

## Screenshots

| Landing | Thank-you |
| --- | --- |
| [Desktop](screenshots/desktop-epic.png) | [Desktop](screenshots/desktop-epic-thanks.png) |
| [Mobile](screenshots/mobile-epic.png) | [Mobile](screenshots/mobile-epic-thanks.png) |

## Before launch

Review the six-field flow, revised review wording, current fulfillment SLA, existing `/book` calendar and remote CRM consent behavior. Merge/deploy only after approval. The exact-branch `git.deploymentEnabled` entry prevents automatic deployment of `codex/epic-listener-scorecard`; other branches retain their existing behavior. See [Vercel's Git configuration](https://vercel.com/docs/project-configuration/git-configuration).
