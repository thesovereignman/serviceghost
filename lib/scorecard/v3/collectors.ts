import type { ParsedReviewsResult } from '../parsers/dataforseo-reviews'
import { parseMapsResponse } from '../parsers/dataforseo-maps'
import type { V3LighthouseHealth, V3MapsTopRow, V3ReviewExample } from './types'

export interface CrawlFacts {
  analytics_pixels?: { value?: { ga4?: string | null; gtm_container?: string | null; meta_pixel?: string | null; google_ads?: string | null } }
  live_chat_widget?: { present?: boolean; vendor?: string | null }
  sms_text_us?: { present?: boolean }
  server_stack?: { value?: string }
  schema_localbusiness_jsonld?: { present?: boolean; types_found?: string[] }
  social_links?: { value?: Record<string, string | null> }
  ssl_https?: { value?: { cert_valid?: boolean; not_after?: string } }
  nap?: { site?: { name?: string; address?: string; phone?: string } }
}

export interface TrackingDetections {
  ga4: string | null
  gtm: string | null
  metaPixel: boolean
  adsConversion: string | null
  chatVendor: string | null
  smsWidget: boolean
  platform: string | null
  server: string | null
  localBusinessSchema: boolean | null
  social: Record<string, string | null>
}

const PLATFORM_PATTERNS: Array<[RegExp, string]> = [
  [/wordpress|wp-content|elementor/i, 'WordPress'],
  [/\bwix\b/i, 'Wix'],
  [/squarespace/i, 'Squarespace'],
  [/godaddy/i, 'GoDaddy'],
  [/\bduda\b/i, 'Duda'],
  [/webflow/i, 'Webflow'],
  [/shopify/i, 'Shopify'],
  [/leadconnector|gohighlevel/i, 'LeadConnector'],
]

const CHAT_VENDOR_PATTERNS: Array<[RegExp, string]> = [
  [/leadconnector|gohighlevel|highlevel/i, 'LeadConnector'],
  [/intercom/i, 'Intercom'],
  [/drift/i, 'Drift'],
  [/tidio/i, 'Tidio'],
  [/crisp/i, 'Crisp'],
  [/tawk/i, 'Tawk'],
]

/** Public-facing chat vendor. Never leak “GoHighLevel” onto a scorecard. */
export function publicChatVendor(raw: string | null | undefined): string {
  if (!raw?.trim()) return 'Chat widget'
  const mapped = CHAT_VENDOR_PATTERNS.find(([re]) => re.test(raw))?.[1]
  if (mapped) return mapped
  const cleaned = raw.replace(/\s*\([^)]*\)/g, '').replace(/\s*chat widget$/i, '').trim()
  return cleaned || 'Chat widget'
}

export function collectTracking(facts: CrawlFacts | undefined, homeHtml?: string): TrackingDetections {
  const pixels = facts?.analytics_pixels?.value ?? {}
  const html = homeHtml ?? ''
  const ga4FromHtml = html.match(/\bG-[A-Z0-9]{6,}\b/)?.[0] ?? null
  const gtmFromHtml = html.match(/\bGTM-[A-Z0-9]+\b/)?.[0] ?? null
  const awFromHtml = html.match(/\bAW-\d+\b/)?.[0] ?? null
  const ga4Raw = typeof pixels.ga4 === 'string' ? pixels.ga4 : null
  const ga4 = ga4Raw?.match(/\bG-[A-Z0-9]{6,}\b/)?.[0] ?? ga4FromHtml
  const gtm = (typeof pixels.gtm_container === 'string' && pixels.gtm_container) || gtmFromHtml
  const metaPixel = Boolean(pixels.meta_pixel) || /fbevents\.js|facebook\.com\/tr|fbq\s*\(/i.test(html)
  const adsConversion = (typeof pixels.google_ads === 'string' && pixels.google_ads) || awFromHtml
  const stack = facts?.server_stack?.value ?? html
  const platform = PLATFORM_PATTERNS.find(([re]) => re.test(stack))?.[1] ?? null
  const server = /apache/i.test(stack) ? 'Apache' : /nginx/i.test(stack) ? 'nginx' : null
  const schemaPresent = facts?.schema_localbusiness_jsonld?.present
  const localBusinessSchema =
    schemaPresent === undefined
      ? /LocalBusiness/i.test(html)
        ? true
        : null
      : schemaPresent
  const social = facts?.social_links?.value ?? {}

  return {
    ga4,
    gtm: gtm || null,
    metaPixel,
    adsConversion: adsConversion || null,
    chatVendor: facts?.live_chat_widget?.present
      ? publicChatVendor(facts.live_chat_widget.vendor)
      : null,
    smsWidget: Boolean(facts?.sms_text_us?.present) || /href=["']sms:/i.test(html),
    platform,
    server,
    localBusinessSchema,
    social,
  }
}

interface LighthouseJson {
  categories?: Record<string, { score?: number | null; auditRefs?: Array<{ id: string }> }>
  audits?: Record<string, {
    id?: string
    title?: string
    score?: number | null
    scoreDisplayMode?: string
    numericValue?: number
    displayValue?: string
  }>
}

const SKIP_MODES = new Set(['informative', 'manual', 'notApplicable'])

export function collectLighthouse(raw: LighthouseJson | null | undefined, strategy: 'mobile' | 'desktop'): V3LighthouseHealth | null {
  if (!raw?.categories || !raw.audits) return null
  const perf = raw.categories.performance?.score
  const seo = raw.categories.seo?.score
  const refs = raw.categories.performance?.auditRefs ?? []
  const shouldFix: string[] = []
  const consider: string[] = []
  const passed: string[] = []

  for (const ref of refs) {
    const a = raw.audits[ref.id]
    if (!a || SKIP_MODES.has(a.scoreDisplayMode ?? '')) continue
    const title = a.title ?? ref.id
    if (a.score === 1) passed.push(title)
    else if (a.score != null && a.score < 0.5) shouldFix.push(title)
    else if (a.score != null) consider.push(title)
  }

  const lcp = raw.audits['largest-contentful-paint']?.numericValue ?? null
  const cls = raw.audits['cumulative-layout-shift']?.numericValue ?? null
  const tbt = raw.audits['total-blocking-time']?.numericValue ?? null
  const interactive = raw.audits.interactive?.numericValue ?? null

  return {
    strategy,
    performance: Math.round((perf ?? 0) * 100),
    seo: Math.round((seo ?? 0) * 100),
    loadTimeMs: interactive,
    lcpMs: lcp,
    cls,
    inpMs: tbt,
    shouldFix,
    consider,
    passed,
  }
}

export function collectMapsTop10(mapsResponse: unknown, youName: string): V3MapsTopRow[] {
  try {
    const parsed = parseMapsResponse(mapsResponse)
    const you = youName.toLowerCase().replace(/[^a-z0-9]/g, '')
    return parsed.items.slice(0, 10).map(item => {
      const n = item.name.toLowerCase().replace(/[^a-z0-9]/g, '')
      return {
        rank: item.rank,
        name: item.name,
        rating: item.rating || null,
        reviewCount: item.reviewCount || null,
        isYou: Boolean(you) && (n.includes(you) || you.includes(n)),
      }
    })
  } catch {
    return []
  }
}

function initialsFromName(name: string): string {
  const parts = name.replace(/[^a-zA-Z\s]/g, ' ').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'A.'
  return parts.slice(0, 2).map(p => `${p[0]!.toUpperCase()}.`).join('')
}

export function collectReviewExamples(parsed: ParsedReviewsResult, sourceName: string): {
  unanswered: V3ReviewExample[]
  positive: V3ReviewExample[]
  split: { positive: number; negative: number }
  replyTimeBand: string | null
  starBreakdown: Record<1 | 2 | 3 | 4 | 5, number>
} {
  const starBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  const delays: number[] = []
  let positive = 0
  let negative = 0
  const unanswered: V3ReviewExample[] = []
  const positiveExamples: V3ReviewExample[] = []

  for (const r of parsed.reviews) {
    const stars = Math.max(1, Math.min(5, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5
    starBreakdown[stars] += 1
    if (r.rating >= 4) positive += 1
    if (r.rating <= 2) negative += 1
    if (r.ownerReply && r.ownerReplyTimestamp && r.timestamp) {
      const ms = new Date(r.ownerReplyTimestamp).getTime() - new Date(r.timestamp).getTime()
      if (Number.isFinite(ms) && ms >= 0) delays.push(ms)
    }
    const text = (r.text ?? '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    const example: V3ReviewExample = {
      initials: initialsFromName(sourceName),
      stars: r.rating,
      text: text.length > 220 ? `${text.slice(0, 217)}…` : text,
      replied: Boolean(r.ownerReply),
      sourceName,
    }
    if (!r.ownerReply && unanswered.length < 3) unanswered.push(example)
    if (r.rating >= 4 && positiveExamples.length < 3) positiveExamples.push(example)
  }

  return {
    unanswered,
    positive: positiveExamples,
    split: { positive, negative },
    replyTimeBand: bandFromDelays(delays),
    starBreakdown,
  }
}

function bandFromDelays(delays: number[]): string | null {
  if (delays.length === 0) return null
  const days = delays.map(ms => ms / 86400000).sort((a, b) => a - b)
  const mid = days[Math.floor(days.length / 2)]!
  if (mid < 1) return 'under a day'
  if (mid < 3) return '1 to 3 days'
  if (mid < 7) return '3 to 7 days'
  if (mid < 15) return '7 to 15 days'
  if (mid < 30) return '15 to 30 days'
  return 'over 30 days'
}

export function volumeBadge(count: number): 'High' | 'Medium' | 'Low' | 'None' {
  if (count <= 0) return 'None'
  if (count >= 50) return 'High'
  if (count >= 10) return 'Medium'
  return 'Low'
}

export function contrastText(hex: string): string {
  const m = hex.replace('#', '')
  if (m.length !== 6) return '#16181D'
  const r = parseInt(m.slice(0, 2), 16)
  const g = parseInt(m.slice(2, 4), 16)
  const b = parseInt(m.slice(4, 6), 16)
  const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  if (l <= 0.35) return hex
  const f = 0.72
  const ch = (n: number) => Math.max(0, Math.round(n * f)).toString(16).padStart(2, '0')
  return `#${ch(r)}${ch(g)}${ch(b)}`
}

export function daysBetween(fromIsoDay: string, toIsoDay: string): number {
  const a = Date.parse(`${fromIsoDay}T00:00:00Z`)
  const b = Date.parse(`${toIsoDay}T00:00:00Z`)
  return Math.round((b - a) / 86400000)
}
