/** Canonical site origin for SEO / AEO. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ?? 'https://serviceghost.ai'

export const SITE_NAME = 'Service Ghost'

/** Indexable marketing paths only — used by sitemap + crawl allowlist docs. */
export const SITEMAP_PATHS = [
  '/',
  '/pricing',
  '/assessment',
  '/about',
  '/book',
  '/contact',
  '/waitlist',
  '/ledger',
  '/vsl',
  '/work/grow-moringa',
  '/how-it-works',
  '/job-capture',
  '/privacy',
  '/terms',
  '/for',
  '/markets',
  '/namecrawl',
] as const

export type SitemapPath = (typeof SITEMAP_PATHS)[number]

export function absoluteUrl(path: string): string {
  if (!path || path === '/') return SITE_URL
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
