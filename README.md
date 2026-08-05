# Service Ghost

Canon repo for **serviceghost.ai**: product app + strategy + brand + research.

> Consolidated 2026-08-05 from `prospecting-hub` (HOT app) + `service-ghost` (strategy vault). Old marketing site in this repo was removed. Those source repos are archived.

## Quick map

```text
app/                    Next.js — marketing + dashboard + APIs
brand/design_handoff/   Job Capture design system (canon)
brand/exports/          Social banners + production fonts
omega/                  Business plans, SDR pack, vision
research/               Content GTM + verticals (senior care parked)
docs/                   Engineer / ops docs
```

## Develop

```bash
npm install
cp .env.example .env.local   # fill secrets
npm run dev
```

Node **24.x**. See `.env.example` for Stripe, PostHog, DB, etc.

## Related repos

| Repo | Role |
|------|------|
| **serviceghost** (this) | Production canon → serviceghost.ai |
| **serviceghost-dev** | Private peer LP / offer experiments (`*.serviceghost.dev`) |
| **ghostgrowth** | Line 2 (creators / content engine) — [`thesovereignman/ghostgrowth`](https://github.com/thesovereignman/ghostgrowth) |
| prospecting-hub / service-ghost / prospecting | **Archived** — do not develop here |

Full map: [`docs/REPOS.md`](docs/REPOS.md). Promote winning experiments from `serviceghost-dev` only after profitable returns — see [`docs/PROMOTE-FROM-DEV.md`](docs/PROMOTE-FROM-DEV.md).

## Brand & strategy for agents

Start at [`AGENTS.md`](AGENTS.md), then `docs/REPOS.md`, `omega/00_Vision/SERVICE-GHOST-HANDOFF.md` and `brand/design_handoff/CANON-LOCKS.md`.
