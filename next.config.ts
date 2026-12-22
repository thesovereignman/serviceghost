import type { NextConfig } from 'next'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'
import { scorecardSlugRewrites, scorecardSlugTracingIncludes } from './lib/scorecard-slugs'

const projectRoot = dirname(fileURLToPath(import.meta.url))

const noindexHeaders = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
// A same-origin navigation from a prefilled form or report can otherwise expose
// its full query URL as document.referrer to scripts on the destination page.
const safeReferrerHeaders = [{ key: 'Referrer-Policy', value: 'strict-origin' }]

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: 'security',
  },
  turbopack: {
    root: projectRoot,
  },
  outputFileTracingIncludes: {
    '/api/scorecard/drain': ['./content/scorecard-v3/*-teaser.html'],
    '/api/giveaway/setup': ['./db/migrations/manual_giveaway.sql'],
    '/scorecard/[prospectId]/v3': [
      './content/scorecard-v3/proceed-access.html',
      './content/scorecard-v3/power-access-control.html',
      './content/scorecard-v3/advanced-prop-tech-teaser.html',
      './content/scorecard-v3/advanced-prop-tech-full.html',
      './content/scorecard-v3/clean-as-new-teaser.html',
      './content/scorecard-v3/clean-as-new-full.html',
      './content/scorecard-v3/bayline-mobile-notary-teaser.html',
      './content/scorecard-v3/bayline-mobile-notary-full.html',
      './content/scorecard-v3/i-do-floors-co-teaser.html',
      './content/scorecard-v3/i-do-floors-co-full.html',
      './content/scorecard-v3/marketing-partner-llc-teaser.html',
      './content/scorecard-v3/marketing-partner-llc-full.html',
      './content/scorecard-v3/gridmark-teaser.html',
      './content/scorecard-v3/gridmark-full.html',
      './content/scorecard-v3/pamba-teaser.html',
      './content/scorecard-v3/pamba-full.html',
      './content/scorecard-v3/lunaleila-teaser.html',
      './content/scorecard-v3/lunaleila-full.html',
      './content/scorecard-v3/siresort-full.html',
      './content/scorecard-v3/finreit-full.html',
      './content/scorecard-v3/afirma-teaser.html',
      './content/scorecard-v3/afirma-full.html',
      './content/scorecard-v3/ensolar-full.html',
      './content/scorecard-v3/alyeska-teaser.html',
      './content/scorecard-v3/alyeska-full.html',
      './content/scorecard-v3/hyphmind-full.html',
      './content/scorecard-v3/audet-and-partners-teaser.html',
      './content/scorecard-v3/audet-and-partners-full.html',
      './content/scorecard-v3/mitra-art-cake-full.html',
      './content/scorecard-v3/no-bullshit-marketing-teaser.html',
      './content/scorecard-v3/no-bullshit-marketing-full.html',
    ],
    // Keep in sync with SCORECARD_SLUGS in lib/scorecard-slugs.ts
    '/[slug]': scorecardSlugTracingIncludes(),
  },
  async rewrites() {
    // beforeFiles so these named URLs never hit /[slug], which only serves static v3 HTML.
    return { beforeFiles: scorecardSlugRewrites() }
  },
  async headers() {
    return [
      { source: '/:path*', headers: safeReferrerHeaders },
      { source: '/team', headers: noindexHeaders },
      { source: '/team/:path*', headers: noindexHeaders },
      { source: '/dashboard', headers: noindexHeaders },
      { source: '/dashboard/:path*', headers: noindexHeaders },
      { source: '/login', headers: noindexHeaders },
      { source: '/ops', headers: noindexHeaders },
      { source: '/ops/:path*', headers: noindexHeaders },
      { source: '/book/confirmed', headers: noindexHeaders },
      { source: '/assessment/start', headers: noindexHeaders },
      // A confirm link is a private bearer credential. Keep it off pixels,
      // tag-manager frames and referrers even when tracking consent was granted.
      { source: '/email/:path*', headers: [
        ...noindexHeaders,
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; frame-src 'none'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'" },
      ] },
      { source: '/giveaway/:path*', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }, ...noindexHeaders] },
      { source: '/api/giveaway/:path*', headers: noindexHeaders },
      { source: '/:slug(.*-score)', headers: noindexHeaders },
      { source: '/:slug(.*-full-report)', headers: noindexHeaders },
    ]
  },
}

export default nextConfig
