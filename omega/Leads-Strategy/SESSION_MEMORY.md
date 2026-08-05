# Session Memory — ServiceGhost Lead Ops

**Last updated:** 2026-07-13  
**Workspace:** `/Volumes/Omega SSD/Leads`  
**Purpose:** Durable handoff so a new session can resume without re-deriving context.

---

## 1. Company / offer (current truth)

- **Product:** ServiceGhost — AI marketing / booking / missed-call agent for local service SMBs.
- **Wedge:** Low-cost **GoHighLevel (GHL) website snapshot** (48–72h), easily duplicatable.
- **Core:** AI agent on **our AI technical stack**.
- **Bundle:** Site week 1 → agent week 2 (best when site is weak).
- **Fulfillment:** Backend **agency operator partner** executes GHL + agent install. Sales books a Launch Call; does not custom-build.
- **Revenue goal:** **$50k/month**.
- **Do not mix campaigns:** Capital (fundraising) and MSP/Deliveryman are **separate** — different scripts, never SG dual-offer dialer.

**Canonical GTM doc:** `GTM_50K_SERVICEGHOST.md`  
**Call playbook:** `enrichment/DUAL_OFFER_PLAYBOOK.md` (GHL language)

---

## 2. Architecture (Path B + A)

| Track / campaign | Path | Dialer for SG revenue? |
|------------------|------|:----------------------:|
| **ServiceGhost cold** | `parallel_tracks/campaigns/01_serviceghost/` | **YES** |
| Capital / investors | `parallel_tracks/campaigns/02_capital/` | NO |
| MSP / Deliveryman | `parallel_tracks/campaigns/03_msp/` | NO |
| Warm cofounder | `parallel_tracks/02_warm_cofounder/` | NO |
| Personal network | `parallel_tracks/03_personal_network/` | NO (Google/iMessage) |
| Source CRM | `sales_exports/MASTER_all_niches.csv` (~6949) | Source only |

**Deprecated for revenue dialing:** `parallel_tracks/appointment_setter/SETTER_*` (mixed capital/MSP/personal/cold).

**Claude source tree:** `~/Documents/claude/projects/Service Ghost/` (Leads Clean/Raw, numbers-imports).

---

## 3. What this session achieved

### Contacts integrity + Google verify
- Rebuilt personal Google exports after integrity audit (v1 **missed 38 emails**, many phones).
- Multi-track **email verify** union: **~29,544 unique emails**.
- Free **MX pass** on **10,940 domains** (~42s): **~27,915 emails MX OK**, **~1,551 FAIL**.
- Scripts (rerunnable):
  - `parallel_tracks/build_google_email_verify.py`
  - `parallel_tracks/google_email_verify/run_mx_and_setter_ready.py`
  - `parallel_tracks/build_campaign_queues.py`

### Campaign separation for $50k SG
- ServiceGhost dial packs split by offer: website_first (GHL) / bundle / ai_agent_first.
- Money trades (roof/HVAC/plumb/elec/home) prioritized over wellness.
- Capital + MSP exported as separate campaign CSVs.

### Personal / iMessage
- Google import + **phone-only iMessage match** CSVs for unnamed threads.

---

## 4. Critical file map (open these first)

### Appointment setter — ServiceGhost ONLY
```
parallel_tracks/campaigns/01_serviceghost/
  SG_TODAY_TOP_300.csv              ← start today (website_first heavy)
  SG_TODAY_TOP_1000.csv
  SG_DIAL_MONEY_WEBSITE_FIRST.csv   ← ~987 bad/no-site money trades (fast GHL close)
  SG_DIAL_MONEY_TRADES_ONLY.csv     ← ~2228 roof/hvac/plumb/elec/home
  SG_DIAL_CORE_NAMED.csv            ← ~2030 with person names
  SG_DIAL_CORE_ICP.csv              ← ~4116 core ICP phones
  SG_OFFER_website_first_GHL.csv
  SG_OFFER_bundle.csv
  SG_OFFER_ai_agent_first.csv
```

### Capital (separate)
```
parallel_tracks/campaigns/02_capital/CAPITAL_DIAL.csv   (~1799 phones)
```

### MSP (separate)
```
parallel_tracks/campaigns/03_msp/MSP_DIAL.csv
parallel_tracks/campaigns/03_msp/MSP_EMAIL_MX_OK.csv
```

### Personal → Google Contacts / iMessage
```
parallel_tracks/03_personal_network/
  GOOGLE_CONTACTS_IMPORT_personal_FULL_v2.csv     ← 3880 best full import
  GOOGLE_CONTACTS_IMPORT_personal_READY_v2.csv    ← 1806 email-bearing
  IMESSAGE_PHONE_MATCH_google_import.csv          ← upload for iMessage name resolve
  IMESSAGE_PHONE_MATCH_minimal.csv                ← phone + name lookup (~2931)
  IMESSAGE_PHONE_MATCH.csv                        ← full match sheet
  GOOGLE_CONTACTS_IMPORT_README.md
```

Google sheet template (user):  
https://docs.google.com/spreadsheets/d/1UdJNn9T8z9AEO-ZsUxiRi_88hd5Md-uGZXXQd3mtwcU/edit

### Email verify + MX
```
parallel_tracks/google_email_verify/
  README_EMAIL_VERIFY.md
  GOOGLE_CONTACTS_EMAIL_VERIFY_MX_OK.csv     ← import for verify (~28k)
  GOOGLE_CONTACTS_EMAIL_VERIFY_MX_FAIL.csv   ← do not email
  EMAILS_MX_OK.txt / EMAILS_MX_FAIL.txt
  MX_DOMAIN_RESULTS.csv
  INTEGRITY_AND_VERIFY_REPORT.json
  staged: GOOGLE_CONTACTS_EMAIL_VERIFY_01_personal … 06_network_scrape
```

### Master / dual offer / enrichment
```
sales_exports/MASTER_all_niches.csv
sales_exports/CALL_QUEUE_dial_ready.csv
sales_exports/WEBSITE_UPGRADE_hotlist.csv
sales_exports/MERGED_from_claude_path_a.csv
enrichment/APIFY_WORKFLOW.md
enrichment/DUAL_OFFER_PLAYBOOK.md
```

---

## 5. Key metrics (as of last build)

| Metric | Value |
|--------|------:|
| MASTER rows | ~6,949 |
| SG core ICP unique phones | ~4,116 |
| SG money trades phones | ~2,228 |
| SG money website_first | ~987 |
| SG core named | ~2,030 |
| Capital with phone | ~1,799 |
| MSP with phone | ~1,731 |
| Personal FULL v2 | ~3,880 |
| Unique emails verify union | ~29,544 |
| Emails MX OK | ~27,915 |
| Emails MX FAIL | ~1,551 |
| Personal emails missed in READY v1, recovered in v2 | 38 |
| Personal still-missed emails after v2 | 0 |

**SG niche mix (phones):** wellness ~1751, hvac ~976, roofing ~663, industrial ~535 (P1), home_services ~380, plumbing ~112, electrical ~97.

**Note:** Many HVAC/plumbing/electrical rows are **company + phone only** (no person name). Still dialable — ask for owner. Roofing has more named records.

---

## 6. Learnings / rules of thumb

1. **Phone > MX > full mailbox verify** for appointment setters. Don’t block dialing on SMTP.
2. **MX fail ≠ bad phone** — still call; suppress that email (Tier B logic).
3. **Google Contacts import** is a free syntax/engage filter, not true mailbox verification.
4. **Dedup by normalized email, then phone** — name-key dedupe drops people when spellings differ (77 name-variant emails found).
5. **Memory-heavy mega-merge scripts OOM/SIGKILL** — stream by source; one dict per email/phone.
6. **Never put capital/MSP/personal into SG dual-offer scripts.**
7. **GHL snapshot model** — sales never promises custom sites; operator clones snapshot.
8. **Client value timeline:** live site in days → agent → week-2/4 attribution; low-regret entry on site SKU.
9. **Path A** (Claude local ICP + multi-city roofing) already merged into Omega cold MASTER; don’t re-merge blindly.
10. **Apify:** Starter plan used earlier; Wave1/maps/no-website already produced sales_exports NEW_* files. Re-check credits before new waves.
11. **dnspython** available for MX (installed via pip3 during session).
12. Mixed `appointment_setter/SETTER_*` was useful intermediate; **campaigns/01_serviceghost** is the real revenue path.

---

## 7. Offer routing (audit grade → SKU)

| Grade / state | Offer code | Pitch |
|---------------|------------|-------|
| F / D / no website | `website_first` | GHL site → then AI agent |
| C | `bundle` | Site + agent package |
| A / B | `ai_agent_first` | Agent only (site OK) |

---

## 8. Rebuild commands

```bash
cd "/Volumes/Omega SSD/Leads/00_Strategy"

# Personal integrity + multi-track Google verify export
python3 parallel_tracks/build_google_email_verify.py

# MX pass + (legacy mixed) setter packs
python3 parallel_tracks/google_email_verify/run_mx_and_setter_ready.py

# Campaign-separated SG / capital / MSP dial queues (USE THIS for revenue)
python3 parallel_tracks/build_campaign_queues.py
```

---

## 9. Not done yet (next session candidates)

1. User imports personal FULL v2 + iMessage Google CSV on device (verify names resolve).
2. Setter works **only** `SG_TODAY_TOP_300` / money website_first; log outcomes.
3. **Operator intake checklist** (GHL snapshot fields + agent recipes) for sales→fulfill handoff.
4. Optional: re-filter SG top packs to drop junk companies (e.g. mis-tagged “Sprint Data Center” in roofing).
5. Optional: paid email verify only VIP subset; MX already done free.
6. Optional: more Apify waves if credits allow.
7. Live $50k execution: closes + operator capacity, not more list building.

---

## 10. Session scorecard (honest)

| Aim | Status |
|-----|--------|
| Contact integrity + Google personal export | Done |
| Free email verify path (import + MX) | Done |
| Capital/MSP separated | Done |
| SG dual offer + GHL + operator GTM framing | Done (docs + queues) |
| iMessage phone match CSV | Done |
| Revenue at $50k/mo | Armed, not executed |
| Google import on user’s account | User action pending |

---

## 11. Resume prompt (paste into next session)

```
Resume ServiceGhost lead ops from /Volumes/Omega SSD/Leads/00_Strategy/SESSION_MEMORY.md

Priorities:
1) Appointment setter uses only campaigns/01_serviceghost/ (not mixed SETTER_*)
2) Offer = GHL website wedge + AI marketing agent; operator partner fulfills
3) Capital and MSP stay separate campaigns
4) Personal Google/iMessage files are under parallel_tracks/03_personal_network/
```
