# Prospecting Hub redesign + lean CRM — scope

**Status:** PLAN ONLY. Do not merge as product code. Do not apply migrations. Do not deploy. Do not submit forms on Vercel previews (they hit the live DB, SES, and GoHighLevel).

**Date:** 2026-10-09  
**Branch:** `cursor/hub-redesign-scope-1e7c`  
**Canon:** Service Ghost (external). Prospecting Hub = internal operator tool only.  
**Offers on the live homepage:** Ghost System **$4,997** · Ghost Managed **$497/mo** · free Job Leak Scorecard.  
**Cost lock:** **$0 added monthly.** Rebuild inside this Next.js / TypeScript / Tailwind / Supabase (Drizzle) app. Do not stand up Atomic CRM as a second product, do not add Attio / HubSpot / Clerk / a second Postgres.

Wireframes (Daylight + v1 fixture recreations): [`hub-wireframes/`](./hub-wireframes/).

---

## Why this exists

v1 is two mismatched shells:

1. **`/dashboard`** — gray shadcn “Prospecting Hub” for Maps scrapes, AI cold copy, and a four-status inbound table named “CRM.”
2. **`/ops`** — a marketing-chrome scaffold that tells operators to run the desk in GHL until Lightning cash.

Daily work (Jason + setters like Jeth) actually happens in **GHL sales** (dials, texts, calendar) plus email + a spreadsheet-shaped leads table. Scorecard Path A lives on prospect detail; Scorecard 3.0 autoflow is **off** and its table is **not applied**. Command Center is **seed data**. There is no deal kanban for Ghost System / Ghost Managed, no activity timeline, no tasks, no company page.

The brand already designed an Operator Desk (`brand/design_handoff/designs/Operator Desk.dc.html`) in Daylight (warm paper, serif headlines, madder CTA). v1 ignored it.

---

## 1. Inventory of v1

Screenshots below are **static fixture recreations** of the live routes. The Next app was not booted; production Postgres was not queried. `/dashboard/prospects/demo` is a fixture route in code, but this environment has no `.env.local` / `node_modules` to render it.

![v1 dashboard](./hub-wireframes/v1-dashboard.png)

![v1 ops triage](./hub-wireframes/v1-ops-triage.png)

![v1 prospect detail](./hub-wireframes/v1-prospect-detail.png)

![v1 leads](./hub-wireframes/v1-leads.png)

### 1.1 Routes (operator / hub)

Auth: HMAC cookie `ph_session` (`lib/auth/password.ts`). `proxy.ts` gates `/dashboard`, `/ops`, `/api/jobs` **in production only**. Single shared `APP_PASSWORD` — no roles.

| Route | File | What it does | Daily use |
|-------|------|----------------|-----------|
| `/login` | `app/login/page.tsx` | Password gate | Yes |
| `/dashboard` | `app/(dashboard)/dashboard/page.tsx` | Prospect **status counts** (sourced→sent), “ready for AI copy” CTA, recent scrape jobs | Low — scrape pipeline, not sales |
| `/dashboard/command` | `…/command/page.tsx` | Command Center shell | **None** — seed only (`lib/command-center/seed.ts`) |
| `/dashboard/sourcing` | `…/sourcing/page.tsx` | Niche + city → Apify Google Maps scrape | Jason list-building |
| `/dashboard/prospects` | `…/prospects/page.tsx` | Filterable table, bulk “Generate copy” | Occasional |
| `/dashboard/prospects/[id]` | `…/prospects/[id]/page.tsx` | Contact, AI copy, Path A scorecard editor, email link | Path A ops |
| `/dashboard/prospects/demo` | `…/prospects/demo/page.tsx` | Fixture Precision Roofing (no DB) | Screenshots |
| `/dashboard/jobs` | `…/jobs/page.tsx` | Apify job list, 4s poll via `/api/jobs` | While scrapes run |
| `/dashboard/leads` | `…/leads/page.tsx` | Inbound `leads` rows, status dropdown new/contacted/won/lost | Closest thing to a CRM |
| `/dashboard/tenants` | `…/tenants/page.tsx` | Read-only tenant registry + open `account_signals` | Unused until CRM webhook configured |
| `/ops` | `app/(ops)/ops/page.tsx` | Scaffold: “run the desk from GHL” | Dead end |
| `/ops/triage` | `app/(ops)/ops/triage/page.tsx` | Assessment leads + in-flight Path A scorecards; “View in CRM” → `/dashboard/leads` | Partial |
| `/client` | `app/(marketing)/client/page.tsx` | Client Desk scaffold (not hub) | Out of scope |

Public surfaces that **feed** the hub (not hub UI): `/` hero scan, `/assessment`, `/contact`, `/waitlist`, `/scorecard/[id]` (Path A), `/scorecard/[id]/v3` (3.0), `/book` (GHL calendar iframe).

`/team/*` is shareable handouts (noindex). Not behind `APP_PASSWORD` on purpose (cookie also unlocks lead PII).

### 1.2 Layouts / chrome

| File | Role |
|------|------|
| `app/(dashboard)/layout.tsx` | Top nav: Command, Dashboard, Sourcing, Prospects, Jobs, Leads, Tenants + Sign out. **Not Daylight.** |
| `app/(ops)/layout.tsx` | Marketing wool grain; no analytics tags (PII). `/ops` still looks like the public site. |
| `proxy.ts` | Tenant subdomain rewrite + auth gate |
| `components/auth/LoginForm.tsx` · `SignOutButton.tsx` | Session mint / clear |

### 1.3 Components (hub)

| Area | Files | Does |
|------|-------|------|
| Prospects | `ProspectsTable`, `ProspectFilters`, `ProspectDetail`, `EditableField`, `ScorecardTeaser` | Table, filters, status machine, Path A scorecard form + email/copy/share |
| Leads | `LeadsTable` | Optimistic status update only |
| Sourcing | `SourcingForm` | Starts Apify run |
| Jobs | `JobsTable` | Polls `/api/jobs` |
| Command | `CommandCenterShell`, `Sidebar`, `CommandCenterHeader`, `ContextRail`, `ModuleMission`, `ModuleRadar`, `ModuleCampaigns`, `ModuleApprovals`, `ModuleReports`, `ModuleAiCmo` | Seed UI, OpenCMO-inspired (`--cc-*` tokens). **Not live data.** |
| UI kit | `components/ui/*` | shadcn button/input/badge/table primitives |

### 1.4 Server actions

| Action | File | Does |
|--------|------|------|
| `loginAction` / `logoutAction` | `app/login/actions.ts` | Cookie |
| `startSourcingAction` | `dashboard/sourcing/actions.ts` | Insert `scraper_jobs`, start Apify |
| `generateBulkAction` | `dashboard/prospects/actions.ts` | Anthropic copy → `ai_outputs`, status=`generated` |
| `updateAiField` / `updateProspectStatus` | `prospects/[id]/actions.ts` | Edit copy / advance sourced→…→replied or dead |
| `upsertScorecard` / `updateScorecardStatus` / `emailScorecardLink` | `prospects/[id]/scorecard-actions.ts` | Path A write + SES/Resend send → status `delivered` |
| `updateLeadStatus` | `dashboard/leads/actions.ts` | new/contacted/won/lost |
| `submitAssessment` / `submitHeroAssessment` | `app/(marketing)/assessment/actions.ts` | Insert lead, Jason notify, confirmation email, GHL upsert, enqueue 3.0 if flag on |
| `submitContactLead` | `contact/actions.ts` | Same pattern, source=`contact` |

### 1.5 API routes

| Route | Auth | Does |
|-------|------|------|
| `POST /api/apify-webhook` | `APIFY_WEBHOOK_SECRET` | Ingest Maps dataset, qualify, Gold/Silver → GHL |
| `GET /api/recover-stuck-jobs` | `CRON_SECRET` | 5-min cron, reconcile Apify |
| `GET /api/jobs` | session | Poll scraper jobs |
| `POST /api/crm-webhook` | `CRM_WEBHOOK_SECRET` (503 if unset) | Tenant provision from generic CRM events |
| `GET /api/signals/run` | cron | Tenant health signals |
| `POST /api/scorecard/job` | cron | Run one 3.0 job (flag off → 503) |
| `GET /api/scorecard/drain` | cron 5 min | Drain queued 3.0 jobs (no-op when off) |
| `GET /api/health` | public | Liveness |

**Not on main (PR 81):** `POST /api/closing/qualify`, `POST /api/closing/ghl-webhook`.

### 1.6 Lib (hub-adjacent)

| Path | Role |
|------|------|
| `lib/ghl/client.ts` · `sync-prospect.ts` · `sync-lead.ts` | Sales-location upsert + tags. Never overwrite tags on upsert. |
| `lib/apify` | Maps scrape |
| `lib/qualification/score.ts` · `lib/presence/*` | Gold / silver / skip |
| `lib/ai/generate.ts` | Cold copy |
| `lib/scorecard/autoflow/*` | 3.0 (off). Table staged, not applied. |
| `lib/leads/notify.ts` · `lib/email/*` | SES preferred, Resend fallback |
| `lib/tenants/*` · `lib/signals/health.ts` | Multi-tenant blueprint; not sales CRM |
| `lib/command-center/*` | Seed Command Center |
| `lib/auth/password.ts` | Single-user HMAC |

### 1.7 Tables (Drizzle `db/schema.ts`)

**Applied** (migrations `0000`, `0001`):

| Table | Role |
|-------|------|
| `scraper_jobs` | Apify runs |
| `prospects` | Scraped companies. Status: sourced, qualified, generated, reviewed, sent, replied, closed, dead. Tier: gold/silver/skip |
| `prospect_scorecards` | One Path A scorecard per prospect (gold/silver). Story leaks + timers + 7+5 rubric |
| `ai_outputs` | One AI copy blob per prospect |
| `leads` | Inbound marketing. Status: new/contacted/won/lost. Sources include assessment, contact, waitlist, … |
| `tenants` · `landing_pages` · `landing_page_sections` | Client subdomain pages |
| `account_signals` | Tenant health |
| `webhook_deliveries` | Raw CRM webhook log |

**Staged, not applied:**

| Migration | Table / cols | Where |
|-----------|----------------|-------|
| `0002_scorecard_v3_autoflow.sql` | `scorecard_v3_reports` | On main, comment says wait for Jason |
| `0003_scorecard_v3_attempts.sql` | `attempts` on v3 reports | **PR 79** |
| `0004_leads_attribution.sql` | `leads.attribution` | **PR 80 (closed, unmerged)** |
| `0005_lead_closing.sql` | `leads.qualification`, `leads.report_unlocked` | **PR 81** |

There are **no** deals, notes, tasks, activities, operators, or GHL id columns.

### 1.8 Scripts (hub)

`scripts/backfill-ghl-gold-silver.ts`, `scripts/seed-prospects.ts`, plus scorecard generators (not CRM).

### 1.9 What v1 does *not* do

- Deal pipeline for Ghost System / Ghost Managed  
- Activity timeline  
- Notes / tasks  
- Booked / showed / no-show  
- Qualify answers (PR 81)  
- Multi-user roles (Jason vs Jeth)  
- Daylight visual language on `/dashboard`  
- Bidirectional GHL (outbound contact upsert only)

---

## 2. Operator jobs to be done

Sources: `/team/setter`, `/team/benjamin`, `/team/shadin`, `docs/GHL-DIAL-QUEUE.md`, `docs/SES-INTEGRATION.md`, PR 81 closing flow.

| Job | Who | Today | Hub v2 should |
|-----|-----|-------|----------------|
| **Daily triage** | Jason | Email notify + `/dashboard/leads` + GHL | **Today** inbox: new assessments, 3.0 jobs, Path A waiting, booked today, no-shows, tasks due |
| **Scorecard Path A** | Jason | Prospect detail form → email private `/scorecard/[id]` | Same write path, from company page + Scorecards queue. Hold-send stays operator-triggered |
| **Scorecard 3.0** | Jason (flag off) | Form enqueue; drain cron; no ops UI | Job watcher: queued / running / ready / failed / cost. Review before teaser if desired |
| **Follow-up** | Jason + Jeth | GHL conversations + memory | Hub **tasks** + notes. Do not duplicate SMS |
| **Booked / showed / no-show** | Jeth logs in GHL; Jason often blind | GHL calendar; PR 82 tracks `launch_call_booked` in PostHog only | Webhook → Hub activity + stage. No-show creates setter task (PR 81) |
| **Closing flow (PR 81)** | Owner on `/v3` | Not merged. Qualify → `/book`; $97 unlock stub; GHL webhook booked/showed/no_show/won/lost | Store qualify JSON on the company; stage moves; $97 flag on the deal; no-show → Jeth task |
| **Ghost System $4,997** | Jason closes | GHL pipeline (or not) | Deal type `ghost_system`, amount 4997, stages through deposit |
| **Ghost Managed $497/mo** | Jason | Continuity after install | Deal type `ghost_managed`, amount 497, status live/paused. Fulfillment still Shadin in client GHL |
| **Cold dial Gold/Silver** | Jeth | GHL smart lists + power dialer | **Stay in GHL.** Hub may show last disposition if we webhook it; never a second dialer |
| **List building** | Jason | `/dashboard/sourcing` | Keep as a secondary “Sourcing” module, not the home screen |
| **Fulfillment** | Shadin | Client GHL snapshot | Out of hub MVP. Optional later: won deal → tenant |

Non-negotiables from setter handout: book Launch Calls; say Scorecard never “audit”; no fake proof; every live connect ends booked · Scorecard+follow-up · or hard no.

---

## 3. Proposed information architecture

**One operator app** at `/hub` (or evolve `/ops` once it is real). Feature flag `HUB_V2_ENABLED`. v1 `/dashboard` remains until cutover.

Visual: Daylight from `brand/design_handoff/README.md` — paper `#F5F0E3`, ink `#1A162E`, madder `#A33124` **only** on the primary CTA (+ optional eyebrow). Instrument Serif headlines, Geist/system body, IBM Plex Mono meta. `border-radius: 0`. Rebuild natively; do not port `support.js` or `.dc.html`.

![Today](./hub-wireframes/today.png)

![Pipeline](./hub-wireframes/pipeline.png)

![Company detail](./hub-wireframes/lead-detail.png)

![Scorecards](./hub-wireframes/scorecards.png)

![Tasks](./hub-wireframes/tasks.png)

![Settings](./hub-wireframes/settings.png)

### Screens

| Screen | Route (proposed) | Job |
|--------|------------------|-----|
| **Today / inbox** | `/hub` | Ranked work: scorecards waiting, 3.0 ready, booked today, no-shows, tasks due, qualify just in |
| **Pipeline** | `/hub/pipeline` | Deals kanban only (money). Not scrape statuses |
| **Company** | `/hub/c/[id]` | People, deal, Path A + 3.0 links, timeline, notes, tasks. “Open in GHL” |
| **Scorecards** | `/hub/scorecards` | Unified Path A + 3.0 queue, 24h clock |
| **Tasks** | `/hub/tasks` | Due / mine / no-shows |
| **Settings** | `/hub/settings` | Flags, operators (later), GHL field keys (read-only checklist) |
| **Sourcing** (secondary) | `/hub/sourcing` | Existing scrape UI, restyled |

Park Command Center and Tenants behind Settings → “Lab” until they have live data. Client Desk `/client` stays a separate fence.

### Pipeline columns (sales)

Align with PR 81 + GHL minimum stages, names operators already use:

`new` → `scorecard_in_flight` → `scorecard_sent` → `qualified` → `booked` → `showed` → `no_show` → `won_system` | `won_managed` | `lost`

Won splits Ghost System vs Ghost Managed rather than a generic “won.” Deposit / install / live can be **substatus** on the won deal so the kanban stays six-ish columns.

Scraped `prospects.status` (sourced/generated/sent) is **sourcing**, not this board.

### Brand Operator Desk vs this CRM

The 2026-08 handoff Operator Desk is a **concierge writing bench** (findings, send, seats). Keep that as the Path A / 3.0 **editor** inside Scorecards, not as the only home screen. Home is Today (money + queue). Do not rebuild the six-seat waitlist UI in MVP.

---

## 4. Atomic CRM — what to port

Upstream: [marmelab/atomic-crm](https://github.com/marmelab/atomic-crm) (MIT, Marmelab). Demo/docs: [marmelab.com/atomic-crm/doc](https://marmelab.com/atomic-crm/doc). REST surface: [atomic-crm-api](https://marmelab.com/atomic-crm/doc/developers/atomic-crm-api).

**License:** MIT. If we copy files: keep copyright headers, add `NOTICE` or a short credit in this plan + `package.json` comment. We are **not** forking the Vite app.

**Do not** vendor shadcn-admin-kit, their Supabase Auth (Google/Azure/Keycloak/Auth0), inbound email CC capture, or integer serial PKs. This app is Next App Router + UUID + HMAC. Schema quirks we must **not** copy: integer ids, `email_jsonb`, required `sales_id` on every contact ([issue 264](https://github.com/marmelab/atomic-crm/issues/264)).

### Port (patterns + UI behavior, rewritten in our stack)

| Atomic piece | Why | Maps onto |
|--------------|-----|-----------|
| **Deals kanban** | Only missing sales surface | New `deals` |
| **Company page** | One place for the trade | `prospects` and/or new `companies` wrapping `leads` |
| **Contact on company** | Owner vs company | `leads` + optional `contacts` |
| **Activity timeline** | “What happened” | New `activities` + GHL webhook rows |
| **Notes** | Operator memory | New `notes` (not GHL notes — those are in Conversations) |
| **Tasks** | No-show setter call, review 3.0 | New `tasks` |
| **Import/export CSV** | Optional later | Skip MVP |

### Skip (cost, duplication, or wrong product)

| Skip | Why |
|------|-----|
| Email CC → notes | SES already transactional; GHL has Conversations; Inbucket/inbound MX is new cost |
| Atomic Auth providers | Extra SaaS; we have APP_PASSWORD |
| Atomic as a hosted second app | Second deploy + second Supabase = not $0 and double entry |
| Generic deal categories (eCommerce/SaaS) | Our types are `ghost_system` / `ghost_managed` |
| Their dashboard onboarding empty-state | We have Today |

### Mapping existing tables

| Ours now | Atomic analogue | v2 decision |
|----------|-----------------|-------------|
| `leads` | contacts (inbound) | Keep. Add `company_id`, `ghl_contact_id`, stage lives on **deal** not on lead status |
| `prospects` | companies (outbound scrape) | Keep for sourcing. Link `company_id` when the same trade appears inbound |
| `prospect_scorecards` | (none) | Keep. FK to company when unified |
| `scorecard_v3_reports` | (none) | Keep. Already FK `lead_id` |
| `ai_outputs` | (none) | Keep on prospect; not a CRM object |
| `tenants` | (none — post-sale) | Fence: not sales hub |
| — | companies | New `companies` **or** treat `prospects`+`leads.business_name` as a view. **Recommend new `companies`** so inbound and scrape can merge without overloading `prospects.status` |
| — | deals | New `deals` |
| — | contact_notes / deal_notes | One `notes` table with `parent_type` |
| — | tasks | New `tasks` |
| — | sales | New `operators` when we leave single-password. MVP: `created_by` text `jason` \| `jeth` |

### Migration sketch (NOT applied)

Number **after** 79/80/81 land. If 79+81 merge first, this is `0006`. Do not steal `0003`–`0005`.

```sql
-- SKETCH ONLY. Do not apply.

CREATE TABLE companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  website_url text,
  niche text,              -- roofing | hvac | plumbing | electrical | other
  city text,
  phone text,
  ghl_contact_id text,     -- sales location contact
  prospect_id uuid REFERENCES prospects(id),
  primary_lead_id uuid REFERENCES leads(id),
  UNIQUE (ghl_contact_id)
);

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id),
  ADD COLUMN IF NOT EXISTS ghl_contact_id text;

ALTER TABLE prospects
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id),
  ADD COLUMN IF NOT EXISTS ghl_contact_id text;

CREATE TABLE deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  company_id uuid NOT NULL REFERENCES companies(id),
  lead_id uuid REFERENCES leads(id),
  -- ghost_system | ghost_managed
  sku text NOT NULL,
  amount_cents integer NOT NULL,  -- 499700 | 49700
  -- new | scorecard_in_flight | scorecard_sent | qualified | booked
  -- | showed | no_show | won | lost
  stage text NOT NULL DEFAULT 'new',
  -- deposit | installing | live | paused | churned (won only)
  substatus text,
  ghl_opportunity_id text,
  closing_variant text,           -- free_call | paid_197 (PR 81)
  report_unlocked boolean NOT NULL DEFAULT false,
  qualification jsonb,            -- PR 81 answers if 0005 not used on leads
  lost_reason text
);

CREATE TABLE notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  company_id uuid NOT NULL REFERENCES companies(id),
  deal_id uuid REFERENCES deals(id),
  author text NOT NULL,           -- jason | jeth | system
  body text NOT NULL
);

CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  company_id uuid NOT NULL REFERENCES companies(id),
  deal_id uuid REFERENCES deals(id),
  title text NOT NULL,
  assignee text NOT NULL,         -- jason | jeth
  due_at timestamptz,
  completed_at timestamptz,
  source text NOT NULL DEFAULT 'manual'  -- manual | ghl_noshow | scorecard
);

CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  company_id uuid NOT NULL REFERENCES companies(id),
  deal_id uuid REFERENCES deals(id),
  kind text NOT NULL,             -- note | task | stage | scorecard | ghl | qualify | unlock
  summary text NOT NULL,
  payload jsonb
);

CREATE INDEX deals_stage_idx ON deals (stage);
CREATE INDEX tasks_assignee_due_idx ON tasks (assignee, due_at)
  WHERE completed_at IS NULL;
```

Backfill (later, script, not this PR): one `companies` row per distinct `leads` email/domain; attach gold/silver `prospects` by phone/website; one `deals` row per inbound assessment in `new`.

---

## 5. GHL boundary

**GHL sales location keeps:** calls, texts, Conversations, calendar, power dialer, Gold/Silver smart lists, Launch Call reminders (T−1 day / T−1 hour SMS).

**Client GHL keeps:** Job Capture installs, Ghost Agent tools. Never the sales PIT.

**Hub keeps:** scorecard ops, notes, tasks, deal stage, qualify answers, Today inbox.

**Sync (avoid double entry)**

| Direction | Event | Fields |
|-----------|-------|--------|
| Hub → GHL | Inbound lead (already) | upsert contact; tags `serviceghost.ai` + `Assessment` / `Contact Form`; custom `hub_lead_id`, `source`, `business_type` |
| Hub → GHL | Gold/Silver prospect (already) | tags `Gold`/`Silver`; `presence_score`, `qualification_tier`, `hub_prospect_id`, `niche`, `source_city` |
| Hub → GHL | Deal stage change (new) | custom `hub_stage` + tags; **do not** also type the same note in GHL |
| Hub → GHL | Qualify (PR 81) | `trade`, `monthly_inbound_calls`, `monthly_lead_spend`, `closing_variant`, `scorecard_url` (calendar widget params + contact fields) |
| GHL → Hub | Appointment booked / showed / no-show / cancelled | PR 81 `POST /api/closing/ghl-webhook` + PR 82 parent-frame `launch_call_booked`. Write `activities` + move `deals.stage` |
| GHL → Hub | Won / lost | Same webhook. Do not also toggle `/dashboard/leads` status by hand |
| Never | Call body, SMS body, recording | Link “Open in GHL” only |

Field keys to create in the sales location (founder click-ops, $0): existing dial-queue keys plus `hub_lead_id`, `hub_stage`, qualify keys above, optional `utm_source` / `utm_campaign` / `first_touch` (PR 80). Tags on upsert **overwrite** — keep using Add Tags only (`docs/GHL-API.md`).

Jeth’s daily dial path **does not move**. If Hub Today shows “no-show: Lisa,” the action is “open GHL and call,” not a tel: widget that bypasses Conversations logging.

---

## 6. Open PRs 79–82 — overlaps and sequence

| PR | State | What | Collision with this hub |
|----|-------|------|-------------------------|
| **79** | Draft, open | Cap 3.0 autoflow spend; reviews/AIO scoring; **migration 0003 `attempts`** | Touches `db/schema.ts`, `scorecard_v3_reports`, drain runner. Hub Scorecards UI should consume `attempts` / failed state **after** 79 |
| **80** | **Closed, not merged** (2026-10-09) | PostHog paid-funnel; **0004 `leads.attribution`**; GHL utm fields; teaser identity | Dead as a merge. Do not number a hub migration `0004` until the journal is clean. Attribution is still a good column — revive only if Jason wants it |
| **81** | Draft, open, **base = PR 80 branch** | Closing flow: qualify, free call CTA, $97 unlock, GHL webhook booked/showed/no_show/won/lost, setter task; **0005** `qualification` + `report_unlocked` | **Defines Hub pipeline stages.** Hub must rebase after 81 is retargeted onto `main` (it cannot merge while based on closed 80). Inbox + tasks consume this webhook |
| **82** | Draft, open, base `main` | `launch_call_booked` on `/book/confirmed`; GHL postMessage; skip PostHog on `/ops` `/dashboard`; identity stitch | Today “booked” can use this event **and** GHL webhook. Overlaps 80/81 on assessment identity (`ph_distinct_id`). Rebase 81 vs 82 before building Hub listeners |

Also open but **out of sequence** for this CRM: 73 (3.0 `?v=3` UI), 70 (older autoflow), 71/67 (scorecard CSS), 63 (client scorecard schema). Do not stack hub schema on those.

**Recommended sequence (no calendar):**

1. **79** (3.0 correctness/cost) — independent of Hub UI.  
2. **82** onto `main` (booked-call measurement). Hub Today can read PostHog later; webhook is enough.  
3. **Rebase 81 onto `main`** (drop dead 80 base; keep 0005; resolve `runner.ts` / `schema.ts` with 79).  
4. **Hub MVP** (this plan) against existing `leads` + `prospects` + flag, **no new tables** until 81’s 0005 is either merged or explicitly abandoned.  
5. Hub Phase 1 tables (`companies` / `deals` / …) as the next migration after whatever 79+81 used.

Do **not** merge this docs PR into product work. It is a decision record.

---

## 7. Phased plan

Effort is **surface area**, not days. $0 extra monthly at every phase (Vercel + existing Supabase + existing GHL).

### Auth / access

| Phase | Gate |
|-------|------|
| MVP | Same `APP_PASSWORD` + `ph_session`. Add `/hub` to `proxy.ts` `needsAuth`. Flag `HUB_V2_ENABLED=true` only in preview until Jason says production |
| Later | `operators` table (jason / setter / fulfillment). Setter cannot Sign Out of a shared password and should not see raw SES keys; still no Clerk unless Jason wants Google login |

`/ops` already production-gated. Keep `/team` public-noindex.

### Cutover

1. Ship `/hub` behind `HUB_V2_ENABLED` (unset = v1 only).  
2. Jason uses both; Jeth stays in GHL.  
3. When Today + company page replace `/dashboard/leads` + `/ops/triage`, set flag on production.  
4. Leave `/dashboard/sourcing|prospects|jobs` linked from Hub → Sourcing.  
5. Then hide Command from the default nav (seed theater).  
6. Do not delete v1 routes until one full week of flagged use. Redirect `/dashboard/leads` → `/hub` last.

### Phase 0 — MVP (flagged shell, **no new tables**)

**Touch:** new `app/(hub)/` route group, Daylight tokens scoped to `.hub`, Today list from `leads` + `prospect_scorecards` + (if 0002 applied) `scorecard_v3_reports`. Company page = join lead + matching prospect by email/website (best-effort). Notes = reuse `leads.notes` textarea (ugly but shippable).

**Do not:** kanban, operators, GHL stage write, Command rewrite.

**Risk:** dual UI confusion if flag on in production too early. Mitigate: preview-only flag.

**Depends:** none of 79–82 strictly. Better after 81 webhook exists.

### Phase 1 — Pipeline + activities

Apply sketch tables (after 79/81 journal). Kanban on `deals`. Stage change writes `hub_stage` to GHL. Ingest PR 81 webhook → stage + no-show `tasks`.

**Risk:** double entry if Jeth also moves GHL opportunities. Mitigate: Hub is source of truth for **stage**; GHL is source of truth for **communications**. Document in `/team/setter`.

### Phase 2 — Scorecards unified

Path A editor in Daylight (port Operator Desk writing bench, native). 3.0 job panel (status, cost, retry from PR 79 `attempts`). 24h oldest-waiting on Today.

**Depends:** 79 merged for honest 3.0 status. `SCORECARD_AUTOFLOW_ENABLED` still Jason’s switch.

### Phase 3 — Tasks, roles, cutover

Task list, assignee, Today ranking. Optional `operators`. Hide v1 nav. Backfill script for companies.

**Stop before:** inbound email parsing, second dialer, Attio, MotherDuck, Clerk, Atomic CRM fork, Client Desk, fulfillment OS.

### Risks

| Risk | Mitigation |
|------|------------|
| Dual CRM with GHL | Boundary table in §5; no call logging in Hub |
| Migration number clash with 79/81 | Hub tables wait; sketch only |
| 81 based on closed 80 | Rebase 81 before Hub listens to qualify |
| Command Center vs Daylight | Park Command; don’t mix `--cc-*` into Hub |
| Single password + Jeth | Setters live in GHL until operators table |
| 3.0 still off | Path A remains the scorecard job |
| Scope creep to “full Atomic” | Port 5 UI patterns only |

### Cost

| Item | Monthly |
|------|---------|
| Extra SaaS | **$0** |
| Extra env | Flags only |
| GHL | Already paid (sales location) |
| Supabase / Vercel | Existing |
| Atomic CRM hosted | **Not used** |
| DataForSEO / Apify | Unchanged, not this project |

---

## 8. Open questions for Jason

1. **System of record for stage:** Hub kanban or GHL opportunities? (Recommendation: Hub stage + GHL custom field mirror.)  
2. **Does Jeth ever log into `/hub`, or only GHL?** If GHL-only, Today is Jason-only and setter tasks are “tell Jeth in GHL.”  
3. **Ghost System vs Job Capture Launch naming** in the operator UI (homepage says Ghost System $4,997; Path A SKU field still says Job Capture Launch).  
4. **Website Launch $1,997** — still a deal type, or retired from the board?  
5. **Path A vs 3.0:** when autoflow turns on, does Path A die, or stay for scraped Gold/Silver?  
6. **$97 unlock** (PR 81): show on the company page even while Stripe webhook is stubbed?  
7. **Shared `APP_PASSWORD` vs named operators** before Jeth sees Hub.  
8. **Command Center:** delete from nav, keep as lab, or rebuild later on live KPIs?  
9. **Should `/ops` become `/hub` (URL keep) or keep `/ops` as the writing bench only?**  
10. **Inbound merge key** when the same owner is a scraped prospect and an assessment lead (phone vs website vs email)?  
11. **PR 80 closed:** revive `leads.attribution` inside Hub, or let 82’s identity stitch be enough?  
12. **Approve migration sketch** (companies/deals/notes/tasks/activities) vs “MVP on existing `leads` forever.”

---

## Not in this PR

No application code, no `db/migrations` applied, no Vercel env, no GHL field creation, no form posts, no feature flag created in PostHog, no Atomic CRM files copied.
