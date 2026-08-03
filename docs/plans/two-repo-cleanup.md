# Service Ghost Two-Repo Consolidation

Status: planned  
Updated: 2026-08-03

## Overview

Collapse strategy + marketing into `serviceghost` (Job Capture as masterbrand), simplify the lab to `serviceghost.dev/{slug}` (drop the mediloop subdomain), preserve branch-only work from prior sessions, and adopt a speed-oriented offer launch structure.

## Target goal

**Canonical product:** Grand Slam: Job Capture Launch for owner-operated roofing, HVAC, plumbing, and electrical — productized GHL lead-capture + AI phone Ghost (~72 business hours), then Capture → Convert → Compound → Create.

Everything else is **adjacent experimentation** that can go live quickly without polluting the masterbrand.

## Domain model (simplified)

| Host | Role |
|------|------|
| `serviceghost.ai` | Masterbrand marketing app (Job Capture) |
| `serviceghost.dev/{slug}` | Lab + client reports + offer experiments (single apex) |
| ~~`mediloop.serviceghost.dev`~~ | Retire — 301 to `serviceghost.dev/mediloop` |

No per-offer subdomains by default. New landing = new folder + registry entry → live at `https://serviceghost.dev/{slug}`.

```mermaid
flowchart LR
  subgraph primary [serviceghost]
    Docs[docs + research]
    Site[serviceghost.ai Job Capture]
  end
  subgraph lab [serviceghost-dev]
    Apex[serviceghost.dev]
    Mediloop["/mediloop"]
    Consult["/consult"]
    Next["/{new-slug}"]
  end
  Archived[service-ghost archived]
  Archived -->|"migrate"| Docs
  Next -->|"graduate winner"| Site
  Mediloop --> Apex
  Consult --> Apex
```

| Repo | Role | Keep? |
|------|------|-------|
| [`serviceghost`](https://github.com/thesovereignman/serviceghost) | Strategy brain + `serviceghost.ai` | Yes — survivor |
| [`serviceghost-dev`](https://github.com/thesovereignman/serviceghost-dev) | Lab on `serviceghost.dev/{slug}` | Yes |
| [`service-ghost`](https://github.com/thesovereignman/service-ghost) | Strategy clone → archive after migrate | Archive |

---

## Do-not-lose inventory (prior sessions / branches)

Cloud agent transcripts outside a given environment may not be accessible, but PR footers and branches capture the work. Snapshot these **before** pruning.

### Must snapshot into `serviceghost` (high value)

| Source | What | Destination |
|--------|------|-------------|
| `service-ghost` main `docs/` + `research/2026-07-31/` | Canonical Job Capture positioning + landscape | `docs/positioning/`, `research/2026-07-31/` |
| `service-ghost` PR #1 `cursor/neurosymbolic-ai-research-379f` | NeSy → SG memory architecture | `research/2026-08-01/` (internal only) |
| `serviceghost` main `research/` senior-care kit | East Bay GTM | `research/adjacent/senior-care/` |
| `serviceghost` `claude/video-sprint-2026-07-24` (PR #4) | Sovereignty/CCE content library + SG market brief | `research/adjacent/sovereignty-cce/` + `content/` (adjacent) |
| `serviceghost` orphan `reports` branch | `reports.serviceghost.co` strategy HTML hub | `archive/reports-hub/` (keep deploy docs) |

### Keep outside SG core (adjacent repos / off-brand)

| Source | Action |
|--------|--------|
| [`thesovereignman/zurvn`](https://github.com/thesovereignman/zurvn) + `service-ghost` PR #4 / `axon/` | Already has own repo — do not merge into SG; close SG PR; drop `axon/` from archived strategy repo |
| `service-ghost` PR #2 LGPSM 404 | Off-brand — close / leave on branch only |
| `prospecting-hub` (named in Consult Desk PR #5) | **Does not exist** — was aspirational; `serviceghost` is the marketing target |
| `personalbrand`, `sales-council`, `local-domination-case-study`, `marketingskills` | Related portfolio tools; link from README if useful, do not merge |

### Stale / safe to close after snapshot

- `serviceghost-dev` PR #2 (outdated AGENTS.md), PR #3 (no-op vs main)
- Superseded `claude/serviceghost-content-ideas-*`, skill-only branches after snapshotting anything unique
- Legacy Sparq HTML on `cursor/aiconsult-landing-page-735c` — optional archive copy only

Related Cursor agent IDs (for human reference): `bc-eb400999` Consult Desk, `bc-bedaafeb` NeSy, `bc-e331168c` Axon/zurvn, `bc-482fe3cc` LGPSM. Claude Code session on video sprint: `session_01DGh7uWThTThaSLx6JkHCmX`.

---

## Phase 0 — Snapshot branch-only assets

On a `serviceghost` feature branch:

1. Copy NeSy research from `service-ghost` PR branch
2. Copy `content/` + `research/market-brief-serviceghost-cce-2026-07.md` from video-sprint branch into adjacent paths
3. Copy `reports` branch HTML into `archive/reports-hub/`
4. Commit as “preserve prior session artifacts” before any archive/close work

---

## Phase 1 — Migrate strategy into `serviceghost`

- Add working definition + landscape/competitor research from `service-ghost`
- Relocate senior-care under `research/adjacent/senior-care/`
- Rewrite `README.md`: Job Capture definition, repo map, domain map (`ai` vs `dev`), experiment→promote rule
- Do **not** bring `axon/` / zurvn / LGPSM into primary

Then archive `service-ghost` to a pointer README.

---

## Phase 2 — Rewrite `serviceghost.ai` to Job Capture

Primary files: `app/layout.tsx`, `app/page.tsx`, `components/data.ts`, plus pricing/products/solutions/about/manifesto/contact.

Rules:

- Brand-first Job Capture hero for trades
- Cut fictional SOC2/G2/“600+ SMBs” / mega-product grid
- Honest contact (no fake submit success)
- Keep existing fonts/CSS; messaging rewrite only — unless superseded by approved design documents (to be added under `docs/design/` when shared)

Deploy decision: prefer current simple path (Vercel-style); leave Cloudflare Workers PR #1 unmerged unless chosen later (Workers Builds already failing).

---

## Phase 3 — Lab apex: `serviceghost.dev/{slug}`

Retire subdomain-first hosting. Concrete changes in `serviceghost-dev`:

1. **Move mediloop off root:** `index.html` → `mediloop/index.html`; new root index = simple lab directory or redirect to `/mediloop`
2. **`sites.json`:** set lab host to `serviceghost.dev`; mediloop → `path: "/mediloop"`; `vercelProjectName` rename away from `mediloop.serviceghost.dev` when Vercel project is renamed (or keep project id, change public host only)
3. **Scripts/docs:** update `scripts/new-site.sh`, `scripts/sync-vercel-config.mjs`, `framework/LOOP.md`, `.cursor/rules/landing-page-loop.mdc`, schemas/templates — preview URL becomes `https://serviceghost.dev/{slug}`; stop creating `{slug}.serviceghost.dev` CNAMEs by default
4. **DNS:** attach apex (+ www) `serviceghost.dev` to the Vercel project; 301 `mediloop.serviceghost.dev` → `serviceghost.dev/mediloop`
5. **Consult Desk:** host adjacent experiment at **`serviceghost.dev/consult`** first (fast path, no marketing-repo blocker). Keep optional later promote to `serviceghost.ai/consult` via drop-in. Update/remove current redirects that force `/consult` → `serviceghost.ai/consult` until that graduate step happens
6. Fix light debt: schema `domainStatus`, `sparq_event` → `sg_event`, deprecate `integrations/` stub

---

## Phase 4 — Speed structure recommendations (adopt as repo convention)

These are the operating rules so launch stays fast after cleanup:

### 1. Two hosts, one job each
- Ship masterbrand narrative only on `serviceghost.ai`
- Ship every unproven offer/client page on `serviceghost.dev/{slug}` same day

### 2. Offer registry as source of truth
Add `offers.json` (or extend `sites.json`) with: `slug`, `status` (`idea|live|graduated|killed`), `brief`, `path`, `owner`, `hypothesis`, `cta`. Agents never invent a one-off folder outside the registry.

### 3. One command to go live
Keep/extend `./scripts/new-site.sh {slug}` so the loop is:

`brief → scaffold → build → sync → PR → live at serviceghost.dev/{slug}`

Done means: OG image, lead capture wired, registry entry, path URL verified. No custom DNS for experiments.

### 4. Graduate, don’t fork forever
Promotion checklist into `serviceghost`: Next route (or rewrite), nav decision (link or noindex), analytics event rename, lab page either redirects to `.ai` or stays as campaign mirror. Kill losers by setting status + optional noindex — do not leave zombie drafts.

### 5. Content layout in primary repo
```
serviceghost/
  docs/positioning/     # canonical truth
  docs/plans/           # consolidation and execution plans
  docs/design/          # approved site design documents (when shared)
  research/YYYY-MM-DD/  # dated strategy
  research/adjacent/    # senior-care, sovereignty-cce, etc.
  archive/              # reports-hub and frozen artifacts
  app/                  # masterbrand only
```

### 6. Agent contract
Root `AGENTS.md` in both survivors stating: Job Capture is default; new offers go to lab; never overwrite another slug; never put adjacent claims on the `.ai` homepage.

### 7. Deploy simplicity
- Lab: static Vercel, no package.json required
- Masterbrand: Next.js on one platform (pick Vercel; defer Cloudflare until green)
- No cross-repo monorepo tooling — README cross-links only

---

## Phase 5 — Hygiene

- Archive `service-ghost` after migration
- Close: LGPSM #2, zurvn #4 (points at own repo), stale sparq PRs, obsolete AGENTS PR
- Merge or snapshot-then-close video-sprint #4 and NeSy #1
- Document domain map in both READMEs

---

## Execution order

1. Snapshot branch-only assets into `serviceghost`
2. Migrate strategy/docs + README
3. Rewrite Job Capture marketing copy (guided by `docs/design/` when available)
4. Retarget lab to `serviceghost.dev/{slug}` (incl. mediloop move + Consult Desk live on lab)
5. Add offers registry + AGENTS speed rules
6. Archive `service-ghost` + close stale PRs

## Todos

- [ ] Snapshot do-not-lose branch-only assets into `serviceghost` under `research/adjacent/` or `archive/` before any branch pruning
- [ ] Migrate `service-ghost` positioning + research into `serviceghost`; relocate senior-care under `research/adjacent/`; rewrite README
- [ ] Rewrite Next.js copy/IA to Job Capture / trades positioning (plus design docs when shared)
- [ ] Retarget `serviceghost-dev` to `serviceghost.dev/{slug}`: move mediloop to `/mediloop`, update sites/scripts/LOOP, apex DNS + redirects
- [ ] Ship Consult Desk as adjacent experiment at `serviceghost.dev/consult` (lab-first)
- [ ] Add offers registry, one-command new-offer scaffold, and AGENTS/README launch rules
- [ ] Archive `service-ghost` to pointer README; close stale/off-brand PRs; leave zurvn/LGPSM/personalbrand outside SG core
