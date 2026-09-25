import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/portal',
          '/portal/',
          '/assessment/result/',
          '/assessment/confirm/',
          '/assessment/unsubscribe/',
          '/dashboard/',
          '/login',
          '/ops',
          '/ops/',
          '/client',
          '/checkout',
          '/team',
          '/team/',
          '/t/',
          '/tools/',
        ],
      },
      // Allow answer-engine crawlers for citation / AEO (default: allow).
      { userAgent: 'GPTBot', allow: '/', disallow: ['/api/', '/portal', '/assessment/result/', '/assessment/confirm/', '/assessment/unsubscribe/', '/dashboard/', '/team/'] },
      { userAgent: 'ClaudeBot', allow: '/', disallow: ['/api/', '/portal', '/assessment/result/', '/assessment/confirm/', '/assessment/unsubscribe/', '/dashboard/', '/team/'] },
      { userAgent: 'PerplexityBot', allow: '/', disallow: ['/api/', '/portal', '/assessment/result/', '/assessment/confirm/', '/assessment/unsubscribe/', '/dashboard/', '/team/'] },
      { userAgent: 'Google-Extended', allow: '/', disallow: ['/api/', '/portal', '/assessment/result/', '/assessment/confirm/', '/assessment/unsubscribe/', '/dashboard/', '/team/'] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
