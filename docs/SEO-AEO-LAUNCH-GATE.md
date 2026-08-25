# SEO / AEO Launch Gate

**Always assess this checklist before launching any new public website or marketing surface.**

Learned from serviceghost.ai GSC (2026-08): 45 not indexed / 23 indexed / 4 impressions — mostly crawl hygiene and missing technical SEO, not “need a blog farm.”

## Block launch until green

### Crawl map
- [ ] `robots.txt` returns 200 and points at sitemap
- [ ] `sitemap.xml` lists **only** indexable money/trust URLs (allowlist)
- [ ] Soft `redirect()` stubs are **not** shipped — use permanent **301** at the edge (`vercel.json`) for aliases
- [ ] Internal tools (`/login`, `/dashboard`, `/ops`, `/checkout`, experiments) are `noindex` + Disallow
- [ ] Apex host is canonical (`www` / alternate TLDs → apex 301)
- [ ] pSEO stays allowlisted (`/for`, `/markets`, `/for/[trade]`, `/markets/[metro]` from `lib/seo/pseo`) — **no** thin city×trade matrix until GSC shows hub demand (see `docs/PSEO-KEYWORD-MAP.md`)

### Metadata
- [ ] Unique title (≤60) + description (150–160) per indexable page
- [ ] `rel=canonical` on every indexable page
- [ ] Per-page Open Graph + Twitter (not only root defaults)
- [ ] Public brand name only (no internal tool names in titles)

### Structured data (AEO)
- [ ] `Organization` + `WebSite` JSON-LD sitewide
- [ ] `Service` / `Offer` with **honest** prices (no fake `AggregateRating`)
- [ ] `FAQPage` where FAQs appear on-page (plain text answers)
- [ ] `BreadcrumbList` on nested pages
- [ ] `Person` / EEAT on About when founder-led

### On-page AEO shape
- [ ] First 40–60 words answer the page question directly
- [ ] H2s match real questions users ask
- [ ] Lists/tables for offers and steps
- [ ] No invented proof, logos, or case studies

### Performance (CWV)
- [ ] Font budget ≤2–3 families; avoid 6+ woff2 preloads on marketing
- [ ] Analytics deferred (idle / interaction) — off LCP path
- [ ] Heavy hero islands code-split; LCP is brand + headline
- [ ] Lab PSI: aim LCP &lt; 2.5s, INP &lt; 200ms, CLS &lt; 0.1 (CrUX may be empty at low traffic)

### Post-launch ops
- [ ] Submit sitemap in Google Search Console
- [ ] Validate “Page with redirect” / “Crawled – currently not indexed”
- [ ] Request indexing **only** for allowlisted URLs
- [ ] Re-check weekly until impressions leave single digits

## Skill reference

Follow `seo-aeo-best-practices` (metadata, structured data, EEAT, AEO crawler policy).
