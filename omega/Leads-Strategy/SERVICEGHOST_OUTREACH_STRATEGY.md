# ServiceGhost Outreach Strategy — AI Agent GTM

**Goal:** Turn organized lead lists into a repeatable AI-agent outreach system that books demos / closes ServiceGhost for service businesses.

**Assumption:** ServiceGhost sells AI agents that act as a “ghost” teammate for service operators — e.g. answer phones, book jobs, follow up on estimates, handle FAQs, recover missed calls. If your offer differs (e.g. only voice, only CRM, only home services), tighten messaging below but **keep the same priority order**.

---

## 1. Who to sell first (ICP stack)

### Tier A — Home service owners (money first)

| Niche | Why they buy | Pain to lead with | Offer angle |
|-------|--------------|-------------------|-------------|
| **Roofing** | Seasonal spikes, estimate no-shows, storm surge | Missed calls = lost jobs | 24/7 booking + estimate follow-up agent |
| **HVAC** | Emergency + seasonal; techs on roofs/attics | After-hours calls go to voicemail | After-hours dispatcher that books & qualifies |
| Adjacent trades in HVAC scrape (general contractors, appliance repair) | Same ops pain | Only after true HVAC/roofer pipeline is live | Same core pitch |

**Buyer:** Owner / ops manager / office manager  
**ACV expectation:** SMB, short cycle (days–weeks)  
**Channels:** SMS + call (phone-rich lists) + short email

### Tier B — Appointment-based practices

| Niche | Why | Caution |
|-------|-----|---------|
| **Alternative therapy / clinics** | Booking + reminders + intake | No clinical claims; HIPAA/privacy language; softer tone |

### Tier C — Industrial / multi-location ops

| Niche | Why | Cycle |
|-------|-----|-------|
| **Mechanical / industrial engineering firms** | Field service, parts, plant downtime | Longer; multi-stakeholder (CFO + Ops) |

### Tier D — Tech companies (selective)

| Source | Use when |
|--------|----------|
| Funded startups (Growth Plan) | They just raised → hiring freeze mindset → buy agents instead of headcount |
| Filtered IT lists | Only titles: Head of Support, CX, Ops, COO — **not** CISO by default |

### Do not product-pitch

- Family offices, PE, VC, angel PDFs  
- Techstars co-investors (use for capital or intros)  
- CEBUVA affiliates (partner track)  
- Unfiltered 70k SEA cyber dumps (burn domain reputation)

---

## 2. Sequence strategy by category

### Wave 1 (Week 1–2): Home services close-loop

1. **Clean HVAC** — keep: hvac / heating / AC / plumbing-adjacent if present. Drop: auto repair, tires, pure retail noise.  
2. **Unify roofing CSV** + export Numbers → CSV.  
3. **Normalize schema** (see §4).  
4. **Launch 2 agent playbooks:**
   - Playbook R: Roofing estimate recovery  
   - Playbook H: HVAC missed-call / after-hours  
5. Volume target: **50–100 new contacts/day** per domain until reply rate stabilizes (start lower if domain is new).

### Wave 2 (Week 2–4): Healthcare wellness

- Softer copy; emphasize **scheduling + intake**, not diagnosis.  
- Prefer email + LinkedIn over aggressive SMS cold.

### Wave 3 (Week 3–6): Funded startups + industrial

- Startup angle: “You raised — don’t burn it on L1 support headcount.”  
- Industrial: ROI case study, pilot plant / service desk, longer nurture.

### Parallel track (anytime): Capital & network

- Techstars alumni with email → **founder-to-founder** or investor intros, not mass product spam.  
- Family office PDFs → extract only when fundraising.

---

## 3. AI agent architecture (how to run outreach)

Use **separate agents with separate prompts and offer hooks** per niche. One generic “sell ServiceGhost” agent will underperform.

```
                    ┌─────────────────────┐
                    │  Master lead store  │
                    │  (normalized CSV)   │
                    └──────────┬──────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         ▼                     ▼                     ▼
   Agent: Roofing        Agent: HVAC          Agent: Clinic
   estimate F/U          after-hours          booking
         │                     │                     │
         └─────────────────────┼─────────────────────┘
                               ▼
                    ┌─────────────────────┐
                    │  Reply classifier   │
                    │  (interest / OOO /  │
                    │   not owner / stop) │
                    └──────────┬──────────┘
                               ▼
                    ┌─────────────────────┐
                    │  Closer agent or    │
                    │  human (demo book)  │
                    └─────────────────────┘
```

### Agent roles

| Agent | Job | Input lists |
|-------|-----|-------------|
| **Enricher** | Fill missing phone/email/website; flag bad emails | All P0–P1 |
| **Personalizer** | Website scrape: services, city, Google reviews gap | HVAC, Roofing, Clinics |
| **Outbound writer** | 3–4 touch sequence per niche | By segment |
| **Sender / dialer** | Email + SMS (+ optional voice drop) | Compliant send infra |
| **Reply brain** | Classify intent; book calendar link | All replies |
| **CRM logger** | Stage: new → contacted → replied → demo → won/lost | All |

### Recommended touch pattern (home services)

| Day | Channel | Goal |
|-----|---------|------|
| 0 | SMS or email | Specific pain + one proof point |
| 2 | Opposite channel | Soft bump + micro case (“contractor in [region]”) |
| 5 | Email or voicemail | Offer 15-min setup / free call audit |
| 10 | Breakup | “Close your file?” — often highest reply |

**Rule:** Max 1 ask per message. Ask = book call **or** reply YES for audit — not both plus a PDF plus a Loom.

---

## 4. Data ops before any send

### Canonical columns for agents

```text
lead_id, niche, subniche, company_name, contact_full_name, first_name,
title, email, phone, website, city, state, country, linkedin_url,
source_file, email_status, phone_status, priority_tier, personalization_notes
```

### Hygiene checklist

- [ ] Dedupe on email + phone + domain  
- [ ] Remove Invalid_Leads and `#ERROR!` phones  
- [ ] Suppress role emails only if bounce-prone (`info@` OK for small contractors if no personal email)  
- [ ] Tag `priority_tier` A/B/C  
- [ ] Drop investor / affiliate files from product campaigns  
- [ ] Export all `.gsheet` stubs from Google Drive  
- [ ] Delete or quarantine duplicate SEA 74k twins before enrich spend  

### Quality scores (simple)

| Score | Rule |
|-------|------|
| A | Named owner + verified email + phone + website |
| B | Company + email OR phone + website |
| C | Phone-only or email-only  
| F | Invalid / competitor / employee not decision-maker |

**Agents only auto-send A/B.** C goes to enricher first.

---

## 5. Messaging pillars (by niche)

### Roofing (example angles)

1. “Storm week = 40% of calls go unanswered — we catch them.”  
2. “Estimate sent, no reply — ghost follows up so you don’t.”  
3. “Reviews + booking on autopilot after every job.”

### HVAC

1. “After-hours emergency calls booking while techs sleep.”  
2. “Filter tire-kickers; only dispatch qualified jobs.”  
3. “Never lose a lead because the truck was on a roof.”

### Alternative therapy

1. “Fewer no-shows with reminder + reschedule agent.”  
2. “Intake questions answered without your front desk.”  
3. “You stay clinical; the agent stays administrative.”

### Funded startups

1. “Support that scales without your Series A runway.”  
2. “Agent handles L1 so founders stay in product.”

### Industrial

1. “Field service intake that doesn’t drop when the plant is down.”  
2. “One number, 24/7, logged into your CRM.”

---

## 6. Compliance & deliverability (non-negotiable)

- **SMS (US):** TCPA — consent rules for marketing texts; prefer transactional-style first touch only where legal; when in doubt use email first or manual call.  
- **Email:** Warm domain(s); separate domains for high-volume experiments; SPF/DKIM/DMARC.  
- **Health vertical:** No diagnosis, no PHI in prompts; business-ops language only.  
- **Opt-out:** Honor STOP / unsubscribe in the reply agent automatically.  
- **Do not** blast 70k SEA IT list on a primary domain.

---

## 7. 30-day operating plan

| Week | Focus | Success metric |
|------|-------|----------------|
| **1** | Export Drive stubs; clean HVAC+Roofing; build normalized master CSV; 2 niche agents live | 200–500 A/B leads ready |
| **2** | Full Wave 1 outbound; reply agent + calendar | ≥3–5% positive reply or call connect on A leads |
| **3** | Add therapy vertical; iterate copy from replies | First demos booked |
| **4** | Add startups/industrial; kill losing hooks | ≥1 paid pilot or closed deal signal |

### KPIs to track per niche

- Deliverability / bounce  
- Open or SMS reply rate  
- Positive reply rate  
- Demo booked  
- Pilot started  
- Cash collected  

**Kill or rewrite** any niche with <1% positive reply after 200 quality sends.

---

## 8. What not to do

1. One mega-list combining investors + roofers + CISOs.  
2. Cybersecurity pitch recycled for ServiceGhost.  
3. Sending before niche cleaning on HVAC.  
4. Treating Techstars alumni as cold product leads only.  
5. Ignoring the HOT list stub — export it; it may outrank everything.

---

## 9. Immediate next actions (ordered)

1. **Export** `Copy of HOT lead list.gsheet` + Growth Plan week stubs from Drive (`support@growthos.agency` account).  
2. **Export** Roofers `.numbers` → CSV into `01_Home_Services/Roofing/`.  
3. **Build** `00_Strategy/master_leads_normalized.csv` from HVAC + Roofing only.  
4. **Filter** HVAC categories to true home HVAC.  
5. **Stand up** Enricher → Personalizer → Outbound → Reply agents for Roofing + HVAC.  
6. **Park** `05_Investor_Fundraising` and bulk SEA lists away from send infrastructure.  
7. **Optional:** Filter Apollo industrial list for “service / field / facilities / ops” titles before Wave 3.

---

## 10. Folder quick reference

```text
Leads/
  00_Strategy/          ← this file + inventory
  01_Home_Services/     ← START product outreach here
  02_Healthcare_Wellness/
  03_Industrial_B2B/
  04_Tech_SaaS_Buyers/  ← selective / secondary
  05_Investor_Fundraising/  ← capital only
  06_Other_Affiliates_Misc/
  99_Archives_Zips/
  99_Google_Sheet_Stubs/
```
