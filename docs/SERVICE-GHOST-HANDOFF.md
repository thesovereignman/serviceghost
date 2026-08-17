# Service Ghost — Complete Business Handoff (Memory Load)

**For:** Grok / any agent updating long-term memory  
**Date:** 2026-08-01  
**Status:** CANON as of founder-approved model updates (Corey synthesis) + prior 100M Brain / competitive research  
**Supersedes:** Client-facing “audit” language (use Scorecard / Assessment); treating Prospecting Hub as a second brand; Solo/Growth MRR as primary offer; “Launch Stack”; unverified “600+ SMBs” / SOC 2; `docs/offer.md` ($199) as primary GTM.

**Decision log:** `docs/plans/sg-model-updates-2026-08-01.md`

---

## 1. One-sentence business

**Service Ghost is the technical translator for money-trade owners:** we install a live lead-capture website in ~72 business hours and put an AI Ghost on the phones so jobs get booked without hiring marketing or a front desk.

Client runtime = **GoHighLevel** (their account — transferable; we don’t hostage their automations).  
You sell = **install + recipes + accountability**, not software seats.  
“Prospecting Hub” = internal repo / acquisition tool name only — **not** the product brand.

---

## 2. Locked decisions (do not reinvent)

| Decision | Lock |
|----------|------|
| Product name | **Service Ghost** only |
| Category | DFY **lead recovery** for money trades — not SEO SaaS, not growth agency, not Slack AI employee, not beauty PLG |
| Positioning | Technical translator / outcome seller — clients buy **booked jobs + time back**, not “AI” |
| Client OS | **GoHighLevel** (site, CRM, SMS, Voice AI, Conversation AI, missed-call text-back, calendars, reviews) — **in the client’s account** |
| SG sales CRM | **GoHighLevel sales location** (pipeline / Launch Calls / Assessments / Gold·Silver dial queues). Client installs stay in **client** GHL sub-accounts — see `docs/GHL-API.md` · `docs/ATTIO.md` (deprecated) |
| Acquisition engine | Prospecting Hub tooling (scrape → score → copy) + cold dial queues + **warm network + monthly meetup** |
| Primary GTM | Dual offer: site wedge + AI booking agent → cash + MRR toward **$50k/mo** |
| Sales motion (cold) | Cold dial → **Job Leak Scorecard** bridge if needed → **Launch Call** → deposit → snapshot |
| Sales motion (warm / custom) | **Service Ghost Assessment ($999)** → recommend A/B/C/Concierge → deposit → install |
| Capacity | Max **4 installs / week** (real scarcity only) |
| Site guarantee | Site live within **72 business hours** of intake + access, or **work free until live** |
| Assessment guarantee | Clear written job-leak map + recommended path, or **full refund** |
| Fulfillment frame | **Assess → Optimize → Automate** (fix process before automating) |
| Foundation call | **Partner-owned** week-1 context setup (brand voice, hours, job types, calendar rules) |
| Product Line 2 (Ghost Growth) | **Repo live:** [`thesovereignman/ghostgrowth`](https://github.com/thesovereignman/ghostgrowth) — Turbine-shaped AI growth/content pod; **detached** from Job Leak / Job Capture GTM. See `docs/plans/ghost-growth-line-2.md` + `docs/GHOST-GROWTH.md`. Do not lead dialer. Does not block P0. |
| Ghost Creatives | Superseded as name-lane by Ghost Growth consideration; old worktree stays non-CANON until founder locks Line 2 |
| Site Solo/Growth | Secondary inbound only |
| `/redesign` $199 | Attraction / downsell only — not dialer primary |
| Fake proof | Never claim “600+ SMBs” or SOC 2 until true |

---

## 3. Offer ladder

### Attraction (dual-track)

| Track | Name | Price | Use when |
|-------|------|-------|----------|
| Cold dial | **Job Leak Scorecard** | Free | Soft bridge on dial; 1-page mobile/site grade + 3–5 fixes → Launch Call. **Never call it an audit to the client.** |
| Warm / referral / custom | **Service Ghost Assessment** | **$999** | Mandatory gate before custom/complex work. 45-min discovery → short slide report → 30-min review. Nothing built. Scopes A/B/C/Concierge. |

**Assessment note:** Price discovery lesson — cheap diagnostics get ignored; ~$999 creates buy-in. Discount only for guinea-pig warm tests (see warm plan).

### Core (default close when site is weak)
| SKU | Name | Price | Promise |
|-----|------|-------|---------|
| **C** | **Job Capture Launch** | **$4,997** | Site live ≤72 business hours + Ghost Agent install + month 1 included + bonuses |

### Feature downsell
| SKU | Name | Price | Promise |
|-----|------|-------|---------|
| **A** | Website Launch | **$1,997** | Live GHL lead-capture site in 72 business hours |

### Continuity
| SKU | Name | Price | Promise |
|-----|------|-------|---------|
| **B** | Ghost Agent | **$997** setup + **$497**/mo | Missed calls / after-hours / estimate follow-up → book into calendar |
| **B+** | **Ghost Concierge** | Start **~$1,200**/mo (raise after every immediate yes) | Agent live + ~2×45 min/mo done-with-you optimization + async channel (perceived value). Higher accountability tier. |

**Pricing rule (Concierge / when B yes-rate is too high):** If you get more yeses than nos, you’re underpriced — raise after every close until you hear no.

**Retired name:** “Launch Stack” → use **Job Capture Launch**.  
**Retired client language:** “Job Leak Audit” → **Job Leak Scorecard** (free) or **Service Ghost Assessment** (paid).

**Payment:** 50% deposit to start; balance on site go-live (A/C). B setup due before agent goes live. Assessment paid before discovery (or guinea-pig discount terms).

**Setter rule:** Bad/no site (scorecard F/D) → lead C (bridge from A). Site OK + busy phones → B. Both pains → C. Warm/custom → Assessment first.

**Bonuses on C (honest):** Scorecard, GBP/CTA QA pass, missed-call script pack, estimate follow-up sequence, Day-7 optimization call, partner foundation call.

---

## 4. ICP

**P0 (call first):** Roofing, HVAC, plumbing, electrical, home services — owner-operators, ~1–25 crews/trucks.  
**Sweet spot (borrowed):** Big enough to afford install (~revenue with real bottlenecks), small enough that the owner is still in the weeds.  
**P1:** Wellness / clinics (booking-heavy) — do **not** attack GlossGenius’s fortress as core.  
**Warm (separate from cold dialer):** Personal network → Assessment guinea pigs + meetup RSVPs.  
**Out of dialer:** Capital/investors, MSP, funded SaaS.

**Anti-persona:** Custom-app buyers, white-label agencies wanting unlimited custom, pure SaaS tire-kickers, “just want a chatbot toy.”

**Three levers (every engagement must hit one):** effectiveness (more revenue / booked jobs), efficiency (time back), quality (better process / customer experience). If it doesn’t land on one, don’t sell it.

---

## 5. Funnel spine (copy + ops)

```
COLD:
  Cold dial (TOP_300)
    → Job Leak Scorecard ask (bridge)
    → Launch Call booked
    → Showed → Won A / B / C  (C = default)
    → Deposit + intake
    → Site live ≤72h (GHL snapshot in THEIR account)
    → Partner foundation call (week 1)
    → Optimize process → Automate (Ghost Agent)
    → Day-7 / Day-30 retain (+ accountability line)
    → One peer referral ask

WARM / CUSTOM:
  Network text or meetup
    → Service Ghost Assessment ($999)
    → Recommend A / B / C / Concierge
    → Deposit → same fulfillment path
```

**North-star leading metric:** Launch Calls booked / week (+ Assessments booked on warm)  
**North-star lagging:** Cash collected (30d) + Ghost Agent / Concierge MRR  
**Quality:** Install → Day-30 retained (invoice #2)

---

## 6. Money model (100M shape)

```
Traffic (Core Four — cold dial first; warm + meetup parallel)
  → Attraction: Scorecard (free) / Assessment ($999)
  → Core: Job Capture Launch $4,997
  → Downsell: Website Launch $1,997
  → Continuity: Ghost Agent $497/mo → Concierge ~$1,200+/mo
```

**Path to ~$50k/mo (assumption — remasure after first 20 showed calls):**  
~6×C + ~4×A + ~2×B setups + MRR mix (B + Concierge) ≈ $50k.  
Needs ~12 paid installs/mo (~3/week) inside 4/week capacity.

**Core Four order:** Cold outreach first → warm → content → paid last (skip until CAC known).  
**Meetup:** Monthly local “AI for home-service owners” — see `docs/plans/warm-pipeline-and-meetup.md`.

---

## 7. Stack architecture

```
Prospecting Hub (internal)
  Apify scrape → qualify/score → AI copy → dial queues
        ↓
GHL Sales location (your pipeline + Launch Call calendar)
        ↓
Operator clones GHL snapshot → CLIENT sub-account (they own it)
        ↓
Partner foundation → Optimize → Voice / Conversation AI + missed-call + calendar
```

| Layer | System |
|-------|--------|
| Client website, CRM, SMS, phone AI, booking, reviews | **GHL (client-owned)** |
| Finding / scoring leads | Hub + CSV queues |
| Your sales logging | GHL sales location (manual OK week 1) |
| Gaps after first cash | Hub→GHL sync, Scorecard PDF, dial logger |
| SG Inc. ops analytics (post-installs) | Hub Postgres → **MotherDuck** marts |

**Do not block revenue on:** proprietary voice layer, spectral brand rebuild, site redesign of serviceghost.ai, Smartlead automation, **Ghost Growth / Creatives build-out**, MotherDuck/Graphed.

---

## 8. Competitive map (research Jul–Aug 2026)

| Company | What they are | vs Service Ghost |
|---------|---------------|------------------|
| **Broccoli AI** | AI lead-mgmt / voice agents for trades (ServiceTitan partner; mid-market+) | **P0 phone/booking peer** — not a DFY site peer. See `docs/research/broccoli-competitive-2026-08.md` |
| **Heyfield / Rosie / etc.** | AI answering minute bundles | Adjacent Ghost Agent software-without-site |
| **Viktor.com** | AI employee in Slack/Teams | Wrong ICP/channel |
| **Genius.ai** | Social selling / reels / DM | Different category |
| **GlossGenius Reception** | 24/7 front desk for beauty | Closest *job*; they don’t install sites for trades |
| **ClickFlow** | AI SEO SaaS | Fence “not SEO” |
| **Single Grain** | Growth agency | Fence “not agency retainer” |

**Elevation:**
1. Speed-to-live-site on GHL (72h)  
2. Proof = missed calls / jobs booked / after-hours  
3. Fence: **site + phone agent for money trades**, in *their* account — not a ServiceTitan AI call seat  

**Living plan:** `docs/plans/competitive-research-plan.md`

---

## 9. Voice & language

**Tone:** Direct, calm, owner-to-owner. Concrete numbers and timelines.  
**YES words:** missed calls, booked jobs, live in 72 hours, after-hours, follow-up, click-to-call, Launch Call, Job Capture Launch, Job Leak Scorecard, Service Ghost Assessment, Ghost Concierge.  
**NO words:** audit (client-facing), Launch Stack, game-changing, 10x, revolutionary, secret, SOC 2 (until true), “600+ SMBs” (until true), fake bonus inflation.

**Retain / accountability (say out loud):**  
> “You could tweak this yourself — you pay so it actually gets done.”

**Emotional frame:** Stay on the roof / in the truck — we catch the lead.

---

## 10. Objection cards (locked)

| They say | You say |
|----------|---------|
| “We have a guy / agency” | Not a 90-day rebrand — 72h lead-capture. Keep them for brand if you want. |
| “AI chatbots suck” | Agree on toys. This answers the phone, texts missed calls, books your calendar in GHL. |
| “Too expensive” | One recovered job often covers Job Capture; site-only $1,997 is the low-regret path. |
| “We’ve tried GHL” | Software without install is a login. We clone a done snapshot into **your** account, brand it, wire the agent. |
| “Do you own our setup?” | No — it lives in your GHL. Transferable. We don’t hostage your automations. |
| “Is this like those AI employee tools?” | Those live in Slack for office teams. We live on your business line for customers hiring you. |
| “Isn’t this like Broccoli / AI receptionist?” | Broccoli is an AI call platform for bigger ServiceTitan shops — mid-market deals often land around **$20–40K/year**. We install a **live job-capture site** on **your** GHL **and** put a Ghost on the phones for published cash + **$497/mo** continuity — site + phones for owner-operators. |

---

## 11. Where things live

| Role | Path / note |
|------|-------------|
| HOT code (deploy) | `prospecting-hub` repo → Vercel → **serviceghost.ai** |
| Product marketing context | `.agents/product-marketing.md` (v4) |
| This handoff | `docs/SERVICE-GHOST-HANDOFF.md` |
| Model update log | `docs/plans/sg-model-updates-2026-08-01.md` |
| Warm + meetup | `docs/plans/warm-pipeline-and-meetup.md` |
| **Line 2 — Ghost Growth** (consider) | `docs/plans/ghost-growth-line-2.md` |
| Strategic memory registry | `docs/omega-venture/STRATEGIC-MEMORY.md` |
| Company Brain save / apply | `docs/omega-venture/COMPANY-BRAIN-SAVE.md` · `omega-staging/APPLY-MEMORY-TO-OMEGA.sh` |
| Company Brain distill | `omega-staging/8. Service Ghost/04_Company-Brain/SG-STRATEGIC-SAVE-2026-08-02.md` |
| Turbine research | `docs/research/heyturbine-competitive-2026-08.md` |
| Broccoli research (L1 phone peer) | `docs/research/broccoli-competitive-2026-08.md` · `research/broccoli/` · plan `docs/plans/competitive-research-plan.md` |
| **Marketing site plan (P2)** | `docs/plans/sg-marketing-site-plan.md` |
| Owner.com site/messaging research | `docs/research/owner-com-site-messaging-2026-08.md` |
| Product build plan | `docs/plans/service-ghost-build-plan.md` |
| SDR hire pack | `docs/sdr/` |
| Legacy $199 redesign | `docs/offer.md` — secondary only |
| Canon strategy (Omega) | `/Volumes/Omega SSD/8. Service Ghost/` |
| **Brand guidelines (CANON)** | `/Volumes/Omega SSD/8. Service Ghost/02_Brand/Service Ghost Branding/` |
| Workspace 2A migrate | `omega-staging/MIGRATE-2A-ON-MAC.sh` |

---

## 12. What’s built vs what’s next

### Built / armed
- Live Next.js Hub + marketing site + forms → Postgres + Resend  
- Apify → qualify → AI copy pipeline  
- Dual-offer dial queues (~4,116 ICP phones; TOP_300 ready)  
- 100M Grand Slam + founder-approved Assessment / Concierge / warm / meetup updates  
- GHL chosen as client OS  

### Not started (revenue blockers are human, not code)
- Dial TOP_300 → Launch Calls  
- GHL sales pipeline + calendar + payment + master snapshot  
- Assessment deliverable (discovery script + slide template + review)  
- Warm 10-text guinea-pig push  
- First monthly meetup date  
- First deposit / first site live  

### Next adventure (priority order)
1. GHL sales setup + master snapshot + deposit link  
2. Assessment pack (template) + Scorecard 1-pager  
3. Dial for Launch Calls **and** text 10 warm Assessment offers  
4. Schedule first meetup  
5. First Job Capture install ≤72h → partner foundation → Optimize → Automate  
6. **P2 marketing site** per `docs/plans/sg-marketing-site-plan.md` (after cash) · Hub sync / MotherDuck later  

**Single next action:** Finish founder prep (GHL + calendar + TOP_300) **and** send the 10 warm Assessment texts; book first meetup date.

---

## 13. Marketing loops (run these)

1. **Weekly dial KPI / revenue retro**  
2. **VOC capture**  
3. **Scorecard → Launch Call nurture** (human approve)  
4. **Warm Assessment + meetup follow-up**  
5. **Day-7 / Day-30** (+ accountability line)  
6. **Short-video hooks** after VOC  
7. **Churn watch** after ≥3 MRR accounts  

Nothing auto-publishes without a human checkpoint.

---

## 14. Open assumptions (label as unknown until measured)

- Show→close rate (modeled ~25%)  
- Assessment → install conversion  
- Concierge willingness-to-pay vs $497 Ghost Agent  
- Operator COGS per snapshot + agent  
- True weekly capacity beyond 4  

---

## 15. Memory instructions for Grok

**Persistent strategic memory is multi-focus.** See `docs/omega-venture/STRATEGIC-MEMORY.md`. Hold L1 Job Capture, L2 Ghost Growth, Brand, SDR, warm/meetup, and deferred Hub/analytics **in parallel**. Priority = what to execute now; it is not permission to forget other focuses.

1. Speak **Service Ghost**, never two-product branding.  
2. Sell **Job Capture Launch ($4,997)** as the Grand Slam; A/B/Concierge as ladder.  
3. Use **Scorecard** (free) / **Assessment** (paid) — never client-facing “audit.”  
4. Assume **GHL in the client’s account**.  
5. Optimize active P0 for **Launch Calls, Assessments, and deposits** — while keeping L2/Brand in the registry.  
6. Never invent proof.  
7. Partner owns foundation call; fulfillment = Assess → Optimize → Automate.  
8. **Ghost Growth** is Line 2 in memory (consider) — fence from dialer; do not delete the focus.  
9. If strategy conflicts with old `$199` / Solo-Growth-primary / “audit” docs, **this handoff wins**.

---

## 16. Wall one-liners

**Primary (outcome):**  
> Money trades get phones covered and a live job-capture site in 72 hours — so missed calls become booked jobs while the owner stays on the tools.

**Secondary (install detail):**  
> We install the site on your GoHighLevel and put a Ghost on the phones — you own the account; we make it work.

---

*Updated 2026-08-01 with founder-approved Assessment dual-track, Ghost Concierge, client-owned GHL, Assess→Optimize→Automate, warm pipeline, meetup, accountability line. Prior synthesis: product-marketing, 100M Grand Slam, competitive research.*
