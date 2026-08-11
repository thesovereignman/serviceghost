import type { MetadataRoute } from 'next'
import { absoluteUrl, SITEMAP_PATHS } from '@/lib/seo/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return SITEMAP_PATHS.map((path) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path === '/job-capture' || path === '/pricing' ? 0.9 : 0.7,
  }))
}
