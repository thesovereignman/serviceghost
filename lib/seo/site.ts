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
  '/how-it-works',
  '/job-capture',
  '/trades',
  '/roofing',
  '/hvac',
  '/plumbing',
  '/electrical',
  '/missed-calls',
  '/after-hours-answering',
  '/estimate-follow-up',
  '/privacy',
  '/terms',
  '/namecrawl',
] as const

export type SitemapPath = (typeof SITEMAP_PATHS)[number]

export function absoluteUrl(path: string): string {
  if (!path || path === '/') return SITE_URL
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
