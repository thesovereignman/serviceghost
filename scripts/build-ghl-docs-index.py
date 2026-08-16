#!/usr/bin/env python3
"""Build research/ghl-docs/INDEX.md from MANIFEST.json + URL maps."""
from __future__ import annotations

import json
import pathlib
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "research" / "ghl-docs"
MAPS = OUT / "_maps"
MANIFEST = OUT / "MANIFEST.json"


def count_lines(path: pathlib.Path) -> int:
    if not path.exists():
        return 0
    return sum(1 for line in path.read_text().splitlines() if line.strip())


def main() -> None:
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else []
    ok = [m for m in manifest if m.get("ok")]
    fail = [m for m in manifest if not m.get("ok")]
    by_section: dict[str, list] = {}
    for m in ok:
        by_section.setdefault(m.get("section", "other"), []).append(m)

    market_map = count_lines(MAPS / "marketplace-nonversioned.txt")
    help_all = count_lines(MAPS / "help-articles.txt")
    help_prio = count_lines(MAPS / "help-priority-750.txt")

    md_files = list(OUT.rglob("*.md"))
    md_files = [p for p in md_files if p.name not in {"INDEX.md"} and "_maps" not in p.parts]

    critical_needles = (
        "upsert-contact",
        "add-tags",
        "search-contacts",
        "create-contact",
        "custom-field",
        "Authorization",
        "Scopes",
        "opportunities",
        "rate",
    )
    critical_hits = []
    for p in sorted(md_files):
        rel = str(p.relative_to(OUT))
        if any(n.lower() in rel.lower() for n in critical_needles):
            critical_hits.append(rel)

    lines = [
        "# HighLevel docs brain",
        "",
        f"_Generated {time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())}_",
        "",
        "Curated scrapes of HighLevel help + Marketplace API docs for Service Ghost agents.",
        "Operator cheat sheet: [`docs/GHL-API.md`](../../docs/GHL-API.md).",
        "",
        "## Coverage",
        "",
        "| Source | Mapped URLs | Scraped OK | Notes |",
        "|--------|-------------|------------|-------|",
        f"| Marketplace API (`marketplace.gohighlevel.com/docs`) | {market_map} | {len(by_section.get('marketplace', []))} | Prefer non-versioned OpenAPI pages |",
        f"| Help portal priority | {help_prio} (of {help_all} articles) | {len(by_section.get('help', []))} | Full help site exceeds Firecrawl credits; priority set first |",
        f"| **Total** | — | **{len(ok)}** OK / {len(fail)} fail | See `MANIFEST.json` |",
        "",
        f"On-disk markdown pages (excl. INDEX): **{len(md_files)}**",
        "",
        "## Critical pages present",
        "",
    ]
    if critical_hits:
        lines += [f"- `{h}`" for h in critical_hits[:40]]
    else:
        lines.append("_None matched yet — re-run scrape._")

    lines += [
        "",
        "## Layout",
        "",
        "```",
        "research/ghl-docs/",
        "  _maps/           # URL inventories from firecrawl map",
        "  marketplace/     # Marketplace API markdown",
        "  help/            # help.gohighlevel.com solution articles",
        "  MANIFEST.json    # url → path + ok flag",
        "  INDEX.md         # this file",
        "```",
        "",
        "## Refresh",
        "",
        "```bash",
        "npx firecrawl-cli credit-usage",
        "python3 scripts/scrape-ghl-docs.py",
        "python3 scripts/build-ghl-docs-index.py",
        "```",
        "",
        "Raw Firecrawl artifacts stay in `.firecrawl/` (gitignored).",
        "",
        "## Canon fence",
        "",
        "SG **sales** GHL location ≠ client sub-accounts. See `docs/GHL-API.md`.",
        "",
    ]

    (OUT / "INDEX.md").write_text("\n".join(lines))
    print(f"wrote INDEX.md ok={len(ok)} fail={len(fail)} md={len(md_files)}")


if __name__ == "__main__":
    main()
