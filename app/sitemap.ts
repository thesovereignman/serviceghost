import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://serviceghost.ai/',
      lastModified: new Date('2026-12-21T00:00:00.000Z'),
      changeFrequency: 'yearly',
      priority: 1,
    },
  ]
}
