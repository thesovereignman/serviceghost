# Collectors

Fallback chain when a source fails:

1. **DataForSEO** — GBP, ranked keywords, Maps competitors (`DATAFORSEO_LOGIN` + `DATAFORSEO_PASSWORD`)
2. **PageSpeed Insights** — mobile performance + SSL (`PAGESPEED_API_KEY`)
3. **curl/fetch** — homepage HTML, robots.txt, sitemap.xml
4. **Exa / Perplexity** — only when operator runs skill in Cursor; worker skips

Bright Data MCP often 401 — do not depend on it.

## Homepage HTML signals

Parse first ~100KB for:

- `tel:` links and click-to-call patterns
- `<form` count and `mailto:` links
- Title, meta description, canonical, `lang`, JSON-LD blocks
- Keywords: after hours, 24/7, text us, book, schedule, estimate, service area
- H1 count (0 = leak)

## PageSpeed

Reuse `lib/pagespeed/getPagespeedScore`. Store mobile score, desktop, sslValid.

## DataForSEO (optional)

When credentials set:

- Business listing search by domain
- Ranked keywords for domain (limit 50)
- Competitor snapshot when city + category known from GBP

## Quality flags

Set when:

- `httpStatus !== 200`
- Parked domain patterns (domain for sale, sedo, afternic)
- `collectorsPartial` — PSI or HTML missing
- `leaksUnder3` — generator returned &lt;3 leaks
