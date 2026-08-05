# Service Ghost — Reel Outlier Research

**Skill (global):** `~/.cursor/skills/reel-outlier-research/`  
**Offer CTA:** comment **SCORECARD** → DM → `https://serviceghost.ai/scorecard`  
**Status:** Phase 0 locked · Phase 1 seed list ready · **blocked on `APIFY_TOKEN` for scrape**

## Phase 0 — Intake (locked)

| Field | Value |
|-------|--------|
| **Niche (customer words)** | Roofing / HVAC / plumbing / electrical owners who lose jobs between interest and booking (missed calls, dead sites, slow follow-up) |
| **Offer** | Free **Job Leak Scorecard** → Launch Call → **Job Capture Launch ($4,997)** (site ≤72h + Ghost path) |
| **Primary CTA mechanic** | Comment-word **SCORECARD** (or SCORE / LEAK) → instant DM with Scorecard link |
| **Geo** | Tampa & San Francisco ops; content can be national trades |
| **Fence** | Do not model Ghost Growth / reels-as-product; this study informs **SG acquisition content** only |

### Known seeds (expand before scrape)

See `creators-seed.json`. Founder should add any handles already followed.

## How to run (when Apify token is available)

```bash
# One-time
pip install openpyxl --break-system-packages

export APIFY_TOKEN='apify_api_...'   # session only — never commit

SKILL=~/.cursor/skills/reel-outlier-research
OUT=/agent/repos/service-ghost/research/content/reel-outlier-research/runs/$(date +%Y%m%d)

# Phase 1 — verify handles (~cheap)
python3 "$SKILL/scripts/scrape_reels.py" --profiles-only \
  --handles $(jq -r '.candidates[].handle' creators-seed.json | tr '\n' ' ') \
  --out "$OUT"

# Drop private / empty / <~20k inactive; edit creators-final.txt then:

# Phase 2 — scrape (~$1–2 for ~10 creators × 50 reels)
python3 "$SKILL/scripts/scrape_reels.py" \
  --handles $(cat creators-final.txt) --limit 50 --out "$OUT"

# Phase 3–4
python3 "$SKILL/scripts/analyze_outliers.py" --dir "$OUT"
python3 "$SKILL/scripts/build_tracker.py" --dir "$OUT" --out "$OUT/sg-reel-outliers.xlsx"

# Phase 5–6 — agent synthesizes pattern report + SCORECARD reel concepts
# Write to: runs/YYYYMMDD/PATTERN-REPORT.md + scripts batch via scripting-framework.md
```

Or: `./run.sh` (prompts for token; reads `creators-final.txt` if present else seed list).

## Deliverables (after scrape)

1. `runs/<date>/sg-reel-outliers.xlsx` — tracker (Outliers / All Reels / Creator Summary)
2. `runs/<date>/PATTERN-REPORT.md` — hooks, formats, CTAs, what to film next
3. `runs/<date>/SCORECARD-SCRIPTS.md` — 10–15 filming scripts → comment SCORECARD
4. Update `omega/02_Brand/Service Ghost Branding/exports/social-launch-content.md` with winning templates

## Cost note

Announce Apify spend before scrape. ~10 creators × 50 reels ≈ 500 results ≈ **$1–2**.
