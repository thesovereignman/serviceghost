import type { MetadataRoute } from 'next'
import { absoluteUrl, SITEMAP_PATHS } from '@/lib/seo/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return SITEMAP_PATHS.map((path) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority:
      path === '/'
        ? 1
        : path === '/job-capture' || path === '/pricing' || path === '/assessment' || path === '/book'
          ? 0.9
          : path === '/roofing' ||
              path === '/hvac' ||
              path === '/plumbing' ||
              path === '/electrical' ||
              path === '/missed-calls' ||
              path === '/after-hours-answering' ||
              path === '/estimate-follow-up'
            ? 0.8
            : 0.7,
  }))
}
