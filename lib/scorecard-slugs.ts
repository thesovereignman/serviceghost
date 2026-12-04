import { STATIC_V3_PAGES } from './scorecard/static-v3-pages'

/** Preferred public origin for scorecard canonical / og:url tags. */
export const SCORECARD_PUBLIC_ORIGIN = 'https://serviceghost.ai'

/**
 * Human-readable scorecard URLs use one of these suffixes so they cannot
 * shadow existing top-level pages such as /book or /aptspeed-scorecard.
 *
 * - `-score` — the URL Jason sends (teaser, or an open full report)
 * - `-full-report` — the paid full report
 */
export const SCORECARD_SLUG_SUFFIXES = ['-score', '-full-report'] as const

export type ScorecardSlugSuffix = (typeof SCORECARD_SLUG_SUFFIXES)[number]

export type ScorecardSlugKind = 'teaser' | 'full'

export type ScorecardSlugEntry = {
  /** Public path without a leading slash, e.g. `alyeska-builders-score`. */
  slug: string
  prospectId: string
  businessName: string
  kind: ScorecardSlugKind
  /**
   * If set, next.config beforeFiles rewrites this slug to the existing app
   * path (200, not a redirect). Used for pre-v3 bundled pages that are not
   * static v3 HTML. The /[slug] route does not serve these entries.
   */
  rewritePath?: string
}

/**
 * Human-readable slugs for the scorecards that have been opted in.
 * Add a row here when publishing a new scorecard (and keep the UUID
 * mapping in STATIC_V3_PAGES). Old /scorecard/<uuid>/v3 URLs stay live.
 */
export const SCORECARD_SLUGS: readonly ScorecardSlugEntry[] = [
  {
    slug: 'alyeska-builders-score',
    prospectId: '3db4533e-51fa-4690-ace7-5372e52aee07',
    businessName: 'Alyeska Builders',
    kind: 'teaser',
  },
  {
    slug: 'alyeska-builders-full-report',
    prospectId: '4f764938-13e9-4477-b11d-03257355cfb6',
    businessName: 'Alyeska Builders',
    kind: 'full',
  },
  {
    slug: 'hyph-mind-score',
    prospectId: 'aeb1056f-f6f7-4fd4-8dc2-a92454ced8d2',
    businessName: 'HYPH MIND',
    kind: 'full',
  },
  {
    slug: 'proceed-access-score',
    prospectId: '6d7c0a3a-4202-4d6a-a193-a5cf84c51027',
    businessName: 'Proceed Access',
    kind: 'full',
  },
  {
    slug: 'power-access-control-score',
    prospectId: 'df94e858-fc38-430e-889b-13277e222de6',
    businessName: 'Power Access Control',
    kind: 'full',
  },
  {
    slug: 'advanced-prop-tech-score',
    prospectId: '51d29370-2667-4876-b062-d6fce081b48f',
    businessName: 'Advanced Prop Tech',
    kind: 'teaser',
  },
  {
    slug: 'advanced-prop-tech-full-report',
    prospectId: '3a6bc142-42f8-410e-836e-1f6306191df7',
    businessName: 'Advanced Prop Tech',
    kind: 'full',
  },
  {
    slug: 'clean-as-new-score',
    prospectId: '4116f401-2738-4d10-85c0-6bd50363568e',
    businessName: 'Clean As New',
    kind: 'teaser',
  },
  {
    slug: 'clean-as-new-full-report',
    prospectId: '48b57233-e408-47cb-bb45-4c3595d9fee5',
    businessName: 'Clean As New',
    kind: 'full',
  },
  {
    slug: 'bayline-mobile-notary-score',
    prospectId: 'e334a160-ca64-46e5-a369-7d1c90f9c533',
    businessName: 'Bayline Mobile Notary',
    kind: 'teaser',
  },
  {
    slug: 'bayline-mobile-notary-full-report',
    prospectId: 'b06f2649-755d-4e07-b76c-56dc09d0e69a',
    businessName: 'Bayline Mobile Notary',
    kind: 'full',
  },
  {
    slug: 'i-do-floors-score',
    prospectId: '0c06b610-a619-412c-92de-b82d311fc655',
    businessName: 'I Do Floors & Co',
    kind: 'teaser',
  },
  {
    slug: 'i-do-floors-full-report',
    prospectId: '41b7c335-ba17-4d56-87e8-eaea6bd11e2b',
    businessName: 'I Do Floors & Co',
    kind: 'full',
  },
  {
    slug: 'marketing-partner-score',
    prospectId: 'd36c402c-056a-4fdf-b412-9ae4e609fb34',
    businessName: 'Marketing Partner LLC',
    kind: 'teaser',
  },
  {
    slug: 'marketing-partner-full-report',
    prospectId: 'eba7f07a-2742-4b9b-bcf5-0f25eaf24418',
    businessName: 'Marketing Partner LLC',
    kind: 'full',
  },
  {
    slug: 'gridmark-score',
    prospectId: 'bd2a2c30-4fa2-41d3-a479-6fdbdd25cd9a',
    businessName: 'Gridmark',
    kind: 'teaser',
  },
  {
    slug: 'gridmark-full-report',
    prospectId: 'a776fc01-b2a6-4d57-8abb-870dfeec9825',
    businessName: 'Gridmark',
    kind: 'full',
  },
  {
    slug: 'pamba-score',
    prospectId: 'daf11a04-c03c-4ec7-87da-435cfac322da',
    businessName: 'Pamba',
    kind: 'teaser',
  },
  {
    slug: 'pamba-full-report',
    prospectId: '3f8e62cf-3e06-4be3-b5e6-01fcdbab5e9f',
    businessName: 'Pamba',
    kind: 'full',
  },
  {
    slug: 'lunaleila-score',
    prospectId: '11f68e59-dfd6-4385-a7a6-3a25617fc7e4',
    businessName: 'LunaLeila',
    kind: 'teaser',
  },
  {
    slug: 'lunaleila-full-report',
    prospectId: '5669657b-6b4f-40d5-846a-aaf109e89f7b',
    businessName: 'LunaLeila',
    kind: 'full',
  },
  {
    slug: 'sebring-golf-resort-score',
    prospectId: '5df12ac9-687c-414d-a61e-f7f5c27398c2',
    businessName: 'Sebring International Golf Resort',
    kind: 'full',
  },
  {
    slug: 'finreit-score',
    prospectId: '294d918a-a374-4d05-859f-a51cb7b7e864',
    businessName: 'FINREIT',
    kind: 'full',
  },
  {
    slug: 'afirma-builders-score',
    prospectId: '12bfea1c-86a5-4297-8490-121f13545816',
    businessName: 'Afirma Builders & Developers',
    kind: 'teaser',
  },
  {
    slug: 'afirma-builders-full-report',
    prospectId: '160de311-36cd-4d93-9858-c1afdd0329c0',
    businessName: 'Afirma Builders & Developers',
    kind: 'full',
  },
  {
    slug: 'ensolar-usa-score',
    prospectId: '327de5e0-82af-4910-9cc2-c830304d709a',
    businessName: 'Ensolar USA',
    kind: 'full',
  },
  {
    slug: 'american-pipelining-solutions-score',
    prospectId: '50ff724e-7be5-4f4a-91ce-9a272bc75b10',
    businessName: 'American Pipelining Solutions',
    kind: 'full',
    rewritePath: '/scorecard/50ff724e-7be5-4f4a-91ce-9a272bc75b10',
  },
  {
    slug: 'mission-plumbing-score',
    prospectId: '2c54f035-5eb5-4a9d-9a4b-1945175e1bfc',
    businessName: 'Mission Plumbing LLC',
    kind: 'full',
    rewritePath: '/scorecard/2c54f035-5eb5-4a9d-9a4b-1945175e1bfc',
  },
  {
    slug: 'your-own-bpo-score',
    prospectId: '3dd7530b-e3b2-413f-9fd5-9505a1a8baf0',
    businessName: 'Your Own BPO',
    kind: 'full',
    rewritePath: '/scorecard/3dd7530b-e3b2-413f-9fd5-9505a1a8baf0',
  },
  {
    slug: 'audet-and-partners-score',
    prospectId: '5ef190cf-f2b6-4c18-b826-62b517984dab',
    businessName: 'Audet & Partners',
    kind: 'teaser',
  },
  {
    slug: 'audet-and-partners-full-report',
    prospectId: '6d50d388-daca-4728-9c19-a670a69e88c7',
    businessName: 'Audet & Partners',
    kind: 'full',
  },
  {
    slug: 'mitra-art-cake-score',
    prospectId: 'afbb5d0d-1157-4384-aefa-f3c4d85cd571',
    businessName: 'Mitra Art Cake',
    kind: 'full',
  },
  {
    slug: 'no-bullshit-marketing-score',
    prospectId: '405d056e-eb55-415a-86e1-1617143336ce',
    businessName: 'No Bullshit Marketing',
    kind: 'teaser',
  },
  {
    slug: 'no-bullshit-marketing-full-report',
    prospectId: 'ba064331-e1e9-422d-9977-13ae03d6fa0f',
    businessName: 'No Bullshit Marketing',
    kind: 'full',
  },
]

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*-(?:score|full-report)$/

export const SCORECARD_SLUG_BY_SLUG: Readonly<Record<string, ScorecardSlugEntry>> =
  Object.fromEntries(SCORECARD_SLUGS.map((entry) => [entry.slug, entry]))

export const SCORECARD_SLUG_BY_PROSPECT_ID: Readonly<Record<string, ScorecardSlugEntry>> =
  Object.fromEntries(SCORECARD_SLUGS.map((entry) => [entry.prospectId, entry]))

export function hasScorecardSlugSuffix(slug: string): boolean {
  return SCORECARD_SLUG_SUFFIXES.some((suffix) => slug.endsWith(suffix))
}

export function isScorecardSlugFormat(slug: string): boolean {
  return SLUG_PATTERN.test(slug)
}

/** Look up a published slug. Unknown paths and reserved suffixes that are not in the map return undefined. */
export function getScorecardSlug(slug: string): ScorecardSlugEntry | undefined {
  if (!isScorecardSlugFormat(slug)) return undefined
  return SCORECARD_SLUG_BY_SLUG[slug]
}

export function scorecardSlugUrl(slug: string): string {
  return `${SCORECARD_PUBLIC_ORIGIN}/${slug}`
}

export function scorecardCanonicalUrlForProspectId(prospectId: string): string | undefined {
  const entry = SCORECARD_SLUG_BY_PROSPECT_ID[prospectId]
  return entry ? scorecardSlugUrl(entry.slug) : undefined
}

export function scorecardHtmlPathForSlug(entry: ScorecardSlugEntry): string | undefined {
  if (entry.rewritePath) return undefined
  return STATIC_V3_PAGES[entry.prospectId]
}

/** beforeFiles rewrites for pre-v3 bundled pages (not served as static HTML). */
export function scorecardSlugRewrites(): { source: string; destination: string }[] {
  return SCORECARD_SLUGS.filter((entry) => entry.rewritePath).map((entry) => ({
    source: `/${entry.slug}`,
    destination: entry.rewritePath as string,
  }))
}

/** HTML files the `/[slug]` route must include in the serverless trace. */
export function scorecardSlugTracingIncludes(): string[] {
  const paths = new Set<string>()
  for (const entry of SCORECARD_SLUGS) {
    const htmlPath = scorecardHtmlPathForSlug(entry)
    if (htmlPath) paths.add(`./${htmlPath}`)
  }
  return [...paths]
}

const CANONICAL_LINK_RE = /<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/gi
const OG_URL_RE = /<meta\b[^>]*\bproperty\s*=\s*["']og:url["'][^>]*>/gi
const ROBOTS_NOINDEX_RE = /<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/i

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

/**
 * Set <link rel="canonical"> and <meta property="og:url"> to the preferred slug URL.
 * Existing tags are replaced. Inserts after the robots meta (or </title>, or <head>).
 */
export function applyScorecardCanonical(html: string, canonicalUrl: string): string {
  const safe = escapeAttribute(canonicalUrl)
  const tags = `<link rel="canonical" href="${safe}"/><meta property="og:url" content="${safe}"/>`
  const without = html.replace(CANONICAL_LINK_RE, '').replace(OG_URL_RE, '')

  const robots = without.match(ROBOTS_NOINDEX_RE)
  if (robots && robots.index !== undefined) {
    const end = robots.index + robots[0].length
    return without.slice(0, end) + tags + without.slice(end)
  }
  if (/<\/title>/i.test(without)) {
    return without.replace(/<\/title>/i, (match) => `${match}${tags}`)
  }
  if (/<head[^>]*>/i.test(without)) {
    return without.replace(/<head[^>]*>/i, (match) => `${match}${tags}`)
  }
  return tags + without
}
