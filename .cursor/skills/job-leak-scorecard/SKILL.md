---
name: job-leak-scorecard
description: Runs the Service Ghost Job Leak Scorecard on a business website — collects evidence, scores job-leak and local-dominance dimensions, drafts a 3-leak teaser email, GM pitch, and fulfillment playbook. Use when processing /assessment form submissions, running /job-leak-scorecard, or when the user asks for a scorecard, job leak scan, or marketing dominance audit on a URL.
---

# Job Leak Scorecard

Automated lead magnet for **serviceghost.ai** (roofing / HVAC / plumbing / electrical). Public product name: **Job Leak Scorecard** — never say "audit" in cold copy.

## Quick start

1. Read [rubric.md](rubric.md) for scoring dimensions.
2. Collect evidence per [collectors.md](collectors.md). Do not invent scores.
3. Score Job Leak (7) + Local Dominance (5). Weighted overall 0–100.
4. Pick exactly **3 leaks** with observation, job cost, fix class (Site / Ghost / Both).
5. Emit: teaser email ([teaser-email.md](teaser-email.md)), internal pitch ([internal-pitch.md](internal-pitch.md)), team playbook ([playbook.md](playbook.md)).
6. Recommend SKU: Job Capture $4,997 / Website Launch $1,997 / Ghost Agent $997+$497/mo.

## Worker vs operator

- **Worker** (`lib/scorecard/`): form → `scorecard_runs` → collectors → generator → Resend teaser. See `enqueueScorecardRun` / `processScorecardRun`.
- **Operator** (Cursor): same rubric; prefer canvas for full scorecards. CLI: `npm run scorecard -- --url example.com`.

## Quality gate (auto-send)

Hold (do not email prospect) when: HTTP not 200, parked/for-sale page, no PSI/HTML evidence, or fewer than 3 evidence-backed leaks. `SCORECARD_AUTO_SEND=false` by default.

## References

- [rubric.md](rubric.md) — dimensions and weights
- [collectors.md](collectors.md) — data sources and fallbacks
- [teaser-email.md](teaser-email.md) — prospect-facing HTML rules
- [internal-pitch.md](internal-pitch.md) — GM copy, no jargon
- [playbook.md](playbook.md) — phased fulfillment for the team

Repo canon: `docs/SCORECARD-RUBRIC.md`, `omega/01_Leads/sdr-pack/JOB-LEAK-AUDIT-TEMPLATE.md`.
