# pSEO keyword map — expanded ICP (2026-08)

Research artifact for Service Ghost programmatic SEO. **Do not ship every combination.** Phase 1 ships hubs + trade pages + metro pages only (allowlisted). City×trade matrices wait until GSC shows the hubs earn impressions.

Canon data: `lib/seo/pseo/trades.ts`, `lib/seo/pseo/markets.ts`.

## Thesis

Expanded ICP = home-service operators with **after-hours / missed-call / weak mobile capture** pain — same Job Capture offer, new vertical + metro entry points.

Cold CTA language: **Job Leak Scorecard** (never “audit”).

## Intent clusters (sitewide)

| Cluster | Example queries | Primary URL |
|--------|-----------------|-------------|
| Problem | missed calls after hours home service | `/job-capture`, `/for/[trade]` |
| Category | job capture system for [trade] | `/for/[trade]` |
| Offer | Job Leak Scorecard | `/assessment` |
| Geo | missed service calls [metro] | `/markets/[metro]` |
| Compare | GHL missed call follow up | `/how-it-works` |
| AEO | what is a job capture system | `/job-capture` |

## Trade targets (`/for/[slug]`) — 23 pages

### Core

`roofing` · `hvac` · `plumbing` · `electrical`

### Tier A (after-hours / emergency economics)

`restoration` · `garage-doors` · `pest-control` · `windows-doors` · `siding` · `insulation` · `solar` · `generators` · `tree-service` · `pool-spa` · `foundation-waterproofing` · `locksmith` · `appliance-repair`

### Tier B (adjacent capture / follow-up)

`remodeling` · `painting` · `flooring` · `landscaping` · `concrete-paving` · `fencing`

Full keyword arrays + FAQs live in `lib/seo/pseo/trades.ts`.

## Metro targets (`/markets/[slug]`) — 19 pages

Grounded in Census Vintage 2025 growth corridors (TX, NC, TN, AL, OK, ID) + Tampa / SF beachheads.

| Slug | Region |
|------|--------|
| `tampa-fl` | Tampa Bay, FL |
| `san-francisco-ca` | Bay Area, CA |
| `dallas-fort-worth-tx` | North Texas (Celina, Princeton, Forney…) |
| `houston-tx` | Houston (Fulshear, Rosenberg…) |
| `austin-tx` | Austin (Liberty Hill, Georgetown…) |
| `san-antonio-tx` | San Antonio / New Braunfels |
| `charlotte-nc` | Charlotte metro |
| `raleigh-durham-nc` | Triangle (Apex, Holly Springs…) |
| `nashville-tn` | Nashville |
| `knoxville-tn` | Knoxville |
| `chattanooga-tn` | Chattanooga |
| `huntsville-al` | Huntsville / Madison |
| `gulf-shores-foley-al` | Foley–Gulf Shores |
| `birmingham-al` | Birmingham |
| `oklahoma-city-ok` | OKC |
| `tulsa-ok` | Tulsa |
| `boise-id` | Boise / Meridian / Kuna |
| `coeur-d-alene-id` | Coeur d’Alene |
| `idaho-falls-id` | Idaho Falls |

## What we are **not** shipping yet

- `/for/[trade]/[city]` matrix (thin pSEO risk — prior GSC “Discovered / not indexed”)
- Fake local case studies or AggregateRating
- Blog category sprawl

## Measurement

After deploy: submit updated sitemap in GSC → track impressions on `/for/*` and `/markets/*` separately from marketing core. Promote city×trade only for pairs that earn query demand.
