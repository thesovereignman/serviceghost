import type { MetadataRoute } from 'next'
import { absoluteUrl, SITEMAP_PATHS } from '@/lib/seo/site'
import { allTradePaths } from '@/lib/seo/pseo'
import { PSEO_LASTMOD, SITEMAP_LASTMOD } from '@/lib/seo/lastmod'

function priorityFor(path: string): number {
  if (path === '/') return 1
  if (path === '/ghost-system' || path === '/pricing') return 0.9
  if (path === '/ghost-managed') return 0.8
  if (path === '/for' || path === '/assessment') return 0.85
  if (path.startsWith('/for/')) return 0.65
  return 0.7
}

function lastModifiedFor(path: string): Date {
  const iso = path.startsWith('/for/') ? PSEO_LASTMOD : SITEMAP_LASTMOD[path]
  return new Date(`${iso ?? PSEO_LASTMOD}T00:00:00.000Z`)
}

export default function sitemap(): MetadataRoute.Sitemap {
  // Markets stay live as noindex pages but are omitted here (doorway-page risk).
  const paths = [...SITEMAP_PATHS, ...allTradePaths()]

  return paths.map((path) => ({
    url: absoluteUrl(path),
    lastModified: lastModifiedFor(path),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: priorityFor(path),
  }))
}
