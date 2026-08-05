# Complete File Exhaustion Catalog

**Files audited:** 134 (every non-`.DS_Store` file under `Leads/`)
**Errors:** 0
**Machine index:** `COMPLETE_FILE_INDEX.csv`
**Raw analysis:** `FULL_FILE_AUDIT.json` / `FULL_FILE_AUDIT.md`

## Reality check

| Bucket | Files | What it actually is |
|--------|------:|---------------------|
| Fundraising / studio research | 85 | PDFs, org CSVs, decks, Techstars — **not ServiceGhost buyers** |
| Tech / IT / cyber lists | 32 | Agentsstack + growth plan — filter hard or park |
| Home services (P0) | 5 | HVAC + Roofing (+ seed) |
| Meta strategy docs | 5 | Our organization docs |
| Industrial (P2) | 3 | Apollo export **exact duplicate ×2** + gsheet stub |
| Wellness (P1) | 2 | Alternative therapy CSV + zip archive of same |
| Affiliates / HOT | 2 | CEBUVA + HOT gsheet stub |

## Exact CSV inventory (41 files)

| Rows (data) | Emails | File | SG use |
|----------:|-------:|------|--------|
| 1457 | 1300 | `00_Strategy/master_leads_seed.csv` | Normalized P0 queue (HVAC+Roofing) |
| 877 | 873 | `01_Home_Services/HVAC/…everett.csv` | P0 HVAC (messy headers; category filter needed) |
| 1219 | 990 | `01_Home_Services/Roofing/Contacts New Leads.csv` | P0 Roofing — best person-level list |
| 2000 | 1999 | `02_Healthcare_Wellness/…/Contacts New Leads.csv` | P1 Wellness practices |
| 783 | 783 | `03_Industrial_B2B/…Sheet1.csv` | P2 Industrial — **DUPLICATE file pair** |
| 783 | 783 | `03_Industrial_B2B/…Sheet1 - Mechanical….csv` | DELETE or ignore — identical MD5 |
| 59 | 0 | `04_…/CyberLeads Free List jan2025.csv` | Hiring signals; DM emails gated |
| 297 | 237 | `04_…/Growth Plan Dec 2024.csv` | P2 funded startups + CEO emails |
| 30666 | 29048 | `04_…/Copy of ANZ - ANZ.csv` | IT bulk ANZ — **DUPLICATE ×2** |
| 30666 | 29048 | `04_…/Copy of ANZ - ANZ (1).csv` | Identical to ANZ.csv |
| 5402 | 5236 | `04_…/apac cio digital.csv` | APAC CIO digital buyers |
| 4831 | 4757 | `04_…/ASEAN.csv` | ASEAN IT/finance titles |
| 74741 | 74741 | `04_…/Copy of SEA list - SEA.csv` | SEA bulk — **DUPLICATE of twin SEA** |
| 74741 | 74741 | `04_…/SEA +India… - SEA.csv` | Identical MD5 to SEA list |
| 531 | 530 | `04_…/SEA C-level Minus Singapore` | Dup of Below C-level Singapore product |
| 531 | 530 | `04_…/Below C-level Singapore (product).csv` | Same as above |
| 134 | 132 | `04_…/C-level Singapore.csv` | Dup of workflow C-level SG |
| 134 | 132 | `04_…/C-level Singapore (workflow).csv` | Same as above |
| 201 | 107 | `04_…/Below C-level India.csv` | India mid-level |
| 24 | 24 | `04_…/C level India.csv` | India C-level small |
| 463 | 0 | `04_…/Datadome Botman India.csv` | Legacy bot product targets — not SG |
| 17 | 16 | `04_…/PH ABM.csv` | PH CISO/CIO ABM — high quality tiny |
| 70 | 0 | `04_…/Sweden.csv` | Sweden list — no emails in file |
| 165 | 0 | `04_…/Invalid_Leads.csv` | Suppression / bad leads |
| 1 | 0 | `04_…/daily_1749773017.csv` | Single website visitor intent row |
| 578 | 0 | `05_…/organizations (1).csv` | Angel groups Crunchbase export |
| 1000 | 0 | `05_…/organizations (2).csv` | VC/PE bulk (~1000) |
| 292 | 0 | `05_…/organizations (3).csv` | Family offices (~292) |
| 667 | 0 | `05_…/organizations (4).csv` | Investment banks (~667) |
| 448 | 0 | `05_…/organizations (5).csv` | UK PE (~448) |
| 86 | 0 | `05_…/organizations (6).csv` | UK angels (~86) |
| 803 | 0 | `05_…/organizations (7).csv` | UK VC (~803) |
| 35 | 0 | `05_…/organizations (8).csv` | UK FO groups (~35) |
| 103 | 0 | `05_…/organizations (9).csv` | UK IBs (~103) |
| 201 | 0 | `05_…/organizations (10).csv` | Canada PE (~201) |
| 31 | 0 | `05_…/organizations (11).csv` | Canada angels (~31) |
| 435 | 0 | `05_…/organizations (12).csv` | Canada VC (~435) |
| 11 | 0 | `05_…/organizations (13).csv` | Canada FO (~11) |
| 526 | — | `05_…/J.P. Morgan Atlanta Mentor Roster.csv` | Mentors network — intros not SG sales |
| 4021 | 3990 | `05_…/Techstars Alumni Founders.csv` | Founders network / fundraise — not SG ICP |
| 2747 | — | `06_…/CEBUVA-affiliates….csv` | Affiliate program users — partner track |

### CSV row math (unique usable, de-duplicated files)

| Segment | Unique data rows (approx) |
|---------|--------------------------:|
| P0 HVAC (raw) | 877 |
| P0 Roofing | 1,219 |
| P1 Alternative therapy | 2,000 |
| P2 Industrial (1 file) | 783 |
| Funded startups (1 week) | 297 |
| CyberLeads | 59 |
| IT ANZ (1 file) | 30,666 |
| IT ASEAN | 4,831 |
| IT APAC CIO | 5,402 |
| IT SEA bulk (1 file) | 74,741 |
| IT slices (SG/India/PH/SE) non-dup | ~900 |
| Invalid leads | 165 |
| Website visitors | 1 |
| Investor org CSVs (all) | ~4,700 |
| Techstars alumni | 4,021 |
| JP Morgan mentors | 526 |
| CEBUVA affiliates | 2,747 |
| **Master seed already built** | **1,457** |

## Google Drive stubs (14 gsheet + 1 gdoc) — NO LOCAL DATA

All are JSON pointers. Account on stubs: `support@growthos.agency`.

| Local name | Drive URL |
|------------|-----------|
| `01_Home_Services/HVAC/Copy of Copy of HVAC PHONE NUMBERS 6-16.gsheet` | https://docs.google.com/spreadsheets/d/1XwL3J5KhRWDo3RVClTXSTZnFVgOgDiH14VTkQrGrS-8/edit |
| `03_Industrial_B2B/Mechanical_Industrial_Engineering/Mechanical or Industrial Engineering - Sheet1.gsheet` | https://docs.google.com/spreadsheets/d/1cCiERyURXWDeaNU05VcdOIGBir1E_YudEk4pxyEOhVI/edit |
| `04_Tech_SaaS_Buyers/Funded_Startups_Growth_Plan/Copy of Growth Plan - 09-15 December 2024.csv.gsheet` | https://docs.google.com/spreadsheets/d/1ONy5qMhoiUcfIqGWvoyU3lDPIutnsvcdbFxpSS25QTM/edit |
| `04_Tech_SaaS_Buyers/Funded_Startups_Growth_Plan/Copy of Growth Plan - 13 - 19 January 2025.csv.gsheet` | https://docs.google.com/spreadsheets/d/1Z7c467xpwcPHFBQ8P0W-rHeWdNy-kJLemwf73p0Z2M8/edit |
| `04_Tech_SaaS_Buyers/Funded_Startups_Growth_Plan/Copy of Growth Plan - 23-29 December 2024.csv.gsheet` | https://docs.google.com/spreadsheets/d/18j4oDoBnnUQqNJ7SrWPD5JUHGKik9vOR126dZ-lYf78/edit |
| `04_Tech_SaaS_Buyers/Funded_Startups_Growth_Plan/Copy of Growth Plan - 27 - 02 February 2025.csv.gsheet` | https://docs.google.com/spreadsheets/d/1VL61L3XhNBf8EcV74RCDQCJ6AafTeFcBy4LbHLu6lQ4/edit |
| `04_Tech_SaaS_Buyers/Funded_Startups_Growth_Plan/Leads - Growth Plan - 06 - 12 January 2025.csv.gsheet` | https://docs.google.com/spreadsheets/d/1OjmUilJ2YaMJxFAeLDGkBsUvcFVg0Zduvx_0ygDnB78/edit |
| `04_Tech_SaaS_Buyers/IT_Executives_Agentsstack/ANZ LEADS by agentsstack.gsheet` | https://docs.google.com/spreadsheets/d/1rXhu6Vy-X-V9bV50RMRiTc117c7sohbJgAS3BDOo8Mw/edit |
| `04_Tech_SaaS_Buyers/IT_Executives_Agentsstack/APAC CIO Digital by agentsstack.gsheet` | https://docs.google.com/spreadsheets/d/1TKmwpIYDoPKFGuLgh41OEvzAbk8UhouNTMG3hXUvgzc/edit |
| `04_Tech_SaaS_Buyers/IT_Executives_Agentsstack/ASEAN LEADS AGENTSSTACK.gsheet` | https://docs.google.com/spreadsheets/d/1KQcbav499yoRWHpc4YpBzi9Op_KP1YgxVCTp4tfuxWQ/edit |
| `04_Tech_SaaS_Buyers/IT_Executives_Agentsstack/Copy of Cyber Agents - Linked-in Captions Email.gdoc` | https://docs.google.com/document/d/1wqVrjZbgdjL0gmxsLbUKfz0OnaGDsdgpkyqq5AIqW1A/edit |
| `04_Tech_SaaS_Buyers/IT_Executives_Agentsstack/India IT LEADS by agentsstack.gsheet` | https://docs.google.com/spreadsheets/d/122llfZGuI3Jfme8HdEPqigjtpQ_KpkUkMSe9nx5iN20/edit |
| `04_Tech_SaaS_Buyers/IT_Executives_Agentsstack/SEA+India+Sweden by Agentsstack Cyber&IT.gsheet` | https://docs.google.com/spreadsheets/d/1bIz1URDRfVr0J6ZpRMK1Qam-d7I77xZPzSTP7JAKvxQ/edit |
| `04_Tech_SaaS_Buyers/IT_Executives_Agentsstack/US Outreach IT Executives by agentsstack.gsheet` | https://docs.google.com/spreadsheets/d/1Fyu4Pb-eqwPyqbuFZv8S8y3eUZKX2c3tH_PedOvJ380/edit |
| `06_Other_Affiliates_Misc/Copy of HOT lead list.gsheet` | https://docs.google.com/spreadsheets/d/1b4s9sKPVUnZ3wvrw31aVXMyrvg_6B_zvWH0_UbKGqp4/edit |

## Apple Numbers (2) — export required

| File | Notes |
|------|-------|
| `01_Home_Services/Roofing/Roofers - All_Mar 25 22 9_10 pm.numbers` | 3.7MB package, 76 zip entries — likely larger roofing universe than CSV |
| `04_…/SEA +India list + Sweden - PH list.numbers` | PH list; small ABM CSV already exists |

## Excel (2)

| File | Content |
|------|---------|
| `Investors that Backed Studio Portfolio Companies.xlsx` | 1,447 rows: Investor, Interest Level, Website, LinkedIn |
| `Studio vs Traditional Captable…xlsx` | Modeling tool (ReadMe + CapTable + Distribution) — not leads |

## PDF investor directories (name = claimed count)

These are **directory-style PDFs** of investors/banks/FOs. Not product customers.

- `Black Founded Funds.pdf` — pages=16, size=1,795,199b
- `Pre Seed Lead Investors.pdf` — pages=33, size=1,983,538b
- `US Women Angel Investors.pdf` — pages=63, size=6,598,351b
- `1000PrivateEquityFunds.pdf` — pages=16, size=2,409,583b
- `1000VentureCapitalFirms.pdf` — pages=16, size=2,416,232b
- `103UKInvestmentBanks.pdf` — pages=2, size=267,267b
- `11CanadaFamilyOfficeGroups.pdf` — pages=2, size=53,369b
- `201CanadaPrivateEquityFunds.pdf` — pages=4, size=495,033b
- `292FamilyOffices.pdf` — pages=6, size=710,573b
- `31CanadaAngelInvestorGroups.pdf` — pages=2, size=99,116b
- `35UKFamilyOfficeGroups.pdf` — pages=1, size=102,557b
- `435CanadaVentureCapitalGroups.pdf` — pages=8, size=1,044,931b
- `448UKPrivateEquityFunds.pdf` — pages=8, size=1,072,184b
- `578AngelInvestorGroups.pdf` — pages=10, size=1,382,628b
- `667InvestmentBanks.pdf` — pages=12, size=1,591,313b
- `803UKVentureCapitalGroups.pdf` — pages=14, size=1,917,664b
- `86UKAngelInvestorGroups.pdf` — pages=2, size=226,703b

### Other investor PDFs / research

- `Airtable - Techstars Co-Investors (Past 3 Years).pdf` — **582 pages**, huge co-investor dump
- `Black Founded Funds.pdf`, `Pre Seed Lead Investors.pdf`, `US Women Angel Investors.pdf`
- `Collection of Venture Studio Research - 8-5-24.pdf`, `EPICM&ADatabase6-10-20.pdf`
- `VSA - Startup Studio Design - April 2023.pdf` (32 pages)

## Studio Deck Collection (already extracted + zip)

Zip has 48 entries (~192MB uncompressed). Folder mirrors zip. Contents are **studio/VC pitch decks** (PDF+PPTX), not outreach leads.

### PPTX slide counts
- `Gorilla Labs Venture Builder Deck.pptx` — 26 slides
- `Kliener Perkins Pitch Deck.pptx` — 35 slides
- `Laicos Portfolio.pptx` — 13 slides
- `MX Fund i - Latin American Hackers anf Founders Fund Deck.pptx` — 31 slides
- `Notion Capital.pptx` — 18 slides
- `Seed Camp Fund IV Pitch Dekc.pptx` — 33 slides
- `Surge Venture Fund Deck.pptx` — 30 slides

## Archives (3 zips)

| Zip | Contains | Status |
|-----|----------|--------|
| `99_…/Alternative Therapy.zip` | Contacts New Leads.csv | Extracted to P1 folder |
| `99_…/Roofing Contractors.zip` | Contacts New Leads.csv | Extracted to P0 Roofing |
| `05_…/Studio Deck Collection.zip` | 48 deck files | Extracted to Studio Deck Collection/ |

## Exact byte-identical duplicates (safe to ignore one copy)

1. Mechanical Industrial Engineering Sheet1.csv **==** long-named duplicate
2. ANZ.csv **==** ANZ (1).csv
3. SEA list - SEA.csv **==** SEA +India… - SEA.csv
4. SEA C-level Minus Singapore **==** Below C-level Singapore (product)
5. SEA C-level Singapore **==** C-level Singapore (workflow)

## DOCX

- `Welcome to the Investor FAQ template…docx` — Venture Studio Associates FAQ template (Matt Burris); **fundraising DD room**, not leads

## Strategy docs (created this project)

- README.md (root + 00_Strategy)
- LEAD_INVENTORY.md
- SERVICEGHOST_OUTREACH_STRATEGY.md
- master_leads_seed.csv
- FULL_FILE_AUDIT.md / .json
- COMPLETE_FILE_INDEX.csv (this pass)
- This file: EXHAUSTIVE_CATALOG.md

## Exhaustion verdict for ServiceGhost

### Ready to feed AI agents now
1. Roofing Contacts CSV (1,219)
2. HVAC CSV after category clean (~450 true HVAC of 877)
3. master_leads_seed.csv (already merged/deduped start)
4. Alternative Therapy (2,000) as wave 2
5. Industrial Apollo (783 unique) as wave 3
6. Growth Plan week (297) as wave 3 tech

### Blocked until export
- All 14 `.gsheet` + 1 `.gdoc`
- 2 `.numbers` files
- HOT lead list (highest unknown upside)

### Do not use for product cold outreach
- Entire `05_Investor_Fundraising/` (85 files)
- CEBUVA affiliates
- Invalid_Leads
- Datadome Botman India (wrong product)
- Unfiltered 74k SEA + 30k ANZ dumps (reputation risk)

### Every file status

See `COMPLETE_FILE_INDEX.csv` — column `status=AUDITED` for all rows.
