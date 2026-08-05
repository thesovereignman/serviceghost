# Lead Inventory — ServiceGhost Outreach

**Last organized:** 2026-07-12  
**Purpose:** Map every list to category, niche, ICP fit, and usable volume for AI-agent outreach.

---

## Folder taxonomy

| Folder | Role for ServiceGhost | Priority |
|--------|----------------------|----------|
| `01_Home_Services/` | **Primary buyers** — trade contractors who miss calls / need booking + follow-up agents | **P0** |
| `02_Healthcare_Wellness/` | Service practices (booking, intake, reminders) | **P1** |
| `03_Industrial_B2B/` | Ops-heavy firms; longer cycle, higher ACV | **P2** |
| `04_Tech_SaaS_Buyers/` | Secondary ICP — AI/ops buyers at tech cos; also legacy cyber lists | **P2–P3** |
| `05_Investor_Fundraising/` | **Not product sales** — capital / network only | Separate track |
| `06_Other_Affiliates_Misc/` | Affiliates / unknown hot list | Low / clarify |
| `99_Archives_Zips/` | Source zips (already extracted) | Archive |
| `99_Google_Sheet_Stubs/` | Empty pointer files only | Export from Drive |

---

## P0 — Home services (start here)

### HVAC — `01_Home_Services/HVAC/`

| File | Rows (approx) | Fields | Notes |
|------|---------------|--------|-------|
| `HVAC PHONE NUMBERS 6-16 - Copy of hvac_contractor_in_everett.csv` | ~885 | Business name, address, category, website, email, phone, quality | Everett/WA-heavy scrape; many true HVAC + some adjacent (auto repair, tires) |
| `Copy of Copy of HVAC PHONE NUMBERS 6-16.gsheet` | stub | Google Drive pointer | Export full sheet if more regions exist |

**Niche tags in data:** `hvac contractor` (~366), AC contractor, heating, general contractor, plus noise categories.

**Best for:** Phone + SMS + email AI agents; owner-operator outreach; missed-call recovery pitch.

### Roofing — `01_Home_Services/Roofing/`

| File | Rows (approx) | Fields | Notes |
|------|---------------|--------|-------|
| `Contacts New Leads.csv` | ~1,219 | Full contact schema (name, title, email, phone, company, LI, industry) | Strong person-level data; industry ≈ Construction |
| `Roofers - All_Mar 25 22 9_10 pm.numbers` | large | Apple Numbers | Export to CSV before agent use |

**Best for:** Storm-season campaigns, estimate-follow-up agents, review/reputation agents.

---

## P1 — Healthcare / wellness

### Alternative therapy — `02_Healthcare_Wellness/Alternative_Therapy/`

| File | Rows (approx) | Fields | Notes |
|------|---------------|--------|-------|
| `Contacts New Leads.csv` | ~2,000 | Same rich contact schema as roofing | Practitioners / clinic owners; sensitive vertical (compliance tone) |

**Best for:** Appointment booking agents, patient intake Q&A, no-show reduction — **not** medical advice bots.

---

## P2 — Industrial B2B

### Mechanical / industrial engineering — `03_Industrial_B2B/Mechanical_Industrial_Engineering/`

| File | Rows (approx) | Fields | Notes |
|------|---------------|--------|-------|
| `Mechanical or Industrial Engineering - Sheet1.csv` | ~792 | Apollo-style: title, company, email, seniority, phones, LinkedIn, revenue | Mostly C-suite finance/ops at industrial firms |
| Duplicate `...Sheet1 - Mechanical...csv` | same | Duplicate export | Prefer one file; dedupe later |
| `.gsheet` stub | — | Drive pointer | |

**Best for:** Multi-location service / field-ops AI, after-hours coverage, parts/order intake — longer sales cycle.

---

## P2–P3 — Tech / SaaS / IT buyers

### Funded startups (Growth Plan) — `04_Tech_SaaS_Buyers/Funded_Startups_Growth_Plan/`

| File | Rows | Notes |
|------|------|-------|
| `Growth Plan - 09-15 December 2024.csv - Sheet1.csv` | ~297 | Fresh funding + CEO email; industries mixed (AI, FinTech, Health, Energy…) |
| Multiple `Copy of Growth Plan…gsheet` | stubs | Export weekly cohorts from Drive for full history |

**Best for:** Lean teams that need customer support / SDR agents without hiring.

### Cyber hiring signals — `04_Tech_SaaS_Buyers/Cyber_Hiring_Signals/`

| File | Rows | Notes |
|------|------|-------|
| `CyberLeads Free List jan2025.csv` | ~59 | Hiring + tech stack; decision-maker often gated (“upgrade”) | Weak for cold email until emails unlocked |

### IT / cyber executives (Agentsstack) — `04_Tech_SaaS_Buyers/IT_Executives_Agentsstack/`

| File | Rows (approx) | Geography / slice |
|------|---------------|-------------------|
| `Copy of ANZ - ANZ.csv` (+ duplicate) | ~30.6k | Australia / NZ |
| `Copy of ASEAN - ASEAN.csv` | ~4.8k | ASEAN |
| `Copy of SEA list - SEA.csv` + twin SEA+India file | ~74.7k each | SEA bulk — **likely heavy overlap** |
| `Copy of apac cio digital…` | ~5.4k | APAC CIOs |
| SEA C-level Singapore / minus Singapore | smaller | Title-tier splits |
| SEA+India India C-level / below C-level | smaller | India ABM |
| `SEA +India… PH ABM.csv` | ~17 | Philippines CISO/CIO — high quality small list |
| Sweden / Datadome / Invalid_Leads | varies | Product-specific residual lists |
| Several `.gsheet` stubs | — | US / India / ANZ Drive sources |

**Caution:** Built for **cyber / IT sales** (Agentsstack era). Re-use only after filtering titles (Ops, CX, Support, COO) relevant to ServiceGhost — not CISOs unless product is security-adjacent.

### Website visitors — `04_Tech_SaaS_Buyers/Website_Visitors/`

| File | Rows | Notes |
|------|------|-------|
| `daily_1749773017.csv` | 1 | Intent visitor snapshot — pipe for daily enrich later |

---

## Separate track — investors & capital (`05_`)

**Do not mix into product cold outreach.** Use for fundraising, warm intros, or studio narrative only.

| Subfolder | Contents |
|-----------|----------|
| `Family_Offices_and_Funds/` | 13 org CSVs, PE/VC/FO PDFs, studio decks, xlsx |
| `Techstars_and_Accelerators/` | ~4,021 alumni founders (most have email); co-investors PDF |
| `Angels_and_VCs_PDFs/` | Black Founded Funds, Pre-Seed Lead Investors, US Women Angels |
| `Mentors_Networks/` | JP Morgan Atlanta mentors (~526) — network, not ICP |

---

## Misc — `06_Other_Affiliates_Misc/`

| File | Notes |
|------|-------|
| `CEBUVA-affiliates-…csv` | ~2,747 affiliate records — referral / partner track, not ServiceGhost buyers |
| `Copy of HOT lead list.gsheet` | Drive stub only — **export ASAP**; name implies high intent |

---

## Google Sheet stubs (action required)

`.gsheet` files are **not data** — they are Drive shortcuts (`doc_id` only). Owner email on stubs: `support@growthos.agency`.

**Export as CSV into the matching folder:**

- HOT lead list  
- Growth Plan weekly sheets  
- US / India / ANZ / ASEAN Agentsstack sheets  
- HVAC full sheet if multi-region  

---

## Rough usable volumes (product sales)

| Priority | Segment | Est. contacts | Data quality |
|----------|---------|---------------|--------------|
| P0 | HVAC | ~400–800 after niche clean | Phone + email; local |
| P0 | Roofing | ~1,200 | Person-level strong |
| P1 | Alternative therapy | ~2,000 | Person-level strong |
| P2 | Industrial (Apollo) | ~790 | Verified emails, senior titles |
| P2 | Funded startups | ~300+ (export more weeks) | CEO emails |
| P3 | IT exec bulk | 30k–100k+ | High volume, low ICP fit until filtered |
| — | Investors / Techstars | 4k+ founders | Fundraising / network only |

**Recommended first agent queue:** Roofing + HVAC cleaned (~1,500–2,000) → Alternative therapy → Funded startups → Industrial.
