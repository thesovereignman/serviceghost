# Ghost Growth — Technical Build Plan (Engineer Brief)

**Status:** CANON technical direction for Line 2 (product still GTM-fenced from Job Capture dialer)  
**Audience:** Software engineer / technical co-builder  
**Date:** 2026-08-05  
**Product:** Ghost Growth — AI marketing engine (creators first → local service owners later)  
**Parent company:** Service Ghost  
**Related:** `docs/plans/ghost-growth-line-2.md` (commercial fence) · `research/2026-07-31/landscape-and-product-strategy.md` (memory architecture)

---

## 1. Mission (one paragraph)

Build the best **human-reviewed agentic marketing engine** on the planet: connect a client’s ad + analytics stack, run **per-niche market research**, generate **creatives whose messaging matches landing pages**, optimize campaigns with warehouse-backed agents, and improve every week because a **neurosymbolic persistent memory** remembers business truth, likeness, evidence, and decisions — not just chat history.

**Public category language:** “AI growth pod that researches, creates, tests, and doubles down — nothing ships without your yes.”  
**Internal architecture language:** neurosymbolic memory + specialist agents + HITL trust ladder. Do not lead marketing with “neurosymbolic.”

---

## 2. Competitive frame (what we steal vs own)

| System | Steal | Do not become |
|--------|-------|----------------|
| **[Graphed](https://www.graphed.com/)** | Pipeline → warehouse → agent runtime; Meta/Google/etc connectors; agent templates (ads, competitor ads, keyword, outbound); MCP so engineers/agents can `query` the warehouse | Pure infra SKU with no brand memory / creative soul |
| **[Holo](https://tryholo.ai/)** | URL → Brand DNA → swipeable creatives (ads, social, email); fast edit/export | Asset firehose with no research, no LP alignment, no spend loop, no memory of what worked |
| **HeyTurbine** | Research → plan → produce → approve → learn loop | DTC-only reels studio detached from ads+LP+attribution |
| **[Okara](https://okara.ai/)** | Shared strategy docs as source of truth; draft→approve→publish into client stack; agency multi-client workspace pattern; GEO as named visibility motion | $99 “AI CMO” commodity; horizontal use-case farm; unreviewed community spam; unverified user-count proof style |
| **Service Ghost L1** | HITL, Assess→Optimize→Automate, client-owned OS mindset | Job Capture dialer / phone Ghost (keep fenced) |

**SG wedge = Graphed’s ground + Holo’s brand creative + Turbine’s loop + Okara’s strategy-doc OS + our memory core + creative↔landing-page lockstep.**

Research: `docs/research/okara-competitive-2026-08.md` · weights in `docs/plans/competitive-research-plan.md`.

---

## 3. Non-negotiable product principles

1. **Memory is the product.** Every agent reads/writes the same client memory graph with provenance.
2. **HITL forever for publish/spend.** Draft freely; **nothing publishes or spends without explicit human approval** (trust ladder §8).
3. **Creative ↔ landing page coherence.** Every ad angle spawns or selects a matching LP/message variant; mismatch is a hard quality gate.
4. **Niche research per client.** No generic “SMB ads.” Research is scoped to that client’s niche + geo + offer.
5. **Evidence over vibes.** Winners/losers update Decision Memory; remakes change one variable (outlier doctrine).
6. **Two products, one brand.** Ghost Growth never contaminates Job Capture cold dial / Scorecard GTM.
7. **Credential isolation.** Per-client, per-channel scoped tokens; read vs write separated; full audit log.

---

## 4. System architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT SURFACE (Next.js)                    │
│  Today · Plan · Create · Research · Ads · Pages · Results · HITL│
└────────────────────────────┬────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                 ORCHESTRATOR (workflow engine)                  │
│         routes goals → specialist agents; never holds           │
│         raw ad credentials (summaries only at coordinator)      │
└───┬──────────────┬──────────────┬──────────────┬────────────────┘
    │              │              │              │
┌───▼───┐    ┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐
│Research│    │ Creative │  │    LP     │  │ Paid Media│
│ Agent  │    │  Agent   │  │  Agent    │  │  Agents   │
└───┬───┘    └─────┬─────┘  └─────┬─────┘  └─────┬─────┘
    │              │              │              │
    └──────────────┴──────┬───────┴──────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│           NEUROSYMBOLIC MEMORY CORE (per client)                │
│  Symbolic facts/rules/permissions  +  Neural embeddings/RAG     │
│  Evidence ledger  +  Decision memory  +  Likeness store         │
└─────────────────────────┬───────────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│  WAREHOUSE + CONNECTORS (Graphed-shaped)                        │
│  Meta · Google Ads · TikTok · LinkedIn · GA4 · GSC · CRM · IG   │
│  Sync → normalize → marts → MCP query for agents & humans       │
└─────────────────────────────────────────────────────────────────┘
```

### Suggested monorepo layout (new service — not Job Capture Hub)

```
ghost-growth/
  apps/
    web/                 # Next.js client + operator console
    api/                 # Nest/Fastify or Next route handlers
    worker/              # Temporal/Inngest jobs
  packages/
    memory/              # neurosymbolic core (symbolic store + vector + policies)
    agents/              # specialist agent definitions + tools
    connectors/          # ad/analytics OAuth + sync adapters
    warehouse/           # dbt/SQL marts + MCP server
    creative/            # brand DNA, asset gen pipelines
    pages/               # LP generator + deploy adapters
    shared/              # types, zod, auth
  infra/                 # Terraform / Vercel / Fly / Cloudflare
```

**Do not bolt this into `prospecting-hub` as the long-term home.** Hub remains Job Capture + Scorecard + desks. Share packages (auth patterns, design tokens) via private npm or git submodules if needed.

---

## 5. Neurosymbolic memory core (build this first)

Reference: `service-ghost/research/2026-07-31/landscape-and-product-strategy.md` §§ memory layers.

### 5.1 Symbolic store (Postgres)

| Entity | Purpose |
|--------|---------|
| `Client` | Tenant |
| `BusinessTruth` | Services, geo, hours, prices, credentials, capacity — **locked facts** |
| `Likeness` | Voice, visuals, forbidden claims, stories, avatar permissions |
| `CustomerReality` | Segments, JTBD, objections, language (from research + onboarding) |
| `Strategy` | Goals, offers, channel roles, budgets, constraints |
| `Rule` | Consent, frequency caps, spend caps, brand safety, publish policy |
| `Evidence` | Spend, CTR, CVR, leads, revenue, attribution quality |
| `Decision` | Hypothesis → action → expected → actual → confidence |
| `MemoryWrite` | Proposed memory with source, confidence, fact\|inference, approval status, expiry |

### 5.2 Neural layer

- Embeddings over approved documents, creatives, call notes, research briefs
- Retrieval always **filtered by symbolic permissions** (channel, claim class, spend)
- Generated drafts cite memory IDs (provenance)

### 5.3 Write policy (hard)

```
propose → (auto-accept only if low-risk + high-confidence template)
       → else human approve
high-impact facts (pricing, guarantees, medical/legal claims) ALWAYS human
supersession history never deleted
```

### 5.4 Owner control

UI: **“What Ghost Growth believes”** — correct / forget / lock per fact. This is a v1 requirement, not a nice-to-have.

---

## 6. Specialist agents (MVP → scale)

| Agent | Inputs | Outputs | Write authority |
|-------|--------|---------|-----------------|
| **Niche Research** | URL, niche, geo, competitors | Research brief, keyword map, angle bank, audience language | Memory proposals only |
| **Brand DNA / Likeness** | Site, samples, onboarding | Likeness profile | Memory proposals |
| **Strategist** | Memory + evidence | Weekly plan, experiment board | Strategy drafts |
| **Creative** | Plan + likeness + winning angles | Ad/social/email variants (Holo-like) | Drafts → HITL |
| **Landing Page** | Same angle ID as creative | LP variant + UTM map | Drafts → HITL deploy |
| **Meta Ads** | Warehouse + creatives + LPs | Campaign/adset/ad drafts, pause/scale recs | **Spend changes HITL** |
| **Google Ads** | Same | Search/PMax drafts + recs | HITL |
| **TikTok / LinkedIn** (phase 2) | Same | Channel packs | HITL |
| **Analyst** | Warehouse | Weekly brief, anomaly alerts | Evidence writes |
| **Compliance Router** | Drafts | Risk tier + required reviewer | Blocks publish |

**Coordinator** sees only summaries — never raw Meta tokens (channel-isolation pattern).

---

## 7. Integrations (ad + data platforms)

### Phase A (MVP)

| Platform | Capability |
|----------|------------|
| **Meta Marketing API** | Read insights; draft campaigns/ads; pause/enable after approval |
| **Google Ads API** | Read; draft Search/PMax; bid/budget recs after approval |
| **GA4** | Attribution + LP funnel |
| **Google Search Console** | Organic opportunities feeding research |
| **Instagram (Business)** | Organic publish + comment-word metrics (optional for creator ICP) |

### Phase B

TikTok Ads · LinkedIn Ads · YouTube · Shopify/Stripe revenue · CRM (Attio / HubSpot / GHL as *source*, not SG sales CRM for L1)

### Connector rules

- OAuth per client workspace; store in encrypted vault (e.g. Infisical / AWS Secrets Manager)
- Separate **read** vs **write** credentials where platform allows
- Normalize every source to `{dimension, metric, value, ts, source}` before LLM context
- Warehouse first — **do not** hit live Ads APIs on every dashboard render (rate limits / sampling)

### Warehouse (Graphed-shaped)

- Start: **Postgres + scheduled syncs** (Airbyte/custom) for MVP
- Scale: **ClickHouse or MotherDuck** for event volume (align with SG Inc. MotherDuck later)
- Marts: `spend_daily`, `creative_performance`, `lp_funnel`, `angle_experiments`, `agent_actions`
- Expose **MCP** (`query`, `explore_schema`, `publish_query`) for internal engineers/agents — Graphed pattern

---

## 8. Creative ↔ landing page lockstep (critical feature)

```
Angle (hypothesis)
  ├── Creative pack (hooks, primary text, visual brief)
  ├── Landing page variant (headline, proof, CTA, offer)
  └── Experiment record (UTM, ad IDs, LP URL)
```

**Quality gate before HITL approve:**

- Same primary promise + CTA verb
- Same offer / price claim (from BusinessTruth only)
- Forbidden claims scanner clean
- UTM + event tracking present

**LP deploy targets (priority):**

1. Ghost Growth hosted pages (`pages.ghostgrowth.*` or client subdomain)
2. Export to Webflow/Framer/GHL funnel (client preference)
3. Later: auto-PR to client Next.js repo

Reuse patterns from `serviceghost-dev` landing loop where useful — do not reinvent static HTML factories blindly.

---

## 9. Niche research pipeline (per client)

Automated + HITL review:

1. Ingest client URL + GBP + top competitors  
2. Scrape/public research: messaging, offers, creative angles (Apify actors OK)  
3. Optional: **reel-outlier-research** skill for short-form outliers in that niche  
4. Produce: ICP language, top 10 angles, keyword clusters, competitive fences  
5. Write into CustomerReality + Strategy (proposed → approve)  
6. Re-run monthly or on evidence shock (ROAS collapse, new competitor)

Research is **tenant-scoped**. Never leak Client A’s memory into Client B’s context.

---

## 10. Trust ladder & autonomy

| Level | Behavior |
|-------|----------|
| 0 Observe | Sync data, diagnose, no external action |
| 1 Recommend | Weekly plan + ranked recs |
| 2 Draft | Creatives, LPs, campaigns ready |
| 3 Execute w/ approval | One-tap publish/spend |
| 4 Bounded autopilot | Inside caps (budget, claim templates, hours) |
| 5 Earned autonomy | Expand only after low correction rate |

Default shipping mode: **Level 2–3**. Autopilot spend is opt-in and capped.

---

## 11. Tech stack recommendation (opinionated)

| Layer | Choice | Why |
|-------|--------|-----|
| App | Next.js 16 App Router + TypeScript | Matches SG eng velocity; shared UI patterns |
| API / jobs | Inngest or Temporal | Long agent runs, retries, human wait states |
| DB | Postgres (Neon/Supabase) | Symbolic memory + app state |
| Vector | pgvector → later dedicated store | Keep simple until scale |
| ORM | Drizzle | Hub familiarity |
| Auth | Clerk or WorkOS (multi-tenant) | Agencies + creators + later trades |
| Object storage | S3/R2 | Creatives, renders |
| LLM | Anthropic primary + OpenAI fallback | Structured agents + vision |
| Image/video | Vendor APIs + human edit | Holo-like speed; don’t build models |
| Warehouse MCP | Custom thin MCP over SQL | Graphed-like DX for eng |
| Observability | PostHog + structured agent traces | Already in SG stack |
| Deploy | Vercel (web) + workers on Fly/Render | Split web vs long jobs |

---

## 12. Phased delivery (for the engineer)

### P0 — Skeleton (foundation)

- Multi-tenant auth + Client workspace  
- Memory core schema + “What we believe” UI  
- Connector framework + Meta **read-only** + GA4  
- Orchestrator + stub agents  
- HITL approval queue (approve/reject/edit)

**Exit:** One demo client with synced Meta read + memory facts editable.

### P1 — Research + Create + Pages

- Niche Research agent (URL → brief)  
- Brand DNA / likeness extraction  
- Creative generation (ads + organic)  
- LP generator + creative↔LP gate  
- Approve → export/download (manual publish OK)

**Exit:** Human can go URL → research → 5 angles → matching creatives + LPs → approve pack.

### P2 — Ads write path

- Meta + Google **draft** campaigns from approved packs  
- Warehouse marts + weekly Analyst brief  
- Spend change proposals with before/after sim  
- Audit log of every agent action

**Exit:** Approved pack can become a drafted Meta campaign (human clicks publish in UI or Ads Manager).

### P3 — Runtime optimization

- Competitor ads tracking agent  
- Auto pause/scale **recommendations** with caps  
- Bounded autopilot (optional)  
- TikTok/LinkedIn  
- MCP warehouse for eng/Cursor

**Exit:** Agents propose budget moves weekly; humans approve in &lt;5 min.

### P4 — Scale / creator SKUs

- Creator-first onboarding (faster than trades)  
- Agency multi-client console  
- White-label  
- Deeper video pipeline (Remotion / vendors)

---

## 13. Data model sketch (experiments)

```
Angle
  id, client_id, hypothesis, niche_tags, status

CreativeAsset
  id, angle_id, channel, format, copy, media_uri, likeness_version

LandingPage
  id, angle_id, url, headline, cta, deploy_target, version

Experiment
  id, angle_id, creative_ids[], landing_page_id, utm, status

AgentAction
  id, agent, input_ref, output_ref, requires_approval, approved_by, executed_at

EvidencePoint
  id, experiment_id, metric, value, source, ts
```

---

## 14. Security & compliance

- Per-client encryption for tokens  
- Ad policy lint before submit (Meta/Google claim rules)  
- TCPA/SMS separate from Growth (Job Capture owns dial compliance)  
- No training on client brand data for shared models without contract  
- Tenant isolation tests in CI  
- Rate-limit agent write APIs; circuit breaker on spend actions

---

## 15. Success metrics (product)

| Metric | Target sense |
|--------|----------------|
| Time URL → first approved creative pack | &lt; 24h |
| Creative↔LP gate fail rate | Falling week over week |
| % publishes needing major rewrite | &lt; 30% after week 4 |
| Experiments with decision memory written | 100% of concluded tests |
| Human approval latency | Median &lt; 12h |
| Client-reported “sounds like us” | Survey ≥ 4/5 |

---

## 16. Explicit non-goals (90 days)

- Replacing Job Capture / Ghost Agent phone product  
- Fully autonomous unlimited spend  
- Building our own foundation models  
- Selling MotherDuck/Graphed-as-SKU to trade clients  
- Merging Growth into $4,997 Job Capture stack  
- Leading L1 dialer with “we make your reels”

---

## 17. Engineer kickoff checklist

1. Read this doc + landscape memory sections + `ghost-growth-line-2.md` (fence)  
2. Scaffold `ghost-growth` monorepo (P0)  
3. Implement memory schema + belief UI  
4. Meta read-only connector + normalize → warehouse table  
5. Research agent v0 (URL in → brief out → memory proposals)  
6. Creative + LP draft pipeline with coherence gate  
7. HITL queue  
8. Demo script for founder review  

**Open decisions for founder (do not block P0 scaffold):**

- Repo home: new GitHub `ghost-growth` vs folder under org  
- Creator-first pricing SKU names  
- Hosted LP domain strategy  
- Whether to buy Graphed Cloud for warehouse MVP vs build syncs  

---

## 18. One-liner for the team

> Ghost Growth = **warehouse-backed marketing agents** (Graphed) + **brand DNA creative** (Holo) + **matching landing pages** + **per-client niche research**, all sitting on a **neurosymbolic memory** that only ships what a human approved — so the engine gets smarter every week instead of generating louder noise.

---

## 19. Gaps from CMO · Content Strategist · Senior DevOps (2026-08-05)

The sections above are strong on *system shape*. Review from three operating lenses surfaces what was under-specified. Treat these as **required plan additions**, not polish.

### 19.1 CMO — what’s missing

| Gap | Why it matters | Add to build |
|-----|----------------|--------------|
| **GTM / ICP packaging for Growth itself** | Engineers will build a platform; CMO needs SKUs, who buys, what “good” looks like in 30 days | Creator vs agency vs trade packages; activation milestones; demo narrative |
| **North-star marketing metrics ≠ product metrics** | §15 is eng/product; CMO needs CAC, payback, attach rate from L1, retention of retainer | Marts + dashboards for *our* Growth business, not only client ROAS |
| **Channel strategy & sequencing** | “Meta + Google” is not a plan | Per-ICP default channel stack (creators: IG/YT/TikTok organic→ads; trades: Meta+GBP first); kill criteria per channel |
| **Offer & creative testing doctrine** | No always-on test matrix | Angle taxonomy (problem / proof / offer / myth); N variants; winner rules; fatigue rules |
| **Brand system & claim library** | Likeness alone ≠ campaign system | Client brand kit ingestion (logos, fonts, colors, legal disclaimers); **approved claim library** with expiry |
| **Measurement plan / CAPI / pixels** | Without server-side events, agents optimize noise | Onboarding checklist: pixel, CAPI, conversion events, attribution window, UTMs as first-class |
| **Lifecycle / nurture after click** | LP + ad without email/SMS/CRM follow-up leaks | Post-click journeys (email/SMS/CRM) as agent or integration — at least Attio/Klaviyo/GHL hooks |
| **Agency / multi-brand ops** | Creator agencies are early buyers | Client → Brand → AdAccount hierarchy; seats/roles; white-label reports |
| **Competitive & category narrative** | Eng brief doesn’t sell | Battle cards vs Graphed, Holo, Turbine, AdCreative.ai; fence language |
| **Launch / enablement** | Product without playbook won’t activate | Onboarding playbook, sample weekly ritual, “first 14 days” success path |
| **Budget governance productized** | HITL without spend policy UX fails CMOs | Daily/weekly caps, kill-switches, anomaly alerts, “never exceed” rules in UI |
| **Proof & case study pipeline** | Memory of wins not turned into sales assets | Auto-draft case study from Decision+Evidence (HITL publish) |

### 19.2 Content Strategist — what’s missing

| Gap | Why it matters | Add to build |
|-----|----------------|--------------|
| **Editorial calendar & cadence model** | Holo swipes ≠ a strategy | Calendar object: themes, pillars, frequency caps, platform-native formats |
| **Message house / narrative arc** | Angles without hierarchy = random posts | Brand pillars → campaigns → angles → assets; strategist agent owns hierarchy |
| **Hook system (visual / written / verbal)** | Especially for short-form | Three-hook schema on every CreativeAsset; reel-outlier templates imported |
| **Format library & briefs** | “Generate creative” is underspecified | Specs per format (UGC, static, carousel, 15s/30s, story); shot list + caption + CTA fields |
| **Voice QA beyond forbidden claims** | “Sounds like us” needs rubric | Reading level gate, jargon ban list, persona checklist, sample-vs-draft similarity score |
| **Asset versioning & fatigue** | Winners die when overused | Version tree; fatigue score from Evidence; remake-with-one-variable workflow |
| **Localization / multi-location** | Trades are geo-bound | Geo variants of copy/LP; NAP consistency checks |
| **UGC / rights / likeness permissions** | Legal landmine | Talent release flags; music license; face/voice permission in Likeness |
| **Comment-word / community CTAs** | Already SG GTM for Scorecard | First-class CTA mechanic type on creatives (comment keyword, link in bio, LP) |
| **Content → LP → CRM handoff copy** | Coherence often breaks after the click | Shared CTA verb + confirmation message + email subject from same Angle |
| **Human edit UX** | Strategists won’t live in JSON | Figma/Canva-like edit, comment threads, “request changes” on HITL |
| **SEO/AEO content lane** | Research agent implies it; no owner | Blog/GEO agent optional phase; don’t pretend ads-only is full “marketing engine” without saying so |

### 19.3 Senior DevOps — what’s missing

| Gap | Why it matters | Add to build |
|-----|----------------|--------------|
| **Environments & promotion** | Agent spend in prod by accident is existential | `dev` / `staging` / `prod`; write connectors **disabled** outside prod; feature flags for spend |
| **Secrets & key rotation** | OAuth tokens expire (Meta especially) | Vault, rotation runbooks, refresh-token monitors, per-tenant secret isolation |
| **Multi-tenant hard isolation** | Memory/RAG leak = company-ending | DB row RLS + separate vector namespaces; CI tests for cross-tenant retrieval |
| **Agent job reliability** | Long LLM runs fail mid-flight | Idempotent workflows, checkpoints, poison queues, human-replay |
| **Cost controls (LLM + Apify + Ads)** | Unbounded agent loops bankrupt you | Per-tenant token budgets, max agent steps, circuit breakers, cost dashboards |
| **Observability for agents** | PostHog pageviews ≠ agent debug | Trace every tool call; prompt/version IDs; eval scores; alert on error rates |
| **Warehouse ops** | Sync drift breaks agents quietly | Freshness SLOs, schema-drift alerts, backfill jobs, late-arriving data handling |
| **Connector rate limits & backoff** | Meta/Google quotas | Central rate limiter per ad account; jitter; degrade to read-only |
| **Deploy & rollback** | Bad prompt/model ship = bad ads | Immutable agent config versions; one-click rollback; canary tenants |
| **IaC & multi-service topology** | Vercel+Fly hand-waved | Terraform/Pulumi; network policies; private egress for scrapers |
| **DR / backups** | Memory is the product | PITR for Postgres; R2 versioning; restore drill quarterly |
| **Compliance posture** | Agencies will ask | SOC2 path, DPA, data residency option, audit export, subprocessors list |
| **Supply chain** | Model/vendor outages | Multi-model failover already noted; add vendor status checks & degraded modes |
| **Load & abuse** | Public LP + APIs | WAF, bot protection on LPs, tenant rate limits, abuse review queue |
| **On-call & runbooks** | Who wakes up when CAPI dies? | Pager ownership, severity matrix, “disable all spend writes” big red button |

### 19.4 Plan amendments (fold into next eng sprint docs)

1. Add **Measurement & CAPI onboarding** as P0/P1 blocker for any ads write path.  
2. Add **Brand kit + claim library + three-hook creative schema** to P1.  
3. Add **Editorial calendar + angle taxonomy** objects to data model.  
4. Add **lifecycle/CRM hooks** (even if thin) before calling it a full engine.  
5. Add **infra chapter**: envs, secrets, RLS, cost caps, agent tracing, warehouse freshness, spend kill-switch.  
6. Add **CMO activation pack**: 14-day playbook, channel defaults per ICP, budget policy UX.  
7. Clarify MVP scope: **“Ads + LP + research engine”** vs full SEO/email/social OS — don’t imply all-in-one without phased ownership.

### 19.5 Revised “done” for a credible MVP (tri-lens)

A Growth MVP is not “agents draft ads.” It is:

- Memory + brand kit + claim library live  
- Niche research → angle house → creatives with three hooks → matching LP  
- Pixel/CAPI/UTM measurement green  
- HITL approve with edit/comments  
- Meta read + draft write behind prod-only flags  
- Warehouse freshness SLO + agent traces + spend kill-switch  
- 14-day client activation playbook a CMO would actually run  
