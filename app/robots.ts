import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/site'

/**
 * One private list for every crawler group. A named group (GPTBot, …) replaces
 * the `*` group for that crawler, so each group must repeat the disallows;
 * otherwise the answer-engine crawlers could fetch the private funnel pages.
 * `/scorecard/` holds the operator-written prospect scorecards (business names
 * and scores), which have no noindex of their own (plan step 3).
 */
const PRIVATE_PATHS = [
  '/api/',
  '/scorecard/',
  '/portal',
  '/portal/',
  '/assessment/result/',
  '/assessment/confirm/',
  '/assessment/unsubscribe/',
  '/email/unsubscribe/',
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
  '/aptspeed-scorecard',
  '/aptspeed-assessment',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      // Answer-engine crawlers stay allowed for citation / AEO, minus private paths.
      { userAgent: 'GPTBot', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: 'ClaudeBot', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: 'PerplexityBot', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: 'Google-Extended', allow: '/', disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
