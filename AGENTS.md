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
- **Free wedge:** Business Leak **Scorecard** (never say “audit” on cold) — the free automatic website teaser. The free 30-minute call + reviewed 30-day plan is the **Growth Assessment**. Render both names from `OFFER.scorecard` in `lib/commerce/offer.ts`; PostHog machine keys (`job-leak-scorecard`, `assessment_*` events) stay unchanged.
- **Warm deep dive:** Assessment **$999**
- **Public copy:** Say “Free Business Leak Scorecard”; describe account ownership and lead capture in plain language. Keep GHL/GoHighLevel as internal implementation terminology.
- **Client OS:** GoHighLevel (**client-owned** sub-accounts)
- **SG sales CRM:** **GoHighLevel sales location** (not Attio) — see `docs/GHL-API.md` · `docs/GHL-DIAL-QUEUE.md`
- **ICP:** Roofing / HVAC / plumbing / electrical — owner-operated home-service companies across the US
- **Fonts (production):** Instrument Serif + Satoshi/Geist — **not** Klim/Untitled trial fonts
- **Proof:** No “600+ SMBs,” fake logos, or fictional trade case studies
- **GHL docs brain:** `research/ghl-docs/` + `docs/GHL-API.md`

## Fences

| Fence | Rule |
|-------|------|
| Senior care | `research/verticals/senior-care/` — future **site section**; not Job Capture ICP |
| Ghost Growth | **[`ghostgrowth`](https://github.com/thesovereignman/ghostgrowth)** — creators Line 2; no Job Capture CTAs — see `docs/GHOST-GROWTH.md` |
| `serviceghost-dev` | Private peer LP lab; promote only after profitable returns → see `docs/PROMOTE-FROM-DEV.md` |
| Design `.dc.html` | Reference only — rebuild natively; do not port `support.js` |
| **Zurvn engine** | Neurosymbolic layer → **Zurvn** (shared core) → **Company Arc** + **Service Ghost**. Shared engine, separate brands/GTM/tenants. Do not put Zurvn or Arc on Job Capture cold. See [`docs/ZURVN.md`](docs/ZURVN.md). |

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

## Email

Read [`docs/email/SES-RULES.md`](docs/email/SES-RULES.md) before changing **any** code that sends email. It is the binding rulebook: the use case AWS approved, the hard rules and the per-send guard.

- **One path.** Every send goes through `lib/email/guard.ts` (campaign, recipient, consent, suppression, caps, content, record), which calls `lib/email/ses.ts`, the only module allowed to import `SendEmailCommand`. Register a new mail type in `lib/email/campaigns.ts` first. `lib/email/source-scan.test.ts` fails on any other SES or Resend call, and on any import of the transport outside the guard and Path A.
- **Only people who asked.** Never send to anyone who did not request that mail from Service Ghost: no scraped, seeded, researched or bought addresses, and no cold outreach through SES in any form.
- **No fallback provider**, except K3-a: internal staff alerts may fall back to Resend (`lib/email/staff-fallback.ts`) for the `LEAD_NOTIFY_EMAIL` allowlist only.
- **Founder exception (2026-09-25):** Path A, the operator's "Email scorecard link" button (`app/(dashboard)/dashboard/prospects/[id]/scorecard-actions.ts` → `sendScorecardReadyEmail` in `lib/leads/notify.ts`), stays enabled and calls the transport directly without the guard's consent step. Do not disable it, gate it behind consent or change what it sends or to whom without asking the founder, and do not copy the pattern anywhere else.
- **Tests never send.** Use a fake client, or the SES mailbox simulator addresses with a fake client. Never a real inbox, never a real network send.

## Next.js

Read `node_modules/next/dist/docs/` before writing Next code — this version differs from older training data.
