# ServiceGhost Lead Ops — Start Here

This folder is the control plane for outreach. Data lives in numbered category folders one level up.

## Resume here (session memory)

→ **[`SESSION_MEMORY.md`](SESSION_MEMORY.md)** — latest learnings, file map, metrics, rebuild commands, next steps  
→ **[`GTM_50K_SERVICEGHOST.md`](GTM_50K_SERVICEGHOST.md)** — $50k/mo offer (GHL site + AI agent + operator partner)  
→ **[`parallel_tracks/campaigns/README_CAMPAIGNS.md`](parallel_tracks/campaigns/README_CAMPAIGNS.md)** — dialer packs (SG vs capital vs MSP)

**Setter starts:** `parallel_tracks/campaigns/01_serviceghost/SG_TODAY_TOP_300.csv`  
**Personal Google/iMessage:** `parallel_tracks/03_personal_network/GOOGLE_CONTACTS_IMPORT_personal_FULL_v2.csv` + `IMESSAGE_PHONE_MATCH_*`

## Read order

1. **`SESSION_MEMORY.md`** — current state (read first after any break)  
2. **`LEAD_INVENTORY.md`** — what every file is, volumes, priority  
3. **`SERVICEGHOST_OUTREACH_STRATEGY.md`** — ICP stack, agent architecture, 30-day plan  
4. **`master_leads_seed.csv`** — first normalized queue (HVAC + Roofing only)

## Priority map (product sales)

| Priority | Path | Action |
|----------|------|--------|
| **P0** | `../01_Home_Services/` | Start AI agents here |
| **P1** | `../02_Healthcare_Wellness/` | Second vertical |
| **P2** | `../03_Industrial_B2B/` + selective `../04_Tech_SaaS_Buyers/` | Longer cycle |
| **Park** | `../05_Investor_Fundraising/` | Fundraising / network only |
| **Clarify** | `../06_Other_Affiliates_Misc/` | Affiliates + HOT list stub |

## Before first send

1. Export all `.gsheet` Drive stubs (especially HOT lead list).  
2. Export Roofers `.numbers` → CSV.  
3. Use only **A/B** rows from `master_leads_seed.csv`.  
4. Keep investor lists off product send domains.


## Master Lead Book (sales / cold call)

- **`ServiceGhost_Master_Lead_Book.xlsx`** — multi-sheet workbook (niches + call queue + scripts)
- **`sales_exports/`** — CSV copies for dialer/CRM import
  - `CALL_QUEUE_dial_ready.csv` — start here for callers
  - `MASTER_all_niches.csv` — full consolidated set
  - `{niche}_sales_ready.csv` — one file per niche


## Apify enrichment (live)

- **Workflow:** `enrichment/APIFY_WORKFLOW.md`
- **Token:** `enrichment/.env` (local only — rotate if exposed)
- **Account:** serviceghost (FREE)
- **Pilot run** `HFDnXPWKzJuCnrjQR`: 15 domains → **13 phones** / 8 emails · **$0.20** · +16 dial-ready
- Commands:
  ```bash
  cd 00_Strategy/enrichment
  python3 prepare_queue.py --wave pilot
  python3 run_enrichment.py --batch batches/pilot_wave1.json
  python3 merge_results.py --latest
  # scale:
  python3 run_enrichment.py --batch batches/wave1_local_smb_phone_fill.json
  python3 merge_results.py --latest
  ```


## Dual offer (ServiceGhost + Website upgrade)

- **Workbook:** `ServiceGhost_Dual_Offer_Lead_Book.xlsx`
- **Playbook:** `enrichment/DUAL_OFFER_PLAYBOOK.md`
- **Hot website calls:** `sales_exports/QUEUE_website_upgrade_calls.csv` (grade D/F + phone)
- **All audits:** `sales_exports/WEBSITE_AUDIT_opportunities.csv`
- **Hotlist:** `sales_exports/WEBSITE_UPGRADE_hotlist.csv`

Apify FREE credits exhausted mid Wave 1 (~$5). Resume paid plan or next month for remaining chunks.


## Apify actor review (ServiceGhost)

- Full matrix: `enrichment/APIFY_ACTORS_FOR_SERVICEGHOST.md`
- Account plan: STARTER (~$29 credits)


## Path B + A (Claude projects integration)

**Done:** Merge high-fit Claude local ICP into Omega cold track; keep other lists in parallel tracks.

| Track | Location |
|-------|----------|
| Cold SG / dual offer | `sales_exports/` + `ServiceGhost_Dual_Offer_Lead_Book.xlsx` |
| Warm cofounder | `parallel_tracks/02_warm_cofounder/` |
| Personal network | `parallel_tracks/03_personal_network/` |
| MSP / Deliveryman | `parallel_tracks/04_msp_deliveryman/` |
| Capital / investors | `parallel_tracks/05_capital_investors/` |

- Report: `PATH_BA_MERGE_REPORT.json`
- Path A added-only: `sales_exports/MERGED_from_claude_path_a.csv`
- Guide: `parallel_tracks/README.md`
