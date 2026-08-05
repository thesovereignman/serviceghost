# Service Ghost — Complete Business Handoff (Memory Load)

**For:** Grok / any agent updating long-term memory  
**Date:** 2026-07-25  
**Status:** CANON as of post–100M Brain + competitive research (Jul 22–24, 2026)  
**Supersedes:** Treating Prospecting Hub as a second brand; Solo/Growth MRR as primary offer; “Launch Stack” name; unverified “600+ SMBs” / SOC 2 claims; `docs/offer.md` ($199 redesign) as the primary business.

---

## 1. One-sentence business

**Service Ghost installs a live lead-capture website in ~72 business hours and puts an AI on the phones so local money-trade owners book jobs without hiring marketing or a front desk.**

Client runtime = **GoHighLevel**.  
You sell = **install + recipes + accountability**, not software seats.  
“Prospecting Hub” = internal repo / acquisition tool name only — **not** the product brand.

---

## 2. Locked decisions (do not reinvent)

| Decision | Lock |
|----------|------|
| Product name | **Service Ghost** only |
| Category | DFY **lead recovery** for money trades — not SEO SaaS, not growth agency, not Slack AI employee, not beauty PLG |
| Client OS | **GoHighLevel** (site, CRM, SMS, Voice AI, Conversation AI, missed-call text-back, calendars, reviews) |
| CRM of record (sales + fulfillment) | GoHighLevel |
| Acquisition engine | Prospecting Hub (scrape → score → copy) + cold dial queues |
| Primary GTM | Dual offer: site wedge + AI booking agent → cash + MRR toward **$50k/mo** |
| Sales motion | Cold dial → **Launch Call** (15–20 min) → deposit → snapshot install |
| Capacity | Max **4 installs / week** (real scarcity only) |
| Guarantee | Site live within **72 business hours** of intake + access, or **work free until live** (deposit applied to continued work — not cash refund) |
| Ghost Creatives | Parked product branch — off plan for 90 days |
| Site Solo/Growth ($1,490 / $3,490) | Secondary inbound only — do not lead dialer with this |
| `/redesign` $199 | Attraction / downsell only — not dialer primary |
| Fake proof | Never claim “600+ SMBs” or SOC 2 until true |

---

## 3. Grand Slam offer (100M Brain locked)

### Attraction
**Job Leak Audit** — free 1-page audit (mobile findings + grade + 3–5 fixes). Soft ask → book Launch Call.

### Core (default close when site is weak)
| SKU | Name | Price | Promise |
|-----|------|-------|---------|
| **C** | **Job Capture Launch** | **$4,997** | Site live ≤72 business hours + Ghost Agent install + month 1 included + bonuses |

### Feature downsell
| SKU | Name | Price | Promise |
|-----|------|-------|---------|
| **A** | Website Launch | **$1,997** | Live GHL lead-capture site in 72 business hours |

### Upsell / continuity
| SKU | Name | Price | Promise |
|-----|------|-------|---------|
| **B** | Ghost Agent | **$997** setup + **$497**/mo | Missed calls / after-hours / estimate follow-up → book into calendar |

**Retired name:** “Launch Stack” → use **Job Capture Launch**.

**Payment:** 50% deposit to start; balance on site go-live (A/C). B setup due before agent goes live.

**Setter rule:** Bad/no site (audit F/D) → lead C (bridge from A). Site OK + busy phones → B. Both pains → C.

**Bonuses on C (honest, not fake $50k stacks):** Job Leak Audit, GBP/CTA QA pass, missed-call script pack, estimate follow-up sequence, Day-7 optimization call.

---

## 4. ICP

**P0 (call first):** Roofing, HVAC, plumbing, electrical, home services — owner-operators, ~1–25 crews/trucks.  
**P1:** Wellness / clinics (booking-heavy) — do **not** attack GlossGenius’s fortress as core.  
**Out of dialer:** Capital/investors, MSP, funded SaaS, personal network (separate campaigns).

**Anti-persona:** Custom-app buyers, white-label agencies wanting unlimited custom, pure SaaS tire-kickers, “just want a chatbot toy.”

**Starving crowd:** Urgent pain (missed calls / dead site), money to pay (job tickets), easy to target (~4,116 ICP phones ready), market growing.

---

## 5. Funnel spine (copy + ops)

```
Cold dial (TOP_300)
  → Job Leak Audit ask
  → Launch Call booked
  → Showed
  → Won A / B / C  (C = default)
  → Deposit + intake
  → Site live ≤72h (GHL snapshot)
  → Ghost Agent live (week 2 for C)
  → Day-7 / Day-30 retain
  → One peer referral ask
```

**North-star leading metric:** Launch Calls booked / week  
**North-star lagging:** Cash collected (30d) + Ghost Agent MRR  
**Quality:** Install → Day-30 agent retained (invoice #2)

---

## 6. Money model (100M shape)

```
Traffic (Core Four — cold dial first)
  → Attraction: Job Leak Audit (free)
  → Core: Job Capture Launch $4,997
  → Downsell: Website Launch $1,997 (or payment plan on C — rescue only)
  → Upsell: Ghost Agent setup / extras
  → Continuity: Ghost Agent $497/mo
```

**Path to ~$50k/mo (assumption model — remasure after first 20 showed calls):**  
~6×C + ~4×A + ~2×B setups + ~20×$497 MRR ≈ $50k.  
Needs ~12 paid installs/mo (~3/week) inside 4/week capacity.  
Early funnel assumption: ~200–250 dials/week → 8–12 Launch Calls → ~25% show→close.

**Core Four order:** Cold outreach first → warm → content (3 hooks/week after VOC) → paid last (skip until CAC known).

---

## 7. Stack architecture

```
Prospecting Hub (internal)
  Apify scrape → qualify/score → AI copy → dial queues
        ↓
GHL Sales location (your pipeline + Launch Call calendar)
        ↓
Operator clones GHL snapshot → client sub-account
        ↓
Voice AI + Conversation AI + missed-call text-back + calendar
```

| Layer | System |
|-------|--------|
| Client website, CRM, SMS, phone AI, booking, reviews | **GHL** |
| Finding / scoring leads | Hub + CSV queues |
| Your sales logging | GHL sales location (manual OK week 1) |
| Gaps after first cash | Hub→GHL sync, audit PDF generator, dial logger |
| SG Inc. ops analytics (post-installs) | Hub Postgres → **MotherDuck** marts; optional Graphed-class dashboards. ClickHouse only if volume forces it. Not a client SKU. |

**Do not block revenue on:** proprietary voice layer, spectral brand rebuild, site redesign of serviceghost.ai, Smartlead automation, Ghost Creatives merge, MotherDuck/Graphed.

---

## 8. Competitive map (research Jul 2026)

| Company | What they are | vs Service Ghost |
|---------|---------------|------------------|
| **Viktor.com** | AI employee in Slack/Teams ($50+/mo credits) | Adjacent “hire” metaphor; wrong ICP/channel |
| **Genius.ai** | Social selling / reels / DM copilot ($49–99/mo) | Different category — do not sound like this on trade dials |
| **GlossGenius Reception** | 24/7 front desk for beauty/wellness | Closest *job* (never miss the book); they don’t install sites for trades |
| **ClickFlow** | AI SEO/content SaaS (~$159/mo) | Not a peer — fence “not SEO” |
| **Single Grain** | AI-native growth agency (custom retainers) | Not a peer — fence “not agency retainer” |

**Elevation while staying in lane:**
1. Lead with **speed-to-live-site on GHL** (72h)  
2. Proof = **missed calls / jobs booked / after-hours** — not ROAS or blog traffic  
3. Fence every asset: not SEO SaaS, not growth agency — **site + phone agent for money trades**

---

## 9. Voice & language

**Tone:** Direct, calm, owner-to-owner. Concrete numbers and timelines.  
**YES words:** missed calls, booked jobs, live in 72 hours, after-hours, follow-up, click-to-call, Launch Call, Job Capture Launch, Job Leak Audit.  
**NO words:** Launch Stack, game-changing, 10x, revolutionary, secret, SOC 2 (until true), “600+ SMBs” (until true), fake bonus inflation, “marketing on autopilot” as dialer lead.

**Emotional frame (steal from Reception, map to trades):**  
Stay on the roof / in the truck — we catch the lead. Relief. Growth without payroll.

---

## 10. Objection cards (locked)

| They say | You say |
|----------|---------|
| “We have a guy / agency” | Not a 90-day rebrand — 72h lead-capture. Keep them for brand if you want. |
| “AI chatbots suck” | Agree on toys. This answers the phone, texts missed calls, books your calendar in GHL. |
| “Too expensive” | One recovered job often covers Job Capture; site-only $1,997 is the low-regret path. |
| “We’ve tried GHL” | Software without install is a login. We clone a done snapshot, brand it, wire the agent. |
| “Is this like those AI employee tools?” | Those live in Slack for office teams. We live on your business line for customers hiring you. |

---

## 11. Where things live

| Role | Path / note |
|------|-------------|
| HOT code (deploy) | `prospecting-hub` repo → Vercel → **serviceghost.ai** |
| Product marketing context | `.agents/product-marketing.md` (v3) |
| This handoff | `docs/SERVICE-GHOST-HANDOFF.md` |
| Product build plan (phased) | `docs/plans/service-ghost-build-plan.md` — P0 cash → … → **P4 MotherDuck** |
| SDR hire pack (3 mo / $3,600) | `docs/sdr/` — founder prep, onboarding, playbook |
| Legacy $199 redesign doc | `docs/offer.md` — **secondary only**; do not treat as primary GTM |
| Dial queue (when Omega mounted) | `8. Service Ghost/Leads/00_Strategy/parallel_tracks/campaigns/01_serviceghost/SG_TODAY_TOP_300.csv` |
| Canon strategy (when Omega mounted) | `/Volumes/Omega SSD/8. Service Ghost/` — VISION, GRAND-SLAM-OFFER, REVENUE-NOW, FUNNEL-COPY-AND-LOOPS, 100M worksheets |

---

## 12. What’s built vs what’s next

### Built / armed
- Live Next.js Hub + marketing site + forms → Postgres + Resend  
- Apify → qualify → AI copy pipeline  
- Dual-offer dial queues (~4,116 ICP phones; TOP_300 ready)  
- 100M Grand Slam + funnel copy + marketing loops docs  
- PostHog instrumentation (branch work); claim-strip on key pages (SOC 2 / 600+)  
- GHL chosen as client OS  

### Not started (revenue blockers are human, not code)
- Dial TOP_300 → Launch Calls  
- GHL sales pipeline + calendar + payment + master snapshot  
- First deposit / first site live  
- Hub → GHL contact sync (after first cash)  

### Next adventure (priority order)
1. GHL sales setup + master snapshot  
2. Dial for Launch Calls (goal: 10 booked / week, ≥1 deposit)  
3. Install first Job Capture Launch  
4. **Then** polish serviceghost.ai with new logo/design to match Job Capture (not before)  
5. Coding-agent gaps (Hub→GHL sync, audit PDF) only after first cash  
6. **P4 MotherDuck** ops analytics only after ≥5 installs or ≥3 Ghost Agent MRR (see build plan) — never a client offer  

**Single next action:** Work `01_Leads/sdr-pack/FOUNDER-GHL-CHECKLIST.md` (GHL pipeline + calendar + TOP_300 + dialer), practice one `JOB-LEAK-AUDIT-TEMPLATE.md`, Day −1 dry run, then SDR dials while you close Launch Calls.  

---

## 13. Marketing loops (run these — not 40 loops)

1. **Weekly dial KPI / revenue retro** — dials, connects, Launch Calls, closes, cash  
2. **VOC capture** — verbatim pain phrases from dials → copy  
3. **Gated Audit → Launch Call nurture** — human approve before bulk SMS/email  
4. **Day-7 / Day-30 client check-in** — after first live client  
5. **Short-video hooks** — draft only; human publish; after VOC  
6. **Churn watch** — only after ≥3 Ghost Agent MRR accounts  

Nothing auto-publishes or auto-spends without a human checkpoint.

---

## 14. Open assumptions (label as unknown until measured)

- Show→close rate (modeled ~25% — remasure after 20 showed calls)  
- Operator COGS per snapshot + agent  
- True weekly capacity beyond 4 (don’t claim higher until true)  
- Exact GHL Private Integration Token / location IDs  
- Inbound site: keep Solo/Growth copy or mirror dialer for 90 days  

---

## 15. Memory instructions for Grok

When helping with Service Ghost:

1. Speak **Service Ghost**, never “Service Ghost / Prospecting Hub” as two products.  
2. Sell **Job Capture Launch ($4,997)** as the Grand Slam; A/B as ladder.  
3. Assume **GHL** is the client operating system.  
4. Optimize for **Launch Calls and deposits**, not homepage redesign or SEO theater.  
5. Never invent proof, SOC 2, or “600+ customers.”  
6. Keep capital/MSP/Ghost Creatives out of the SG dialer.  
7. Prefer cold dial + DFY install over PLG SaaS pricing races.  
8. If strategy conflicts with old `$199 redesign` or Solo/Growth-primary docs, **this handoff wins**.

---

## 16. Wall one-liner

> We get money trades a live site in 72 hours and a Ghost on the phones — so jobs get booked while the owner stays on the tools.

---

*Handoff compiled 2026-07-25 from product-marketing v3, 100M Grand Slam lock, competitive research (Viktor, Genius.ai, GlossGenius Reception, ClickFlow, Single Grain), revenue-now ops, and funnel copy/loops work.*
