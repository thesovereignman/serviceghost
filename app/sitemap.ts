import type { MetadataRoute } from 'next'
import { absoluteUrl, SITEMAP_PATHS } from '@/lib/seo/site'
import { allMarketPaths, allTradePaths } from '@/lib/seo/pseo'

function priorityFor(path: string): number {
  if (path === '/') return 1
  if (path === '/job-capture' || path === '/pricing') return 0.9
  if (path === '/for' || path === '/markets' || path === '/assessment') return 0.85
  if (path.startsWith('/for/') || path.startsWith('/markets/')) return 0.65
  return 0.7
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  const paths = [...SITEMAP_PATHS, ...allTradePaths(), ...allMarketPaths()]

  return paths.map((path) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: priorityFor(path),
  }))
}
