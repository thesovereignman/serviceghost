import type { HtmlEvidence } from './types'

const PARKED_PATTERNS = [
  /domain (is )?for sale/i,
  /buy this domain/i,
  /sedoparking/i,
  /afternic/i,
  /hugedomains/i,
  /parked free/i,
]

const AFTER_HOURS = /\b(24\/7|24 hour|after hours|after-hours|text us|text back|emergency service)\b/i
const BOOK_SCHEDULE = /\b(book now|schedule|get a quote|free estimate|request estimate|calendar)\b/i
const SERVICE_AREA = /\b(service area|we serve|serving|counties|metro|greater)\b/i

function extractPhone(html: string): string | null {
  const telMatch = html.match(/href=["']tel:([^"'?]+)/i)
  if (telMatch?.[1]) {
    const digits = telMatch[1].replace(/[^\d+]/g, '')
    if (digits.length >= 10) return telMatch[1].trim()
  }
  const text = html.replace(/<[^>]+>/g, ' ')
  const usMatch = text.match(
    /(?:\+1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/
  )
  if (usMatch) return usMatch[0].trim()
  return null
}

function normalizeUrl(input: string): string {
  const trimmed = input.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

async function fetchStatus(url: string, timeoutMs = 12000): Promise<{ status: number | null; finalUrl: string | null }> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'ServiceGhost-Scorecard/1.0 (+https://serviceghost.ai)' },
    })
    return { status: res.status, finalUrl: res.url }
  } catch {
    return { status: null, finalUrl: null }
  } finally {
    clearTimeout(timer)
  }
}

function extractTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  return m ? m[1].replace(/\s+/g, ' ').trim().slice(0, 200) : null
}

function extractMetaDescription(html: string): string | null {
  const m = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i
  ) ?? html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)
  return m ? m[1].trim().slice(0, 300) : null
}

function extractCanonical(html: string): string | null {
  const m = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)
  return m ? m[1].trim() : null
}

function extractLang(html: string): string | null {
  const m = html.match(/<html[^>]+lang=["']([^"']+)["']/i)
  return m ? m[1].trim() : null
}

export async function collectHtmlEvidence(websiteUrl: string): Promise<HtmlEvidence> {
  const url = normalizeUrl(websiteUrl)
  const base: HtmlEvidence = {
    url,
    httpStatus: null,
    finalUrl: null,
    htmlLength: 0,
    title: null,
    metaDescription: null,
    canonical: null,
    lang: null,
    h1Count: 0,
    telLinkCount: 0,
    formCount: 0,
    mailtoCount: 0,
    jsonLdCount: 0,
    parkedSignals: [],
    hasAfterHoursKeywords: false,
    hasBookScheduleKeywords: false,
    hasServiceAreaKeywords: false,
    robotsStatus: null,
    sitemapStatus: null,
    phone: null,
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'ServiceGhost-Scorecard/1.0 (+https://serviceghost.ai)' },
    })
    base.httpStatus = res.status
    base.finalUrl = res.url
    const html = await res.text()
    const slice = html.slice(0, 120000)
    base.htmlLength = slice.length

    base.title = extractTitle(slice)
    base.metaDescription = extractMetaDescription(slice)
    base.canonical = extractCanonical(slice)
    base.lang = extractLang(slice)
    base.h1Count = (slice.match(/<h1[\s>]/gi) ?? []).length
    base.telLinkCount = (slice.match(/href=["']tel:/gi) ?? []).length
    base.formCount = (slice.match(/<form[\s>]/gi) ?? []).length
    base.mailtoCount = (slice.match(/href=["']mailto:/gi) ?? []).length
    base.jsonLdCount = (slice.match(/application\/ld\+json/gi) ?? []).length

    for (const pattern of PARKED_PATTERNS) {
      if (pattern.test(slice)) base.parkedSignals.push(pattern.source)
    }

    const textSample = slice.replace(/<[^>]+>/g, ' ').slice(0, 50000)
    base.hasAfterHoursKeywords = AFTER_HOURS.test(textSample)
    base.hasBookScheduleKeywords = BOOK_SCHEDULE.test(textSample)
    base.hasServiceAreaKeywords = SERVICE_AREA.test(textSample)
    base.phone = extractPhone(slice)
  } catch (err) {
    base.error = err instanceof Error ? err.message : 'fetch failed'
  } finally {
    clearTimeout(timer)
  }

  try {
    const origin = new URL(base.finalUrl ?? url).origin
    const robots = await fetchStatus(`${origin}/robots.txt`, 8000)
    base.robotsStatus = robots.status
    const sitemap = await fetchStatus(`${origin}/sitemap.xml`, 8000)
    base.sitemapStatus = sitemap.status
  } catch {
    // optional
  }

  return base
}
