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
- **SG sales CRM:** **Attio** (not GHL for our pipeline)
- **ICP:** Roofing / HVAC / plumbing / electrical — Tampa & SF
- **Fonts (production):** Instrument Serif + Satoshi/Geist — **not** Klim/Untitled trial fonts
- **Proof:** No “600+ SMBs,” fake logos, or fictional trade case studies

## Fences

| Fence | Rule |
|-------|------|
| Senior care | `research/verticals/senior-care/` — future **site section**; not Job Capture ICP |
| Ghost Growth | **Separate repo** — creators Line 2; no Job Capture CTAs |
| `serviceghost-dev` | Private peer LP lab; promote only after profitable returns → see `docs/PROMOTE-FROM-DEV.md` |
| Design `.dc.html` | Reference only — rebuild natively; do not port `support.js` |

## Wave 0 (after this consolidation)

Rebuild marketing from `brand/design_handoff/` + Job Capture truth. Kill fake SaaS claims still in `app/(marketing)/`.

## Next.js

Read `node_modules/next/dist/docs/` before writing Next code — this version differs from older training data.
