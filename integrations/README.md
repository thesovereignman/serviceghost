# Service Ghost integration sources

## OpenSEO

- Source: https://github.com/every-app/open-seo
- Local checkout: `integrations/upstream/open-seo/`
- Branch: `main`
- Pinned download commit: `7b9ee0e4fa800e5bae9ca76f49cb273a9c677204`
- License: MIT (retain the upstream copyright and license with reused code)
- Downloaded: 2026-09-17

### Product intent

Use selected OpenSEO workflows inside the authenticated, tenant-aware Service Ghost customer dashboard. Do not ship OpenSEO as a second branded product shell or expose its standalone authentication, billing, or workspace model to Service Ghost customers.

Candidate workflows:

- Keyword research
- Rank tracking
- Competitor insights
- Backlink analysis
- Site audits
- AI visibility

### Integration gates

1. Replace the current internal `Prospecting Hub` dashboard identity and operator navigation with a Service Ghost customer shell before granting customer access.
2. Map every query, report, credential, and scheduled job to the authenticated Service Ghost tenant.
3. Keep DataForSEO credentials server-side and define per-tenant usage limits, cost attribution, and failure states.
4. Port only the required workflows into the existing Next.js app; do not merge OpenSEO's full application, database, auth, or deployment stack.
5. Treat imported SEO data as source evidence, not as current customer results until a real customer property is connected and a dated retrieval succeeds.
6. Complete dependency, secret, license, and tenant-isolation review before production use.

### Refreshing the local checkout

The checkout is intentionally excluded from the Service Ghost repository. Use its own Git history to inspect or refresh upstream, then update the pinned commit above after review.
