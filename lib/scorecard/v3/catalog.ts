/**
 * Scorecard 3.0 check catalog (72 items) and the 39-directory list.
 * Points sum to 100 across scored checks. Display-only items have points 0.
 */

export type V3CategoryKey =
  | 'aiVisibility'
  | 'jobCapture'
  | 'websiteQuality'
  | 'googleBusinessProfile'
  | 'reviews'
  | 'localVisibility'
  | 'onlineFootprint'
  | 'marketingSignals'

export type V3CheckKind = 'scored' | 'display' | 'internal'
export type V3Collection = 'live' | 'stub' | 'blocked' | 'operator' | 'gated'
export type V3CheckStatus = 'pass' | 'warn' | 'fail' | 'n/a' | 'blocked'

export const V3_RUBRIC_VERSION = 'v3-phase1'
export const V3_SCHEMA_VERSION = 3 as const

export const V3_CATEGORY_MAX: Record<V3CategoryKey, number> = {
  aiVisibility: 18,
  jobCapture: 24,
  websiteQuality: 12,
  googleBusinessProfile: 12,
  reviews: 10,
  localVisibility: 10,
  onlineFootprint: 9,
  marketingSignals: 5,
}

export const V3_CATEGORIES: Array<{ key: V3CategoryKey; label: string; nav: string }> = [
  { key: 'aiVisibility', label: 'AI search', nav: 'AI search' },
  { key: 'jobCapture', label: 'Phone and website contact', nav: 'Phone' },
  { key: 'googleBusinessProfile', label: 'Google Business Profile', nav: 'Google profile' },
  { key: 'websiteQuality', label: 'Website quality', nav: 'Website' },
  { key: 'reviews', label: 'Reviews', nav: 'Reviews' },
  { key: 'localVisibility', label: 'Local visibility', nav: 'Maps' },
  { key: 'onlineFootprint', label: 'Listings and footprint', nav: 'Listings' },
  { key: 'marketingSignals', label: 'Marketing tools', nav: 'Marketing' },
]

export interface V3CheckDef {
  id: number
  key: string
  name: string
  category: V3CategoryKey | 'report'
  points: number
  kind: V3CheckKind
  collection: V3Collection
  /** Why this stays stubbed or blocked in Phase 1 */
  blockedReason?: string
}

export const V3_CHECKS: V3CheckDef[] = [
  // AI Visibility (18)
  { id: 1, key: 'ai.google_aio', name: 'Google AI Overview names you', category: 'aiVisibility', points: 9, kind: 'scored', collection: 'live' },
  { id: 2, key: 'ai.chatgpt', name: 'ChatGPT names you', category: 'aiVisibility', points: 3, kind: 'scored', collection: 'live' },
  { id: 3, key: 'ai.gemini', name: 'Gemini names you', category: 'aiVisibility', points: 3, kind: 'scored', collection: 'live' },
  { id: 4, key: 'ai.perplexity', name: 'Perplexity names you', category: 'aiVisibility', points: 3, kind: 'scored', collection: 'live' },
  { id: 5, key: 'ai.brand_question', name: 'Brand question per engine', category: 'aiVisibility', points: 0, kind: 'display', collection: 'live' },
  { id: 6, key: 'ai.named_instead', name: 'Named instead of you', category: 'aiVisibility', points: 0, kind: 'display', collection: 'live' },
  { id: 7, key: 'ai.evidence_cards', name: 'AI answer evidence cards', category: 'aiVisibility', points: 0, kind: 'display', collection: 'live' },

  // Job Capture (24)
  { id: 8, key: 'capture.tap_to_call', name: 'Tap-to-call on the first phone screen', category: 'jobCapture', points: 4, kind: 'scored', collection: 'live' },
  { id: 9, key: 'capture.form', name: 'Quote/booking form and online booking', category: 'jobCapture', points: 4, kind: 'scored', collection: 'live' },
  { id: 10, key: 'capture.chat', name: 'Chat widget (with vendor name)', category: 'jobCapture', points: 2, kind: 'scored', collection: 'live' },
  { id: 11, key: 'capture.text_enabled', name: 'Text-enabled business number', category: 'jobCapture', points: 2, kind: 'scored', collection: 'gated', blockedReason: 'Needs a Twilio Lookup. We never send a test text.' },
  { id: 12, key: 'capture.cta', name: 'Clear offer and CTA above the fold', category: 'jobCapture', points: 3, kind: 'scored', collection: 'live' },
  { id: 13, key: 'capture.after_hours', name: 'After-hours call test', category: 'jobCapture', points: 5, kind: 'scored', collection: 'operator', blockedReason: 'Operator-only live call. Not run on previews.' },
  { id: 14, key: 'capture.speed_to_lead', name: 'Speed-to-lead form test', category: 'jobCapture', points: 4, kind: 'scored', collection: 'operator', blockedReason: 'Operator-only test enquiry. Never on previews (live DB / GHL).' },
  { id: 15, key: 'capture.phone_frame', name: 'Phone first-screen capture', category: 'jobCapture', points: 0, kind: 'display', collection: 'stub', blockedReason: 'Homepage screenshot stored at scan time. Hidden until captured.' },

  // Website Quality (12)
  { id: 16, key: 'web.mobile_speed', name: 'Mobile speed', category: 'websiteQuality', points: 3, kind: 'scored', collection: 'live' },
  { id: 17, key: 'web.desktop_speed', name: 'Desktop speed', category: 'websiteQuality', points: 1, kind: 'scored', collection: 'live' },
  { id: 18, key: 'web.cwv', name: 'Core Web Vitals', category: 'websiteQuality', points: 3, kind: 'scored', collection: 'live' },
  { id: 19, key: 'web.page_health', name: 'Page health report', category: 'websiteQuality', points: 1, kind: 'scored', collection: 'live' },
  { id: 20, key: 'web.seo_score', name: 'Lighthouse SEO score', category: 'websiteQuality', points: 1, kind: 'scored', collection: 'live' },
  { id: 21, key: 'web.ssl', name: 'SSL valid and HTTPS redirect', category: 'websiteQuality', points: 2, kind: 'scored', collection: 'live' },
  { id: 22, key: 'web.mobile_friendly', name: 'Mobile-friendly', category: 'websiteQuality', points: 1, kind: 'scored', collection: 'live' },
  { id: 23, key: 'web.platform', name: 'Website platform/builder', category: 'websiteQuality', points: 0, kind: 'display', collection: 'live' },
  { id: 24, key: 'web.hosting', name: 'Hosting provider', category: 'websiteQuality', points: 0, kind: 'display', collection: 'stub', blockedReason: 'Free DNS A + ASN lookup not wired this run. Server header is shown as a fact.' },
  { id: 25, key: 'web.homepage_capture', name: 'Homepage capture', category: 'websiteQuality', points: 0, kind: 'display', collection: 'stub', blockedReason: 'Stored at scan time. Hidden until captured.' },

  // Google Business Profile (12)
  { id: 26, key: 'gbp.exists', name: 'Profile exists and is claimed', category: 'googleBusinessProfile', points: 4, kind: 'scored', collection: 'live' },
  { id: 27, key: 'gbp.active', name: 'Active and visible', category: 'googleBusinessProfile', points: 0, kind: 'display', collection: 'live' },
  { id: 28, key: 'gbp.categories', name: 'Categories match the trade', category: 'googleBusinessProfile', points: 2, kind: 'scored', collection: 'live' },
  { id: 29, key: 'gbp.hours', name: 'Hours set', category: 'googleBusinessProfile', points: 1, kind: 'scored', collection: 'live' },
  { id: 30, key: 'gbp.photos', name: 'Photos vs the top 3', category: 'googleBusinessProfile', points: 2, kind: 'scored', collection: 'live' },
  { id: 31, key: 'gbp.posts', name: 'Posts in the last 30 days', category: 'googleBusinessProfile', points: 1, kind: 'scored', collection: 'stub', blockedReason: 'Needs DataForSEO my_business_updates (not in the v2 pack).' },
  { id: 32, key: 'gbp.details', name: 'Description, website link, services', category: 'googleBusinessProfile', points: 1, kind: 'scored', collection: 'live' },
  { id: 33, key: 'gbp.verified_chips', name: 'Address and phone match the website', category: 'googleBusinessProfile', points: 1, kind: 'scored', collection: 'live' },
  { id: 34, key: 'gbp.extras', name: 'Q&A, attributes, Book online', category: 'googleBusinessProfile', points: 0, kind: 'display', collection: 'live' },
  { id: 35, key: 'gbp.logo_cover', name: 'Google logo and cover photo', category: 'googleBusinessProfile', points: 0, kind: 'display', collection: 'live' },
  { id: 36, key: 'gbp.capture', name: 'Google profile capture', category: 'googleBusinessProfile', points: 0, kind: 'display', collection: 'blocked', blockedReason: 'Real Google Search/Maps screenshots stay off by default (Search brand guidelines). Rendered card instead.' },

  // Reviews (10)
  { id: 37, key: 'reviews.count', name: 'Google review count vs the top-3 median', category: 'reviews', points: 3, kind: 'scored', collection: 'live' },
  { id: 38, key: 'reviews.rating', name: 'Google star rating', category: 'reviews', points: 2, kind: 'scored', collection: 'live' },
  { id: 39, key: 'reviews.velocity', name: 'New reviews in the last 90 days', category: 'reviews', points: 2, kind: 'scored', collection: 'live' },
  { id: 40, key: 'reviews.reply_rate', name: 'Owner reply rate', category: 'reviews', points: 1, kind: 'scored', collection: 'live' },
  { id: 41, key: 'reviews.reply_time', name: 'Average reply time', category: 'reviews', points: 1, kind: 'scored', collection: 'live' },
  { id: 42, key: 'reviews.facebook', name: 'Facebook reviews', category: 'reviews', points: 1, kind: 'scored', collection: 'blocked', blockedReason: 'Meta terms bar scraping. Graph API cannot read another business’s ratings. Left unchecked.' },
  { id: 43, key: 'reviews.split', name: 'Positive / negative split', category: 'reviews', points: 0, kind: 'display', collection: 'live' },
  { id: 44, key: 'reviews.stars', name: 'Star breakdown 5 to 1', category: 'reviews', points: 0, kind: 'display', collection: 'live' },
  { id: 45, key: 'reviews.volume_badge', name: 'Review volume badge', category: 'reviews', points: 0, kind: 'display', collection: 'live' },
  { id: 46, key: 'reviews.unanswered', name: 'Unanswered review examples', category: 'reviews', points: 0, kind: 'display', collection: 'live' },
  { id: 47, key: 'reviews.positive_examples', name: 'Positive review examples', category: 'reviews', points: 0, kind: 'display', collection: 'live' },
  { id: 48, key: 'reviews.competitor_benchmark', name: 'Competitor benchmark when you have 0 reviews', category: 'reviews', points: 0, kind: 'display', collection: 'live' },

  // Local Visibility (10)
  { id: 49, key: 'local.maps_grid', name: 'Google Maps 5×5 grid', category: 'localVisibility', points: 5, kind: 'scored', collection: 'live' },
  { id: 50, key: 'local.pin_top10', name: 'Top 10 at a grid point', category: 'localVisibility', points: 0, kind: 'display', collection: 'live' },
  { id: 51, key: 'local.keyword_score', name: 'Keyword ranking score chip', category: 'localVisibility', points: 0, kind: 'display', collection: 'live' },
  { id: 52, key: 'local.organic', name: 'Organic rank for trade keywords', category: 'localVisibility', points: 3, kind: 'scored', collection: 'live' },
  { id: 53, key: 'local.service_pages', name: 'Service + city pages', category: 'localVisibility', points: 1, kind: 'scored', collection: 'stub', blockedReason: 'Sitemap / H1 crawl not stored in the v2 pack as a count.' },
  { id: 54, key: 'local.brand_search', name: 'Brand search + knowledge panel', category: 'localVisibility', points: 1, kind: 'scored', collection: 'stub', blockedReason: 'Needs one extra DataForSEO organic SERP. Not called this run (spend cap).' },
  { id: 55, key: 'local.real_map', name: 'Licensed Google Map under the grid', category: 'localVisibility', points: 0, kind: 'display', collection: 'gated', blockedReason: 'Needs a Maps JavaScript / Static API key. Grid is drawn on our own tiles until then.' },
  { id: 56, key: 'local.serp_capture', name: 'Google results capture', category: 'localVisibility', points: 0, kind: 'display', collection: 'blocked', blockedReason: 'Search screenshots in sales material are the ToS risk. Default is our own results card.' },

  // Online Footprint (9)
  { id: 57, key: 'footprint.directories', name: 'Listed on directories (39)', category: 'onlineFootprint', points: 3, kind: 'scored', collection: 'live' },
  { id: 58, key: 'footprint.accuracy', name: 'Listing accuracy (name / address / phone)', category: 'onlineFootprint', points: 3, kind: 'scored', collection: 'live' },
  { id: 59, key: 'footprint.match_donut', name: 'Match / Partial / No match', category: 'onlineFootprint', points: 0, kind: 'display', collection: 'live' },
  { id: 60, key: 'footprint.social', name: 'Social accounts and last post', category: 'onlineFootprint', points: 1, kind: 'scored', collection: 'stub', blockedReason: 'Last-post dates need a profile actor (gated). Links on the site are recorded as facts.' },
  { id: 61, key: 'footprint.schema', name: 'LocalBusiness schema markup', category: 'onlineFootprint', points: 1, kind: 'scored', collection: 'live' },
  { id: 62, key: 'footprint.backlinks', name: 'Referring domains vs competitors', category: 'onlineFootprint', points: 1, kind: 'scored', collection: 'live' },

  // Marketing (5)
  { id: 63, key: 'mkt.email_auth', name: 'Email authentication (SPF, DKIM, DMARC)', category: 'marketingSignals', points: 1, kind: 'scored', collection: 'live' },
  { id: 64, key: 'mkt.ga4', name: 'Google Analytics (GA4)', category: 'marketingSignals', points: 1, kind: 'scored', collection: 'live' },
  { id: 65, key: 'mkt.gtm', name: 'Google Tag Manager', category: 'marketingSignals', points: 0, kind: 'display', collection: 'live' },
  { id: 66, key: 'mkt.meta_pixel', name: 'Meta Pixel', category: 'marketingSignals', points: 1, kind: 'scored', collection: 'live' },
  { id: 67, key: 'mkt.ads_conversion', name: 'Google Ads conversion tag', category: 'marketingSignals', points: 1, kind: 'scored', collection: 'live' },
  { id: 68, key: 'mkt.ads_running', name: 'Google Ads campaigns running', category: 'marketingSignals', points: 1, kind: 'scored', collection: 'stub', blockedReason: 'Needs DataForSEO Ads Transparency (~$0.002). Not called this run.' },
  { id: 69, key: 'mkt.meta_ads', name: 'Meta ads running', category: 'marketingSignals', points: 0, kind: 'display', collection: 'blocked', blockedReason: 'Optional. Meta Ad Library via Apify is gated; HighLevel does not check this.' },

  // Report-level
  { id: 70, key: 'report.brand', name: 'Prospect branding', category: 'report', points: 0, kind: 'display', collection: 'live' },
  { id: 71, key: 'report.lead_priority', name: 'Internal lead-priority score', category: 'report', points: 0, kind: 'internal', collection: 'live' },
  { id: 72, key: 'report.viewed_alert', name: 'Report viewed alert', category: 'report', points: 0, kind: 'internal', collection: 'stub', blockedReason: 'PostHog event + GHL webhook. Not wired this run.' },
]

export type DirectoryCheckMethod = 'api' | 'search' | 'direct' | 'feed'
export type DirectoryRowStatus = 'match' | 'partial' | 'no_match' | 'not_found' | 'not_checked' | 'blocked'

export interface V3DirectoryDef {
  id: number
  name: string
  domain: string | null
  feed: 'yext' | 'uberall' | 'ours' | 'google'
  method: DirectoryCheckMethod
  /** Big 10 count double in the listings score. */
  big: boolean
  blockedReason?: string
}

export const V3_DIRECTORIES: V3DirectoryDef[] = [
  { id: 1, name: 'Google', domain: 'google.com', feed: 'google', method: 'api', big: true },
  { id: 2, name: 'Facebook', domain: 'facebook.com', feed: 'yext', method: 'search', big: true, blockedReason: 'Meta ToS. Page scrape gated.' },
  { id: 3, name: 'Yelp', domain: 'yelp.com', feed: 'yext', method: 'search', big: true },
  { id: 4, name: 'MapQuest', domain: 'mapquest.com', feed: 'yext', method: 'search', big: true },
  { id: 5, name: 'Tellows', domain: 'tellows.com', feed: 'yext', method: 'direct', big: false },
  { id: 6, name: 'ShowMeLocal', domain: 'showmelocal.com', feed: 'yext', method: 'search', big: false },
  { id: 7, name: 'Cylex', domain: 'cylex.us.com', feed: 'yext', method: 'search', big: false },
  { id: 8, name: 'Brownbook.net', domain: 'brownbook.net', feed: 'yext', method: 'search', big: false },
  { id: 9, name: 'Hotfrog', domain: 'hotfrog.com', feed: 'yext', method: 'search', big: false },
  { id: 10, name: 'n49', domain: 'n49.com', feed: 'yext', method: 'search', big: false },
  { id: 11, name: 'iGlobal', domain: 'iglobal.co', feed: 'yext', method: 'search', big: false },
  { id: 12, name: 'MyLocalServices', domain: 'mylocalservices.com', feed: 'yext', method: 'search', big: false },
  { id: 13, name: 'USCity.net', domain: 'uscity.net', feed: 'yext', method: 'search', big: false },
  { id: 14, name: 'Navmii', domain: null, feed: 'yext', method: 'feed', big: false, blockedReason: 'Navigation app. No public listing pages.' },
  { id: 15, name: 'Where To?', domain: null, feed: 'yext', method: 'feed', big: false, blockedReason: 'iOS app. No public listing pages.' },
  { id: 16, name: 'AroundMe', domain: null, feed: 'yext', method: 'feed', big: false, blockedReason: 'Mobile app. No public listing pages.' },
  { id: 17, name: 'MerchantCircle', domain: 'merchantcircle.com', feed: 'yext', method: 'search', big: false },
  { id: 18, name: 'Tupalo', domain: 'tupalo.com', feed: 'yext', method: 'search', big: false },
  { id: 19, name: 'CitySquares', domain: 'citysquares.com', feed: 'yext', method: 'search', big: false },
  { id: 20, name: 'ChamberofCommerce.com', domain: 'chamberofcommerce.com', feed: 'yext', method: 'search', big: false },
  { id: 21, name: '8coupons', domain: '8coupons.com', feed: 'yext', method: 'search', big: false },
  { id: 22, name: 'eLocal', domain: 'elocal.com', feed: 'yext', method: 'search', big: false },
  { id: 23, name: 'YP.com', domain: 'yellowpages.com', feed: 'yext', method: 'search', big: true },
  { id: 24, name: 'GoLocal247', domain: 'golocal247.com', feed: 'yext', method: 'search', big: false },
  { id: 25, name: 'YellowPagesGoesGreen', domain: 'yellowpagesgoesgreen.org', feed: 'yext', method: 'search', big: false },
  { id: 26, name: 'Opendi', domain: 'opendi.us', feed: 'yext', method: 'search', big: false },
  { id: 27, name: 'EZlocal', domain: 'ezlocal.com', feed: 'yext', method: 'search', big: false },
  { id: 28, name: 'PropertyCapsule', domain: null, feed: 'yext', method: 'feed', big: false, blockedReason: 'Commercial tenant feed. Rarely indexed.' },
  { id: 29, name: 'Hours.com', domain: 'hours.com', feed: 'yext', method: 'search', big: false },
  { id: 30, name: 'JudysBook', domain: 'judysbook.com', feed: 'uberall', method: 'search', big: false },
  { id: 31, name: 'Acompio', domain: 'acompio.com', feed: 'uberall', method: 'search', big: false },
  { id: 32, name: 'Pages24', domain: 'pages24.com', feed: 'uberall', method: 'search', big: false },
  { id: 33, name: 'Waze', domain: null, feed: 'uberall', method: 'feed', big: false, blockedReason: 'No public place search outside Waze internals.' },
  { id: 34, name: 'FindOpen', domain: 'findopen.com', feed: 'uberall', method: 'search', big: false },
  { id: 35, name: 'BBB', domain: 'bbb.org', feed: 'ours', method: 'search', big: true },
  { id: 36, name: 'Angi', domain: 'angi.com', feed: 'ours', method: 'search', big: true },
  { id: 37, name: 'Nextdoor', domain: 'nextdoor.com', feed: 'ours', method: 'search', big: true },
  { id: 38, name: 'Bing Maps', domain: 'bing.com', feed: 'ours', method: 'search', big: true },
  { id: 39, name: 'Apple Maps', domain: 'maps.apple.com', feed: 'ours', method: 'api', big: true, blockedReason: 'Needs an Apple Developer account ($99/year).' },
]

export const FEED_ONLY_DIRECTORY_NAMES = V3_DIRECTORIES.filter(d => d.method === 'feed').map(d => d.name)

export function checkByKey(key: string): V3CheckDef {
  const found = V3_CHECKS.find(c => c.key === key)
  if (!found) throw new Error(`Unknown v3 check key: ${key}`)
  return found
}

export function scoredPointsTotal(): number {
  return V3_CHECKS.reduce((sum, c) => sum + c.points, 0)
}
