# ServiceGhost GTM — $50k/month

**Offer:** AI marketing / booking agent + low-cost, duplicatable **GoHighLevel** website  
**Delivery:** Backend **agency operator partner** executes on **your AI technical stack**  
**Sales motion:** Appointment setter dials local SMB; books install/onboarding, not a deep tech demo  

**Capital and MSP are separate campaigns** — see `parallel_tracks/campaigns/`.

---

## 1. Positioning (one sentence)

We get local service businesses a **live lead-capture website in days** and an **AI agent that markets, answers, and books** so the owner feels ROI in week one — without hiring a marketing team.

---

## 2. Product stack (what you sell vs what partner runs)

| Layer | What client buys | Who does it | Tooling |
|-------|------------------|-------------|---------|
| **Wedge** | Fast website / funnel | Operator partner | **GoHighLevel snapshot** (clone per client) |
| **Core** | AI marketing + booking agent | Operator + your stack | ServiceGhost AI (missed calls, SMS/email follow-up, booking, reviews) |
| **Ops** | CRM, pipeline, reminders | Operator | GHL pipelines + your agent workflows |
| **You** | Offer, pricing, sales system, QA | Founder / sales | Scripts, queues, close |

**Client value timeline**

| When | What they feel |
|------|----------------|
| Day 0–2 | Audit + “we can fix this” proof |
| Day 2–5 | **New GHL site live** (mobile, click-to-call, form → SMS) |
| Day 5–14 | AI agent on missed calls / after-hours / estimate follow-up |
| Day 14–30 | First booked jobs attributed to site + agent → expand / retain |

Low cost of entry on the **site** makes “yes” easy; agent is the **margin + stickiness**.

---

## 3. Offer ladder (keep simple)

| SKU | Entry | Promise | Fulfillment |
|-----|-------|---------|-------------|
| **A. GHL Website Launch** | Low flat ($1.5–2.5k typical band) | Live site in 48–72h | Snapshot + brand/colors/services/GBP |
| **B. AI Marketing Agent** | Setup + monthly | Never miss the lead again | Agent on your stack wired to GHL/phone |
| **C. Launch Bundle** | Mid package ($3–5k+) | Site this week, agent next | A then B — **default close** when site is weak |

**Rule for setter:**  
- Bad/no site → lead **A**, always bridge to **C**  
- Good site, busy phones → lead **B**  
- Confused / both pains → **C**

Do not invent custom builds on the sales call. Everything maps to a **GHL snapshot + agent recipe**.

---

## 4. Path to $50k/month (working model)

Tune numbers to your real prices; this is the **shape**:

| Engine | Monthly target | Notes |
|--------|----------------|-------|
| Website launches | 8–12 × ~$2k | Cash, fast trust |
| Bundles | 4–6 × ~$4k | Best cash/close |
| Agent setup fees | 6–10 × ~$0.5–1.5k | |
| **Agent MRR** | Growing base × $300–800 | Compounds to floor |
| **Total** | **~$50k** | Mix cash + MRR |

**Setter throughput (illustrative)**  
- 40–60 dials/day connected attempts  
- ~8–15% meaningful conversations  
- 1–2 installs booked/day team-wide → operator capacity is the constraint, not leads  

Leads are ready in:

`parallel_tracks/campaigns/01_serviceghost/`

---

## 5. Who we call (ICP)

**P0 — call first**

- Roofing, HVAC, plumbing, electrical  
- Other home services (from Maps / no-website scrapes)  

**P1 — still SG**

- Wellness / alt therapy / clinics (booking-heavy)  
- Local restaurants / hospitality (careful: different copy)  

**Not in this campaign**

- Capital / investors → `campaigns/02_capital/`  
- MSP / Deliveryman → `campaigns/03_msp/`  
- Funded startups / pure SaaS lists  
- Personal network (relationship channel, not cold SG dialer)

---

## 6. Sales → operator handoff

```
Setter books "Launch Call" (15–20 min)
        ↓
Closer confirms SKU (A / B / C) + payment
        ↓
Operator partner receives intake form:
  - Business name, services, service area
  - Logo / colors / GBP link / phone
  - Hours, after-hours rules
  - Website goals (calls vs forms)
        ↓
Operator clones GHL snapshot → customizes → goes live
        ↓
Operator wires ServiceGhost AI recipes to phone/GHL
        ↓
Day-7 check-in: leads, missed calls recovered, next upsell
```

**Sales never promises custom code.**  
**Operator never invents new offers on the call.**

---

## 7. Appointment setter daily kit

1. Open **`campaigns/01_serviceghost/SG_TODAY_TOP_300.csv`**  
2. Prefer rows with `primary_offer_campaign = website_first` (fastest “wow”)  
3. Use `audit_reasons` / `pain_hook` if present  
4. Book **Launch Call** with operator calendar  
5. Log `call_status` / `demo_booked`  

Scripts: see Dual-Offer Playbook (GHL language) below.

---

## 8. Messaging pillars

1. **Speed:** Live in days, not months.  
2. **Duplication:** Same GHL system every client → reliable delivery.  
3. **AI that works the lead:** Marketing + booking agent, not “another chatbot toy.”  
4. **Owner time back:** They stay on the tools; agent and site catch demand.  
5. **Low regret entry:** Website SKU is cheap enough to say yes; agent is the growth path.

---

## 9. What not to do

- Mix investor or MSP prospects into this dialer  
- Sell bespoke websites that break the snapshot model  
- Over-demo AI before the site wedge when the site is broken  
- Let sales own fulfillment (operator owns GHL + agent install)

---

## 10. Files map

| Path | Role |
|------|------|
| `parallel_tracks/campaigns/01_serviceghost/` | **Revenue dialer** |
| `parallel_tracks/campaigns/02_capital/` | Separate capital campaign |
| `parallel_tracks/campaigns/03_msp/` | Separate MSP campaign |
| `enrichment/DUAL_OFFER_PLAYBOOK.md` | Call structure + audit routing |
| `sales_exports/MASTER_all_niches.csv` | Source CRM |
| `google_email_verify/` | MX-clean emails for sequences |

Rebuild queues:

```bash
python3 parallel_tracks/build_campaign_queues.py
```
