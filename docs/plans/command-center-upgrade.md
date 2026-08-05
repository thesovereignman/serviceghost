# ServiceGhost Command Center — Upgrade Plan

## Context
The prospecting hub is a single-operator lead-gen tool for selling AI web services to local businesses.
The new spec adds a 6-module "Command Center" (Signal→Strategy→Draft→Approve→Report) modeled on
OpenCMO's "CMO Mission Control" (design reference provided). The user wants to merge the two: remap
existing data into the module structure, keep old Sourcing/Prospects/Jobs pages as deep-dive views,
build the full responsive shell with seed data first (wire live data incrementally), clean up the
committed `.npm-cache/`, and **elevate the OpenCMO design rather than copy it.**

**Chosen base:** `origin/main` (leads CRM, env.ts, presence scoring) MERGED with
`origin/claude/jolly-hawking-7ae790` (account_signals, tenants, /api/crm-webhook, /api/signals/run).
The tenant branch provides the exact `account_signals` table the Radar module needs.

---

## Design System & Visual Language

Derived from the OpenCMO reference, re-grounded in ServiceGhost's existing brand tokens so the
command center reads as *our* product. Light-first, with full dark mode.

### Palette — semantic tokens (new `--cc-*` layer in globals.css, scoped to `.command-center`)
Maps OpenCMO's ad-hoc colors onto ServiceGhost's brand (`--sg-*` already exist):
| Role | Light | Token basis | Used for |
|------|-------|-------------|----------|
| Canvas | `#f6f7f9` cool wash w/ faint radial ghost-blue bleed | new | page background |
| Surface | `#ffffff` | `--card` | cards |
| Ink / Ink-2 | `#16161d` / `#5b5f6b` | `--foreground` / muted | text |
| Eyebrow accent | `#5566f5` (ghost) | `--sg-ghost` | uppercase eyebrows, primary accent |
| Healthy | `#21b573` (mint) | `--sg-mint` | positive KPIs, Approved, Allowed guardrails |
| Attention | `#e09400` (amber, darkened for AA) | `--sg-accent` | Manual review, P1, drafts-in-queue |
| Problem | `#f0552e` (coral) | `--sg-coral` | failing KPIs, Rejected, Blocked, P0 |
| Hairline | `oklch borders` | `--border` | thin card rings |

KPI numbers are colored **by sentiment, not category** (reference does this; we formalize it):
revenue/positive → mint or ghost; blockers (Missed Calls) → coral.

### Elevation (2-tier, improvement over reference's flat borders)
- Resting card: `rounded-2xl bg-card ring-1 ring-foreground/8 shadow-[0_1px_2px_rgba(16,16,29,.04)]`
- Interactive/hover: `shadow-[0_8px_24px_-12px_rgba(16,16,29,.18)] ring-foreground/12` + `transition`
- Nested action cards inside a card: `rounded-xl ring-1 ring-foreground/6` (no shadow)

### Typography
- Display title: mixed weight — lead word `font-extrabold`, tail `font-normal text-foreground/80`
  (e.g. **Command** Center). `text-4xl md:text-5xl tracking-tight`.
- Eyebrow: `text-[0.72rem] font-bold uppercase tracking-[0.12em] text-[--cc-eyebrow]`
- Body/muted: `text-sm text-muted-foreground`, micro-labels `text-[11px] uppercase tracking-wide`
- Existing Geist Sans (no new font).

### Motion (respect `prefers-reduced-motion`)
- Module switcher: sliding active pill indicator (`transition-transform`)
- KPI cards: subtle `hover:-translate-y-0.5` lift
- Chart: path `draw-in` on mount via `stroke-dasharray` animation
- Approval transition: quick color flash on the card as it moves to terminal state

### Accessibility
- Tap targets ≥44px; visible focus `ring-3 ring-ring/50`
- `aria-pressed` on switcher tabs, `aria-current` on sidebar; semantic `<nav>/<main>/<aside>`

---

## Data mapping: existing → Command Center modules
| Module | Source data | Phase |
|--------|------------|-------|
| Mission | prospects (counts/tiers), leads (new), scraperJobs (recent) | live in P2 |
| Radar | account_signals (severity/category), prospects (sourcing signals) | live in P2 |
| Campaigns | ai_outputs (cold emails/follow-ups), prospects (generated) | live in P2 |
| Approvals | prospects (status=generated) + leads (status=new) — the human gate | live in P2 |
| Reports | pipeline roll-up across tables | live in P2 |
| AI CMO | guarded chat shell; guardrails from seed | seed (P1), `/api/command-center/chat` (P2) |

---

## Phase 0 — Branch setup + cleanup ✅ DONE
```bash
git merge origin/main
git merge e4b3da3  # tenant/signal tables
git rm -r --cached .npm-cache/ && echo ".npm-cache/" >> .gitignore
```

## Phase 1 — Data + types (`lib/command-center/`) ✅ DONE
- `schema.ts` — DraftStatus, Priority, Metric, Signal, PainCluster, Campaign, Guardrail, Draft, Report, Recommendation
- `approval-state-machine.ts` — `canTransition()`, `transition()`, `queueCounts()`
- `seed.ts` — 5 KPIs, 4 signals, 3 pain clusters, 7 guardrails, 4 drafts, report, 3 recs

## Phase 2 — Command Center UI ✅ DONE

### Route & shell
- `app/(dashboard)/dashboard/command/page.tsx` — server component, passes seed data
- `components/command-center/CommandCenterShell.tsx` — client; owns `activeModule` + `mode` state

### Responsive 3-column grid
- **Desktop ≥1024px:** `grid grid-cols-[232px_minmax(0,1fr)_300px]`
- **Tablet 640–1023px:** sidebar hidden, mobile strip shown; context rail at bottom
- **Mobile <640px:** single column; horizontal scroll-strip nav; context rail at bottom

### Components built
- `Sidebar.tsx` — logo, module nav (active = ghost tint + left bar), deep links, foot gradient
- `CommandCenterHeader.tsx` — eyebrow, mixed-weight title, status cards, pill row, sliding switcher
- `ContextRail.tsx` — mode cards (Live/Demo/Tutorial) + HITL guardrail card
- `ModuleMission.tsx` — KPI strip, SVG draw-in chart, exec recommendation, growth loop 01–05, AI recs
- `ModuleRadar.tsx` — signal cards (confidence bar + source always shown), pain cluster cards with hooks
- `ModuleCampaigns.tsx` — campaign builder (read-only) + safety gates (Allowed=mint / Blocked=coral)
- `ModuleApprovals.tsx` — draft queue, state machine, color-flash, terminal states muted
- `ModuleReports.tsx` — weekly brief + manual-publishing amber callout
- `ModuleAiCmo.tsx` — guardrail scope pills + canned guardrail-aware chat + HITL footer

## Phase 3 — Integration ✅ DONE
- `app/(dashboard)/layout.tsx` — Command added as first nav link
- `app/globals.css` — `--cc-*` token block scoped to `.command-center` (light + dark)
- `CLAUDE.md` — Command Center module map added
- `.gitignore` — `.npm-cache/` added

---

## Next: Phase 2 (live data wiring)
| Module | What to wire | Query / source |
|--------|-------------|----------------|
| Mission | Real KPI counts | `db.select(count).from(prospects)`, `leads`, `scraperJobs` |
| Radar | Live account_signals | `db.select().from(accountSignals).where(eq(status,'open'))` |
| Campaigns | Live ai_outputs | `db.select().from(aiOutputs).where(eq(type,'coldMessage'))` |
| Approvals | prospects status=generated | `db.select().from(prospects).where(eq(status,'generated'))` |
| Reports | Pipeline roll-up | Aggregate across tables in server component |
| AI CMO | Real chat endpoint | `POST /api/command-center/chat` → Anthropic SDK |

---

## Conventions
- No `src/` directory — code in `app/`, `components/`, `lib/`, `db/`
- Reuse `@/components/ui/*`, `cn()`, lucide-react, tw-animate-css
- No new dependencies (chart is hand-rolled SVG)
- Auth: HMAC session via `ph_session` cookie (`lib/auth/session.ts`)
- Env validation: `lib/env.ts` (Zod, throws if required vars missing)

## Design invariants (never violate)
- Every Radar signal shows confidence % + source citation
- Guardrails are display-only — no toggles, no auto-actions
- Approvals state machine: `draft → approved|rejected|archived` (terminal = no further actions)
- Nothing publishes without manual human approval
