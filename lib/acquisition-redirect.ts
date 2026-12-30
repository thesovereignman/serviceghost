/** Paths that must keep serving after the CompanyArc acquisition. */
const EXACT_ALLOW = new Set([
  '/',
  '/robots.txt',
  '/sitemap.xml',
  '/llms.txt',
  '/favicon.ico',
  '/icon.png',
  '/opengraph-image',
  '/twitter-image',
])

const PREFIX_ALLOW = ['/_next/', '/assets/', '/brand/', '/api/']

const STATIC_EXT =
  /\.(?:png|jpe?g|gif|svg|webp|ico|woff2?|ttf|otf|css|js|map|txt|xml|json|webmanifest)$/i

export function shouldSkipAcquisitionRedirect(pathname: string): boolean {
  if (EXACT_ALLOW.has(pathname)) return true
  if (PREFIX_ALLOW.some((prefix) => pathname.startsWith(prefix))) return true
  if (STATIC_EXT.test(pathname)) return true
  return false
}

export function acquisitionHomeUrl(search: string): URL {
  const url = new URL('https://serviceghost.ai/')
  url.search = search.startsWith('?') ? search.slice(1) : search
  return url
}
