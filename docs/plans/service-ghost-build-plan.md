# Service Ghost — Product Build Plan

**Status:** CANON  
**Last updated:** 2026-08-01  
**Brand lock:** Service Ghost only. Prospecting Hub = internal acquisition tool.  
**Client OS:** GoHighLevel (client-owned). You sell install + recipes + accountability.  
**Model updates:** `docs/plans/sg-model-updates-2026-08-01.md`

---

## North star

**Leading:** Launch Calls booked / week (+ Assessments on warm)  
**Lagging:** Cash collected (30d) + Ghost Agent / Concierge MRR  
**Capacity:** Max 4 installs / week

Do not block revenue on brand polish, MotherDuck, Graphed, Hub→GHL sync, or the Ghost Agent voice portal (manual Vapi setup is allowed for first installs — see `docs/plans/ghost-agent-voice-portal.md`).

---

## Phase map (do in order)

```
P0 Revenue ops (human)     →  first deposits + installs + warm/meetup start
P1 Fulfillment polish      →  Assess→Optimize→Automate + Day-7/30
P2 Site / brand match      →  serviceghost.ai ↔ Job Capture
P3 Hub coding gaps         →  sync, scorecard PDF, dial logger
P4 Ops analytics           →  MotherDuck (+ optional Graphed)
P5 Scale only if forced    →  Airbyte → ClickHouse (not default)
```

---

## P0 — Revenue ops (NOW)

**Goal:** Cash in, first Job Capture Launch live. No code required.

| # | Work | Done when |
|---|------|-----------|
| 1 | GHL **sales** location: pipeline (incl. Assessment stages) | Stages used on every dial / warm outcome |
| 2 | Launch Call calendar + booking link | Setter can book in <30s |
| 3 | Payment: 50% deposit + Assessment payment | Links ready |
| 4 | Master **client** snapshot (clone into **their** GHL) | Cloneable in one pass |
| 5 | **Job Leak Scorecard** 1-pager ≤24h SLA | Template ready (never say “audit” to client) |
| 6 | **Assessment pack** (discovery + slides + review) | Can run $999 Assessment end-to-end |
| 7 | Dial `SG_TODAY_TOP_300` with setter kit | ≥1 Launch Call booked |
| 8 | **Warm 10:** text known owners guinea-pig Assessment | 10 texts sent; track replies |
| 9 | **Meetup:** book first “AI for home-service owners” date | Date + RSVP link live |
| 10 | First deposit → install ≤72h → partner foundation | Site live; agent after optimize |

**Exit criteria:** ≥1 paid install; snapshot cloneable; warm + meetup started (not perfect).

---

## P1 — Fulfillment polish

**Goal:** Repeatable installs inside 4/week without heroics.

- **Assess → Optimize → Automate** checklist (cut process steps before agent recipes)
- Partner foundation call script (context: brand voice, hours, job types, calendar)
- Snapshot QA (GBP/CTA, forms → CRM, calendar, agent prompts)
- Intake + access checklist (domain/DNS, phone, calendar hours)
- Day-7 optimization + **accountability line**; Day-30 retain / invoice #2
- Ghost Concierge delivery shape (~2×45 min/mo + async) documented
- One peer referral ask after Day-30 retained
- Measure show→close after 20 showed Launch Calls

**Exit criteria:** 3 installs on same recipe; invoice #2 on ≥1 continuity account.

---

## P2 — Marketing site match (after first cash)

**Goal:** serviceghost.ai matches Job Capture + Assessment ladder — **not before P0 cash**.  
**Full plan:** `docs/plans/sg-marketing-site-plan.md` (Owner.com-informed IA + messaging; SG canon offers).

- Hero: **outcome wall line** + interactive Scorecard wedge + dual CTA (Launch Call / Scorecard)  
- Nav by outcomes: Catch the leak · Get live · Cover the phones · Proof · Company  
- **Three beliefs** on home/about (recipes · big-brand ops · jobs over seats)  
- Offer pages: Scorecard / Assessment / C / A / Ghost Agent+Concierge / offers table  
- How-it-works: 4 steps (Score → Path → Live 72h → Ghost + optimize)  
- Metric-pair proof layout (populate only with real installs)  
- Risk reversal on every money CTA; capacity 4/week  
- Brand: Omega `Service Ghost Branding/` — not Owner.com greens / purple SaaS  
- Soft inbound only; dialer + warm stay Core Four #1  

**Exit criteria:** Homepage could not be mistaken for SEO SaaS or beauty PLG after a 5-second scan; Launch Call is the obvious primary CTA.

---

## P3 — Hub coding gaps (after first cash)

| Gap | Why | Priority |
|-----|-----|----------|
| Hub → GHL contact sync | Stop CSV copy-paste | P0 after cash |
| Job Leak Scorecard PDF | Faster attraction → Launch Call | P1 |
| Dial outcome logger | Weekly KPI without sheet hell | P1 |
| Command Center live wiring | Internal mission view | P2 |
| Smartlead / bulk nurture | Human approve gate | Park until VOC |

**Exit criteria:** New dial lead lands in GHL without manual CSV for the happy path.

---

## P4 — Ops analytics: MotherDuck

Internal SG Inc. warehouse only. Not a client SKU.  
**Trigger:** ≥5 paid installs **or** ≥3 continuity MRR accounts, **and** weekly retro is painful in sheets alone.  
ClickHouse only if MotherDuck is clearly the bottleneck.

### P4 exit criteria

One SQL path answers: “What drove cash and MRR last week?”

---

## P5 — Scale path (only if forced)

Hub + GHL → MotherDuck → [if forced] Airbyte → ClickHouse.

---

## Explicit non-goals (90 days)

- Client-facing analytics product  
- SEO SaaS feature race  
- Slack “AI employee” positioning  
- Replacing DFY with DWY Claude-skills-only Concierge as the core product  
- Spectral brand rebuild before first deposit  
- MotherDuck / ClickHouse before P0–P1 cash motion works  
- **Building Ghost Growth (Line 2) before first Job Capture cash** — document OK; fulfillment not OK yet (`docs/plans/ghost-growth-line-2.md`)  

---

## SDR hire (3 mo / $3,600)

Setter books Launch Calls; founder closes. Pack: `docs/sdr/`.  
Warm Assessments + meetup are **founder-owned** (not SDR Day-1 scope).

---

## What’s next (single next action)

1. Complete `docs/sdr/FOUNDER-PREP.md` (pipeline + calendar + queue + dialer)  
2. Send **10 warm Assessment texts** (`docs/plans/warm-pipeline-and-meetup.md`)  
3. Book **first meetup date**  
4. Day −1 dry run → SDR dials TOP_300  
5. Deposit + Assessment payment + master snapshot ready before first close  

---

## Related docs

| Doc | Role |
|-----|------|
| `docs/SERVICE-GHOST-HANDOFF.md` | Full memory / canon lock |
| `docs/plans/sg-model-updates-2026-08-01.md` | 2026-08-01 decisions |
| `docs/plans/warm-pipeline-and-meetup.md` | Warm 10 + meetup |
| `docs/plans/sg-marketing-site-plan.md` | P2 serviceghost.ai IA + messaging |
| `docs/research/owner-com-site-messaging-2026-08.md` | Owner.com research input to P2 |
| `docs/sdr/` | SDR founder prep + playbook |
| `docs/canvases/service-ghost-ops.canvas.tsx` | Ops canvas |
| `.agents/product-marketing.md` | Offer + ICP + voice |
