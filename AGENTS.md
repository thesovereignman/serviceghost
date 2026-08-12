# Service Ghost — Canon repo

This is the **single tree** for Service Ghost product code + strategy + brand + research.

## What lives here

| Path | Role |
|------|------|
| `app/` `components/` `lib/` `db/` | HOT Next.js app (from Prospecting Hub) → **serviceghost.ai** |
| `brand/design_handoff/` | Canon Job Capture design pack (2026-08-04) |
| `brand/exports/` | Social GTM assets + production fonts (Instrument / Plex) |
| `omega/` | Vision, plans, SDR pack, handoffs |
| `research/` | Markets, content GTM, verticals |
| `docs/` | Build plans, promote-from-dev, ops notes |

## Product locks (read before coding)

- **Product name:** Service Ghost (external). “Prospecting Hub” = internal tool name only.
- **Flagship:** Job Capture Launch **$4,997**
- **Free wedge:** Job Leak **Scorecard** (never say “audit” on cold)
- **Warm deep dive:** Assessment **$999**
- **Client OS:** GoHighLevel (**client-owned**)
- **SG sales CRM:** **Attio** (not GHL for our pipeline) — see `docs/ATTIO.md`
- **ICP:** Roofing / HVAC / plumbing / electrical — Tampa & SF
- **Fonts (production):** Instrument Serif + Satoshi/Geist — **not** Klim/Untitled trial fonts
- **Proof:** No “600+ SMBs,” fake logos, or fictional trade case studies

## Fences

| Fence | Rule |
|-------|------|
| Senior care | `research/verticals/senior-care/` — future **site section**; not Job Capture ICP |
| Ghost Growth | **[`ghostgrowth`](https://github.com/thesovereignman/ghostgrowth)** — creators Line 2; no Job Capture CTAs — see `docs/GHOST-GROWTH.md` |
| `serviceghost-dev` | Private peer LP lab; promote only after profitable returns → see `docs/PROMOTE-FROM-DEV.md` |
| Design `.dc.html` | Reference only — rebuild natively; do not port `support.js` |

## Where to edit

Start at [`docs/REPOS.md`](docs/REPOS.md). Lightning ops: [`docs/LIGHTNING-PATH.md`](docs/LIGHTNING-PATH.md).

## Readable docs → Canvas (founder preference)

When Jason asks for **playbooks, handouts, ops boards, cheat sheets, or anything meant to be read by humans**, deliver a **Cursor Canvas** (`.canvas.tsx` under `docs/canvases/`, mirror in `omega/07_Canvases/` when it is company-brain material).

- Markdown is **source / print / git** only — not the primary reading surface.
- Prefer tabs, tables, callouts, stats over walls of prose.
- Team playbooks board: [`docs/canvases/team-playbooks.canvas.tsx`](docs/canvases/team-playbooks.canvas.tsx)

## Wave 0

Marketing rebuilt from `brand/design_handoff/` (Job Capture). Fake SaaS claims removed from live marketing routes.

## SEO / AEO

Before launching any new public site or marketing surface, run [`docs/SEO-AEO-LAUNCH-GATE.md`](docs/SEO-AEO-LAUNCH-GATE.md).

## Next.js

Read `node_modules/next/dist/docs/` before writing Next code — this version differs from older training data.
