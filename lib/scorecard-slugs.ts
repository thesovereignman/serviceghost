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
  return STATIC_V3_PAGES[entry.prospectId]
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
