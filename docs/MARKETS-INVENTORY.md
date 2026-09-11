# Market / location page inventory

**Date:** 2026-08-25  
**Decision this sprint:** no new city pages. No market directory in primary nav.

## Current production (Next.js app)

| Route | Title | Metro | Unique content | Claims physical presence | In nav | In sitemap | Canonical | Robots |
|---|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | — | — |

There are **no** `/markets/`, `/for/[city]`, or metro programme routes in `app/`.

Tampa and San Francisco previously appeared as **global positioning copy** (homepage, footer, metadata, JSON-LD `areaServed`). That copy is removed. They are not Service Ghost offices.

Remaining Tampa mentions:

- `/tools/roof-estimate` — demo calculator defaults (already `Disallow: /tools/` in `robots.txt`)
- Research / omega / brand docs — not live marketing

## Internal links to markets

None. Primary nav is Job Capture · How It Works · Trades · Pricing · Scorecard · Book Launch Call.

## Next review (owner)

Do not noindex, 301, or delete hypothetical old market URLs without GSC / backlink evidence. If any legacy host still serves city pages, inventory those separately before destructive migration.
