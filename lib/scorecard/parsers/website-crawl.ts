/**
 * Parser for our recorded website crawl (crawl-<business>.json).
 * Each fact in that file carries its own evidence; this turns it into typed values.
 */

const GENERIC_PAGES = new Set([
  '', 'about', 'about-us', 'contact', 'contact-us', 'careers', 'jobs', 'blog', 'news',
  'privacy-policy', 'privacy', 'terms', 'terms-of-service', 'team', 'faq',
])

const TRACKERS: Array<{ key: string; label: string }> = [
  { key: 'ga4', label: 'Google Analytics 4' },
  { key: 'gtm_container', label: 'Google Tag Manager' },
  { key: 'meta_pixel', label: 'Meta Pixel' },
  { key: 'google_ads', label: 'Google Ads tag' },
  { key: 'call_tracking', label: 'Call tracking' },
]

export interface SocialLink {
  platform: string
  url: string
  visible: boolean
  adminUrl: boolean
}

export interface WebsiteCrawlFacts {
  recordedAt: string
  finalUrl: string
  livePages: Array<{ url: string; label: string }>
  servicePages: string[]
  tapToCall: boolean
  phoneOnSite: string | null
  contactForm: { present: boolean; page: string | null; onHomepage: boolean }
  booking: boolean
  chat: boolean
  viewportMeta: boolean
  ssl: { valid: boolean; expiresAt: string | null }
  cms: string | null
  localBusinessSchema: boolean
  socialLinks: SocialLink[]
  trackers: string[]
  homeTitle: string | null
  nap: { name: string | null; address: string | null; phone: string | null }
}

export function parseWebsiteCrawl(crawl: any): WebsiteCrawlFacts {
  const facts = crawl.facts ?? {}
  const finalUrl: string = crawl.final_url ?? crawl.input_url

  const livePages = (crawl.pages_crawled ?? [])
    .filter((p: any) => p.status === 200)
    .map((p: any) => ({ url: p.url as string, label: pageLabel(p.url) }))

  const servicePages = livePages
    .map((p: { url: string }) => p.url)
    .filter((url: string) => !GENERIC_PAGES.has(firstPathSegment(url)))

  const formPage: string | null = facts.contact_form?.page ?? null

  const socialLinks: SocialLink[] = Object.entries(facts.social_links?.value ?? {})
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0)
    .map(([platform, value]) => {
      const url = value.split(/\s+/)[0]
      return {
        platform,
        url,
        visible: !/not a visible link/i.test(value),
        adminUrl: /\/admin\/?$/.test(url),
      }
    })

  const pixels = facts.analytics_pixels?.value ?? {}
  const trackers = TRACKERS.filter(t => pixels[t.key]).map(t => t.label)

  const stack: string = facts.server_stack?.value ?? ''

  return {
    recordedAt: crawl.recorded_at,
    finalUrl,
    livePages,
    servicePages,
    tapToCall: (facts.tap_to_call_tel_links?.value ?? []).length > 0,
    phoneOnSite: facts.phone_numbers_on_site?.value?.[0] ?? null,
    contactForm: {
      present: facts.contact_form?.present === true,
      page: formPage,
      onHomepage: formPage !== null && sameUrl(formPage, finalUrl),
    },
    booking: facts.booking_widget?.present === true,
    chat: facts.live_chat_widget?.present === true,
    viewportMeta: facts.mobile_viewport_meta?.present === true,
    ssl: {
      valid: facts.ssl_https?.value?.cert_valid === true,
      expiresAt: facts.ssl_https?.value?.not_after ?? null,
    },
    cms: /wordpress/i.test(stack) ? 'WordPress' : null,
    localBusinessSchema: facts.schema_localbusiness_jsonld?.present === true,
    socialLinks,
    trackers,
    homeTitle: facts.title_meta_description?.value?.home_title ?? null,
    nap: {
      name: facts.nap?.site?.name ?? null,
      address: facts.nap?.site?.address ?? null,
      phone: facts.nap?.site?.phone ?? null,
    },
  }
}

function firstPathSegment(url: string): string {
  return new URL(url).pathname.split('/').filter(Boolean)[0] ?? ''
}

function pageLabel(url: string): string {
  const slug = firstPathSegment(url)
  if (slug === '') return 'Home'
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

function sameUrl(a: string, b: string): boolean {
  const norm = (u: string) => new URL(u).href.replace(/\/$/, '')
  return norm(a) === norm(b)
}
