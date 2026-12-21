/** Canonical site origin for SEO / AEO. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ?? 'https://serviceghost.ai'

export const SITE_NAME = 'Service Ghost'

/** Indexable paths only. Post-acquisition sitemap lists the home page alone. */
export const SITEMAP_PATHS = ['/'] as const

export type SitemapPath = (typeof SITEMAP_PATHS)[number]

/** Homepage canonical uses a trailing slash; other paths do not. */
export function absoluteUrl(path: string): string {
  if (!path || path === '/') return `${SITE_URL}/`
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
