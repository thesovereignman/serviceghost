# Service Ghost — Product Build Plan

**Status:** CANON  
**Last updated:** 2026-07-28  
**Brand lock:** Service Ghost only. Prospecting Hub = internal acquisition tool.  
**Client OS:** GoHighLevel. You sell install + recipes + accountability.

---

## North star

**Leading:** Launch Calls booked / week  
**Lagging:** Cash collected (30d) + Ghost Agent MRR  
**Capacity:** Max 4 installs / week

Do not block revenue on brand polish, MotherDuck, Graphed, or Hub→GHL sync.

---

## Phase map (do in order)

```
P0 Revenue ops (human)     →  first deposits + installs
P1 Fulfillment polish      →  snapshot recipes + Day-7/30
P2 Site / brand match      →  serviceghost.ai ↔ Job Capture
P3 Hub coding gaps         →  sync, audit PDF, dial logger
P4 Ops analytics           →  MotherDuck (+ optional Graphed)
P5 Scale only if forced    →  Airbyte → ClickHouse (not default)
```

---

## P0 — Revenue ops (NOW)

**Goal:** Cash in, first Job Capture Launch live. No code required.

| # | Work | Done when |
|---|------|-----------|
| 1 | GHL **sales** location: pipeline (Lead → Launch Call → Won A/B/C → Deposit → Install → Live → Retained) | Stages exist + used on every dial outcome |
| 2 | Launch Call calendar + booking link | Setter can book in <30s |
| 3 | Payment: 50% deposit (Stripe/GHL) | Link ready on Launch Call |
| 4 | Master **client** snapshot (site + CRM + SMS + Voice/Conversation AI + missed-call text-back + calendar) | Cloneable in one pass |
| 5 | Dial `SG_TODAY_TOP_300` with setter kit | ≥1 Launch Call booked; stretch 10/week |
| 6 | First deposit → first install ≤72 business hours | Site live; agent week-2 for C |

**Exit criteria:** ≥1 paid install; operator can clone snapshot without inventing steps.

---

## P1 — Fulfillment polish

**Goal:** Repeatable installs inside 4/week without heroics.

- Snapshot QA checklist (GBP/CTA, forms → CRM, calendar, agent prompts)
- Intake form + access checklist (domain/DNS, phone number, calendar hours)
- Day-7 optimization call script; Day-30 retain / invoice #2
- One peer referral ask after Day-30 retained
- Measure show→close after 20 showed Launch Calls (replace 25% model)

**Exit criteria:** 3 installs delivered on the same recipe; invoice #2 collected on ≥1 Ghost Agent.

---

## P2 — Marketing site match (after first cash)

**Goal:** serviceghost.ai matches Job Capture Grand Slam — **not before P0 cash**.

- Logo / visual system aligned to Job Capture (not generic purple SaaS)
- Hero + offer ladder: Audit → C ($4,997) / A ($1,997) / B ($997+$497)
- Strip any remaining unverified proof (no “600+”, no SOC 2)
- Soft inbound path; dialer stays primary Core Four channel

**Exit criteria:** Homepage could not be mistaken for SEO SaaS or beauty PLG after a 5-second scan.

---

## P3 — Hub coding gaps (after first cash)

**Goal:** Reduce operator glue. Still not client-facing SKUs.

| Gap | Why | Priority |
|-----|-----|----------|
| Hub → GHL contact sync | Stop CSV copy-paste into sales location | P0 after cash |
| Job Leak Audit PDF / 1-pager generator | Faster attraction → Launch Call | P1 |
| Dial outcome logger → GHL / Hub | Weekly dial KPI without spreadsheet hell | P1 |
| Command Center live wiring | Internal mission view (existing seed UI) | P2 |
| Smartlead / bulk nurture | Only with human approve gate | Park until VOC |

**Exit criteria:** New dial lead lands in GHL without manual CSV for the happy path.

---

## P4 — Ops analytics: MotherDuck (embed here)

**What it is:** Internal SG Inc. warehouse for dial → Launch Call → close → install → MRR analytics.  
**What it is not:** A client SKU. Not Graphed-for-customers. Not a reason to delay P0.

### Why MotherDuck (not ClickHouse first)

| Need | Choice |
|------|--------|
| Hub Postgres today | Keep as system of record for app + scrape pipeline |
| Fast SQL on dial/funnel/MRR without ops tax | **MotherDuck** (DuckDB cloud) next |
| Marketing-agent dashboards on top | Optional **Graphed-class** tools on MotherDuck later |
| Massive event firehose / warehouse-of-warehouses | Airbyte → **ClickHouse** only if volume forces it |

MotherDuck scales far past early SG ops. Do not introduce ClickHouse until MotherDuck (or Postgres reporting) is clearly the bottleneck.

### P4 trigger (start only when true)

- ≥5 paid installs **or** ≥3 Ghost Agent MRR accounts, **and**
- Weekly dial retro is painful in sheets/GHL alone

### P4 build steps

1. **Define marts (SQL, not tools):**  
   `dials_daily`, `launch_calls`, `deposits`, `installs`, `agent_mrr`, `funnel_cohort`
2. **Ingest (minimal):**  
   - Hub Postgres → MotherDuck (prospects, leads, jobs)  
   - GHL export or API → MotherDuck (opportunities, appointments, invoices)  
   - Manual CSV OK for week 1 of P4
3. **Views for the weekly retro:** dials → connects → Launch Calls → showed → won → cash → MRR
4. **Optional:** Graphed / Metabase / Hex on MotherDuck for operator dashboards  
5. **Do not:** sell MotherDuck, Graphed, or “AI CMO warehouse” to trade clients

### P4 exit criteria

One SQL path answers: “What drove cash and MRR last week?” without spreadsheet archaeology.

---

## P5 — Scale path (only if forced)

```
Hub + GHL
  → MotherDuck (default analytics)
  → [if event volume / multi-source chaos] Airbyte → ClickHouse
  → Graphed-class agents remain SG Inc. ops, never client offer
```

Park Ghost Creatives fulfillment that steals Job Capture capacity. **Ghost Growth technical plan** (separate product/engine): `GHOST-GROWTH-TECHNICAL-BUILD-PLAN.md` — Graphed + Holo + neurosymbolic memory. Still fenced from L1 dialer.

---

## Explicit non-goals (90 days)

- Client-facing analytics product
- SEO SaaS feature race
- Slack “AI employee” positioning
- Beauty/wellness fortress attack as core ICP
- Spectral brand rebuild before first deposit
- MotherDuck / ClickHouse / Graphed before P0–P1 cash motion works

---

## SDR hire (3 mo / $3,600)

Setter books Launch Calls; founder closes. Pack: `docs/sdr/`.

| Before SDR Day 1 (founder) | SDR Day 1 |
|----------------------------|-----------|
| GHL pipeline + Launch Call calendar + TOP_300 loaded + dialer | Dial per `docs/sdr/PLAYBOOK.md` |
| Comp: $1,200/mo + SPIFs on booked/showed/deposit | Target ramp → 8–12 Launch Calls/week steady |

---

## What’s next (single next action)

**Right now = founder prep for SDR, then dials:**

1. Complete `01_Leads/sdr-pack/FOUNDER-GHL-CHECKLIST.md` (pipeline + calendar + queue + dialer)  
2. Practice one Job Leak Audit from `JOB-LEAK-AUDIT-TEMPLATE.md`  
3. Day −1 dry run → SDR dials TOP_300 (you close Launch Calls)  
4. Deposit link + master snapshot ready before first close  

MotherDuck waits until P4 trigger. Site polish waits until after first cash (P2). Coding gaps wait until after first cash (P3).

---

## Related docs

| Doc | Role |
|-----|------|
| `docs/SERVICE-GHOST-HANDOFF.md` | Full memory / canon lock |
| `docs/sdr/` | SDR founder prep + onboarding + playbook |
| `docs/canvases/service-ghost-ops.canvas.tsx` | Ops canvas (build + SDR + 100M) |
| `.agents/product-marketing.md` | Offer + ICP + voice |
| `docs/offer.md` | Legacy $199 — secondary only |
| Omega (when mounted) | `8. Service Ghost/` REVENUE-NOW, Grand Slam, funnel copy |
