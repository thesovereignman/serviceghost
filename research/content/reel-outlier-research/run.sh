#!/usr/bin/env bash
# Run Service Ghost reel outlier study using the global skill.
# Usage: APIFY_TOKEN=apify_api_... ./run.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SKILL="${REEL_SKILL:-$HOME/.cursor/skills/reel-outlier-research}"
OUT="$ROOT/runs/$(date +%Y%m%d)"

if [[ ! -d "$SKILL/scripts" ]]; then
  echo "Skill not found at $SKILL — unzip reel-outlier-research into ~/.cursor/skills/" >&2
  exit 1
fi

if [[ -z "${APIFY_TOKEN:-}" ]]; then
  echo "Set APIFY_TOKEN (session env only). Example: export APIFY_TOKEN=apify_api_..." >&2
  exit 1
fi

mkdir -p "$OUT"

if [[ -f "$ROOT/creators-final.txt" ]]; then
  mapfile -t HANDLES < <(grep -v '^#' "$ROOT/creators-final.txt" | grep -v '^$' | tr -d '@')
else
  mapfile -t HANDLES < <(python3 -c "import json; print('\n'.join(c['handle'] for c in json.load(open('$ROOT/creators-seed.json'))['candidates']))")
fi

echo "Handles (${#HANDLES[@]}): ${HANDLES[*]}"
echo "Output: $OUT"
echo "Estimated reel scrape cost if full run: ~\$$(python3 -c "print(f'{${#HANDLES[@]}*50*0.0023:.2f}')") "

echo ""
echo "=== Phase 1: profiles-only verification ==="
python3 "$SKILL/scripts/scrape_reels.py" --profiles-only --handles "${HANDLES[@]}" --out "$OUT"

echo ""
echo "Review $OUT/profiles.json — write verified handles (one per line) to:"
echo "  $ROOT/creators-final.txt"
echo "Then re-run: APIFY_TOKEN=... ./run.sh --scrape"
echo ""

if [[ "${1:-}" == "--scrape" ]]; then
  if [[ ! -f "$ROOT/creators-final.txt" ]]; then
    echo "creators-final.txt required for --scrape" >&2
    exit 1
  fi
  mapfile -t HANDLES < <(grep -v '^#' "$ROOT/creators-final.txt" | grep -v '^$' | tr -d '@')
  echo "=== Phase 2: scrape reels ==="
  python3 "$SKILL/scripts/scrape_reels.py" --handles "${HANDLES[@]}" --limit 50 --out "$OUT"
  echo "=== Phase 3: analyze ==="
  python3 "$SKILL/scripts/analyze_outliers.py" --dir "$OUT"
  echo "=== Phase 4: tracker ==="
  python3 "$SKILL/scripts/build_tracker.py" --dir "$OUT" --out "$OUT/sg-reel-outliers.xlsx"
  echo "Done. Open $OUT/sg-reel-outliers.xlsx and ask agent for Phase 5–6 PATTERN-REPORT + SCORECARD scripts."
fi
