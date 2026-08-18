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
- **Client OS:** GoHighLevel (**client-owned** sub-accounts)
- **SG sales CRM:** **GoHighLevel sales location** (not Attio) — see `docs/GHL-API.md` · `docs/GHL-DIAL-QUEUE.md`
- **ICP:** Roofing / HVAC / plumbing / electrical — Tampa & SF
- **Fonts (production):** Instrument Serif + Satoshi/Geist — **not** Klim/Untitled trial fonts
- **Proof:** No “600+ SMBs,” fake logos, or fictional trade case studies
- **GHL docs brain:** `research/ghl-docs/` + `docs/GHL-API.md`
- **Public copy:** Do **not** lead with “GHL” / “GoHighLevel.” Cold pages talk site / phones / CRM / calendar. Name **GoHighLevel** and **ServiceTitan** only as integrations at consider/install (pricing, how-it-works, job-capture, checkout, booked-call letter). Setter cold pitch never says GHL unless the owner says it first.
- **Social (live):** Instagram / X / Facebook `@serviceghostai` — `lib/marketing/social.ts`

## Fences

| Fence | Rule |
|-------|------|
| Senior care | `research/verticals/senior-care/` — future **site section**; not Job Capture ICP |
| Ghost Growth | **[`ghostgrowth`](https://github.com/thesovereignman/ghostgrowth)** — creators Line 2; no Job Capture CTAs — see `docs/GHOST-GROWTH.md` |
| `serviceghost-dev` | Private peer LP lab; promote only after profitable returns → see `docs/PROMOTE-FROM-DEV.md` |
| Design `.dc.html` | Reference only — rebuild natively; do not port `support.js` |

## Readable docs → Canvas / share pages (founder preference)

When Jason asks for **playbooks, handouts, ops boards, cheat sheets, or anything meant to be read by humans**:

1. **Shareable (team):** ship noindex Next pages under `/team` (see `app/(marketing)/team/`) — send people `serviceghost.ai/team/<slug>`.
2. **Jason in Cursor:** optional managed canvas at `~/.cursor/projects/<workspace>/canvases/` (IDE only detects that folder — not `docs/canvases/`).
3. Markdown is **source / print / git** only.

Prefer tabs/tables/callouts over walls of prose. Team index: `/team`.

## Readable docs → Canvas (founder preference)

When Jason asks for **playbooks, handouts, ops boards, cheat sheets, or anything meant to be read by humans**, deliver a **Cursor Canvas**.

- **IDE-readable (required):** write `.canvas.tsx` to the workspace managed folder  
  `~/.cursor/projects/<workspace>/canvases/<name>.canvas.tsx`  
  (only that exact directory is detected — not `docs/canvases/`).
- **Git copy (optional):** mirror under `docs/canvases/` + `omega/07_Canvases/` for versioning.
- Markdown is **source / print / git** only — not the primary reading surface.
- Prefer tabs, tables, callouts, stats over walls of prose.
- Always link the managed canvas with its full absolute path in chat.

## Wave 0

Marketing rebuilt from `brand/design_handoff/` (Job Capture). Fake SaaS claims removed from live marketing routes.

## SEO / AEO

Before launching any new public site or marketing surface, run [`docs/SEO-AEO-LAUNCH-GATE.md`](docs/SEO-AEO-LAUNCH-GATE.md).

## Next.js

Read `node_modules/next/dist/docs/` before writing Next code — this version differs from older training data.
