# Ghost Growth — Okara Research Package

This package contains a strategic competitive analysis and a complete public-site crawl of Okara.ai for use in the Ghost AI Marketing Agency business plan.

## Recommended ingestion order

1. `okara-competitive-analysis-ghost-growth.md` — read this first for the strategic interpretation and Ghost recommendations.
2. `okara-sitemap-scrape/README.md` — review the crawl inventory and page sections.
3. `okara-sitemap-scrape/pages.json` — use this for full-page research, including page text, headings, metadata, links, URLs, and status codes.
4. `okara-sitemap-scrape/urls.txt` and `sitemap.xml` — use these for URL-level reference and verification.

## What the research covers

- Homepage and AI CMO positioning
- Agent pages and channel-specific offers
- Agency and digital-agency positioning
- 27 marketing automation/use-case pages
- GEO, influencer, writer, SEO, social, community, and technical SEO messaging
- 80 skills/methodology pages
- 16 prompt-library pages
- 43 documentation and integration pages
- 247 blog and comparison pages
- Pricing, affiliate, changelog, tools, and legal pages

## Important interpretation note

The raw crawl records Okara’s public claims and page content. Claims such as user counts, savings, pricing comparisons, testimonials, and performance outcomes should be treated as Okara marketing claims unless independently verified. The accompanying Ghost brief separates observed positioning from recommended strategy.

## Crawl details

- Source: https://okara.ai/sitemap.xml
- URLs discovered: 433
- Successful fetches: 433
- Failed fetches: 0
- Crawl date: August 11, 2026

## Repo note (Service Ghost canon)

SG framing + dig-ourselves weights live in:

- `docs/research/okara-competitive-2026-08.md`
- `docs/plans/competitive-research-plan.md`
- `research/okara/README.md`

Full page bodies (`pages.json` / `pages.jsonl`) are omitted from git (~8MB each). Inventory committed: `urls.txt`, `sitemap.xml`, `manifest.json`, scrape README.
