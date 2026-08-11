# Repo consolidation (2026-08-05)

## Sources (clean import — no git history merge)

| Source | What moved |
|--------|------------|
| `prospecting-hub` @ main | HOT Next.js app, components, lib, db, docs, configs |
| `service-ghost` | `omega/` (strategy), `brand/design_handoff/`, research, axon |
| This repo (pre-merge) | Senior-care kit → `research/verticals/senior-care/` |

## Explicitly excluded

- Old fake SaaS marketing site that lived in this repo pre-merge  
- Klim Untitled trial font packs  
- Raw Cursor chat JSON (`cursor_chat_serviceghost_ai_marketing_audit.json`) — distilled in markdown already  
- Older brand kits: `Service Ghost Branding/`, `service-ghost-handoff/`, zips (except social exports)  
- Hub `omega-staging/` mirror (redundant with `omega/`)

## Vercel cutover

**Complete.** Production **serviceghost.ai** deploys from **this** repo (`serviceghost`) `main`. See [VERCEL-CUTOVER.md](VERCEL-CUTOVER.md). GitHub-Archive former hosts when ready.

## Archives

README + `ARCHIVED.md` redirects are live on `prospecting-hub`, `service-ghost`, and `prospecting` (hardened 2026-08-12).

**GitHub Archive (founder — one command):** [`ARCHIVE-OLD-REPOS.md`](ARCHIVE-OLD-REPOS.md) · `scripts/archive-superseded-repos.sh`  
Cloud tokens cannot PATCH `archived=true` (403). Do **not** delete; Archive only. Keep `serviceghost-dev` + `ghostgrowth`.

## Workspace map

See [REPOS.md](REPOS.md).

## Post-merge docs locks

| Doc | Role |
|-----|------|
| `SERVICE-GHOST-HANDOFF.md` | Business CANON (mirrored in `omega/00_Vision/`) |
| `plans/service-ghost-build-plan.md` | P0→P5 (mirrored as `omega/05_Plans/PRODUCT-BUILD-PLAN.md`) |
| `REVENUE-NOW` / `GAPS` / `offer.md` | SUPERSEDED banners → handoff |
| `LIGHTNING-PATH.md` | P0 cash checklist |
| `GHL-SNAPSHOT-RUNBOOK.md` | Founder click-path for master client snapshot |
| `WARM-10.md` | Warm outreach list + SMS pack |
| `STRIPE.md` | Live Payment Links + product IDs |
| `POSTHOG.md` | Funnel events + SDK notes |
| `WAVE0-DEFERRED.md` | Scaffold status for VSL / checkout / waitlist / ledger / ops |
| `ATTIO.md` | Sales CRM vs client GHL |
| `GHOST-GROWTH.md` | Line 2 fence + create-when-ready |
| `PROMOTE-FROM-DEV.md` | serviceghost-dev lab fence |
