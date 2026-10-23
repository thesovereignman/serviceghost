/**
 * Server-side homepage inspection. Not a headed browser: fold, tap-target,
 * and screenshot checks are degraded and called out on the page.
 */

import type { SiteInspection } from './types'
import { fetchPublicWebsite, isCertificateError } from '@/lib/security/public-network'

const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'

export async function inspectSite(websiteUrl: string): Promise<SiteInspection> {
  const now = new Date().toISOString()
  const httpsUrl = normalizeHttps(websiteUrl)
  const origin = originOf(httpsUrl)

  let sslValid: boolean | null = null
  let httpsRedirect: boolean | null = null
  try {
    const httpUrl = httpsUrl.replace(/^https:/, 'http:')
    const redirectRes = await fetchPublicWebsite(httpUrl, {
      method: 'GET',
      userAgent: MOBILE_UA,
      timeoutMs: 12_000,
    })
    if (redirectRes.url.startsWith('https://')) httpsRedirect = true
    else if (redirectRes.url.startsWith('http://') && redirectRes.status < 300) httpsRedirect = false
    else httpsRedirect = null
  } catch {
    httpsRedirect = null
  }

  let html = ''
  let htmlAvailable = false
  let finalUrl = httpsUrl
  try {
    const res = await fetchPublicWebsite(httpsUrl, {
      method: 'GET',
      userAgent: MOBILE_UA,
      timeoutMs: 15_000,
    })
    sslValid = res.url.startsWith('https://') ? true : null
    finalUrl = res.url
    const contentType = (res.headers.get('content-type') ?? 'text/html').trim()
    const contentEncoding = (res.headers.get('content-encoding') ?? 'identity').trim().toLowerCase()
    htmlAvailable = res.status >= 200 && res.status < 300 &&
      /^(?:text\/html|application\/xhtml\+xml)(?:;|$)/i.test(contentType) &&
      contentEncoding === 'identity' && res.body.trim().length > 0
    if (htmlAvailable) html = res.body
  } catch (error) {
    sslValid = isCertificateError(error) ? false : null
  }

  const lower = html.toLowerCase()
  const title = textBetween(html, /<title[^>]*>([\s\S]*?)<\/title>/i)
  const h1 = textBetween(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)
  const ogTitle = attr(html, 'property', 'og:title', 'content')
  const ogImage = attr(html, 'property', 'og:image', 'content')
  const logo =
    attr(html, 'rel', 'apple-touch-icon', 'href') ||
    attr(html, 'rel', 'icon', 'href') ||
    ogImage
  const themeColor = attr(html, 'name', 'theme-color', 'content')

  const telHrefs = [...html.matchAll(/href=["'](tel:[^"']+)["']/gi)].map((m) => m[1])
  const headerChunk = (html.match(/<header[\s\S]{0,12000}/i)?.[0] ?? html.slice(0, 8000)).toLowerCase()
  const navChunk = (html.match(/<nav[\s\S]{0,12000}/i)?.[0] ?? '').toLowerCase()
  const telInHeader = /href=["']tel:/i.test(headerChunk) || /href=["']tel:/i.test(navChunk)

  const hasForm = /<form[\s>]/i.test(html) && /<input|<textarea/i.test(html)
  const bookingRe =
    /calendly\.com|acuityscheduling|housecallpro|jobber\.com|servicetitan|setmore\.com|squareup\.com\/appointments|booksy\.com|mindbodyonline/i
  const chatVendors: string[] = []
  if (/tidio/.test(lower)) chatVendors.push('Tidio')
  if (/intercom/.test(lower)) chatVendors.push('Intercom')
  if (/\bdrift\b/.test(lower)) chatVendors.push('Drift')
  if (/crisp\.chat/.test(lower)) chatVendors.push('Crisp')
  if (/tawk\.to/.test(lower)) chatVendors.push('Tawk')
  if (/js\.hs-scripts|hubspot/.test(lower)) chatVendors.push('HubSpot')
  if (/facebook\.com\/plugins\/customerchat/.test(lower)) chatVendors.push('Facebook')

  const tracking: string[] = []
  if (/googletagmanager\.com\/gtm\.js|gtm-/i.test(html)) tracking.push('GTM')
  if (/gtag\/js\?id=G-|google-analytics\.com\/g\/collect/i.test(html)) tracking.push('GA4')
  if (/fbevents\.js|fbq\s*\(/i.test(html)) tracking.push('Meta Pixel')
  if (/gtag\/js\?id=AW-|googleads|googleadservices/i.test(html)) tracking.push('Google Ads')
  if (/static\.hotjar\.com/.test(lower)) tracking.push('Hotjar')
  if (/posthog/i.test(html)) tracking.push('PostHog')

  let cms: string | null = null
  if (/wp-content|wordpress/i.test(html)) cms = 'WordPress'
  else if (/cdn\.shopify\.com/i.test(html)) cms = 'Shopify'
  else if (/squarespace/i.test(html)) cms = 'Squarespace'
  else if (/wix\.com|wixstatic/i.test(html)) cms = 'Wix'
  else if (/webflow/i.test(html)) cms = 'Webflow'
  else if (/godaddy|secureserver/i.test(html)) cms = 'GoDaddy'

  const schemaTypes: string[] = []
  for (const block of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const json = JSON.parse(block[1]!)
      collectTypes(json, schemaTypes)
    } catch {
      /* ignore broken JSON-LD */
    }
  }

  const phones = unique([
    ...telHrefs.map(formatTel),
    ...[...html.matchAll(/\+?1?[\s.-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g)].map((m) => m[0]),
  ]).slice(0, 4)

  const emails = unique(
    [...html.matchAll(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g)].map((m) => m[0])
  )
    .filter((e) => !/example\.com|sentry|wixpress|cloudflare/i.test(e))
    .slice(0, 4)

  const viewport = attr(html, 'name', 'viewport', 'content')
  const viewportOk = Boolean(viewport && /width\s*=\s*device-width/i.test(viewport))

  const ctaRe = /<(a|button)[^>]{0,200}>([^<]{0,80})<\/\1>/gi
  let hasClearCta = false
  let match: RegExpExecArray | null
  while ((match = ctaRe.exec(html.slice(0, 20_000)))) {
    const label = stripTags(match[2] ?? '').toLowerCase()
    if (/(call|book|quote|schedule|get started|contact|free estimate)/i.test(label)) {
      hasClearCta = true
      break
    }
  }

  const { cityGuess, stateGuess, addressGuess } = guessPlace(html)

  return {
    htmlAvailable,
    finalUrl,
    title: clean(title || ogTitle),
    h1: clean(h1),
    businessNameGuess: clean(ogTitle || title)?.replace(/\s*[|\-–].*$/, '') ?? null,
    phones,
    emails,
    addressGuess,
    cityGuess,
    stateGuess,
    hasTelLink: telHrefs.length > 0,
    telInHeader,
    hasForm,
    hasBookingWidget: bookingRe.test(html),
    chatVendors,
    hasClearCta,
    viewportOk,
    schemaTypes: unique(schemaTypes),
    tracking: unique(tracking),
    cms,
    logoUrl: absolutize(logo, origin),
    ogImageUrl: absolutize(ogImage, origin),
    themeColor,
    sslValid,
    httpsRedirect,
    fetchedAt: now,
  }
}

function normalizeHttps(url: string): string {
  const trimmed = url.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed.replace(/^https?:\/\//i, 'https://')
  if (/^[a-z][a-z\d+.-]*:/i.test(trimmed)) return trimmed
  return `https://${trimmed.replace(/^\/\//, '')}`
}

function originOf(url: string): string {
  try {
    return new URL(url).origin
  } catch {
    return url
  }
}

function attr(html: string, attrName: string, attrVal: string, want: string): string | null {
  const re = new RegExp(
    `<[^>]+${attrName}=["']${attrVal}["'][^>]*${want}=["']([^"']+)["'][^>]*>|<[^>]+${want}=["']([^"']+)["'][^>]*${attrName}=["']${attrVal}["'][^>]*>`,
    'i'
  )
  const m = html.match(re)
  return m?.[1] || m?.[2] || null
}

function textBetween(html: string, re: RegExp): string | null {
  const m = html.match(re)
  return m ? stripTags(m[1] ?? '') : null
}

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function clean(s: string | null | undefined): string | null {
  if (!s) return null
  const t = stripTags(s)
  return t.length ? t : null
}

function unique(items: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of items) {
    const key = item.trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(item.trim())
  }
  return out
}

function formatTel(href: string): string {
  return href.replace(/^tel:/i, '')
}

function absolutize(url: string | null, origin: string): string | null {
  if (!url) return null
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url
  if (url.startsWith('//')) return `https:${url}`
  try {
    return new URL(url, origin).href
  } catch {
    return url
  }
}

function collectTypes(node: unknown, into: string[]): void {
  if (!node) return
  if (Array.isArray(node)) {
    node.forEach((n) => collectTypes(n, into))
    return
  }
  if (typeof node !== 'object') return
  const obj = node as Record<string, unknown>
  const t = obj['@type']
  if (typeof t === 'string') into.push(t)
  if (Array.isArray(t)) t.forEach((x) => typeof x === 'string' && into.push(x))
  if (obj['@graph']) collectTypes(obj['@graph'], into)
}

function guessPlace(html: string): {
  cityGuess: string | null
  stateGuess: string | null
  addressGuess: string | null
} {
  const text = stripTags(html).slice(0, 20_000)
  const m = text.match(
    /\b([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?),\s*([A-Z]{2})\s+\d{5}\b/
  )
  if (m) {
    return { cityGuess: m[1]!, stateGuess: m[2]!, addressGuess: m[0]! }
  }
  const m2 = text.match(/\b([A-Z][a-zA-Z]+),\s*(Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\b/)
  if (m2) {
    return { cityGuess: m2[1]!, stateGuess: m2[2]!, addressGuess: m2[0]! }
  }
  return { cityGuess: null, stateGuess: null, addressGuess: null }
}
