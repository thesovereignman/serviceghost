import { randomUUID } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { compactFirstTouch, type FirstTouchAttribution } from './first-touch'
import { paidPlatform } from './internal'

export type RevenueAttribution = {
  source: string
  medium: string | null
  campaign: string | null
  basis: string
}

export function acquisitionLabels(input: FirstTouchAttribution | null): RevenueAttribution | null {
  const touch = compactFirstTouch(input)
  if (!touch) return null
  if (touch.utm_source) {
    const platform = paidPlatform(touch.utm_source, touch.utm_medium)
    const campaignId =
      platform === 'meta' ? touch.utm_id : platform === 'google' ? touch.gad_campaignid : undefined
    return {
      source: touch.utm_source,
      medium: touch.utm_medium ?? null,
      campaign: campaignId ?? touch.utm_campaign ?? null,
      basis: 'tagged',
    }
  }
  if (touch.gclid) return { source: 'google', medium: 'cpc', campaign: null, basis: 'google_click_id' }
  if (!touch.referrer) return null
  const domain = new URL(touch.referrer).hostname.toLowerCase()
  if (!domain.includes('.') || /[^a-z0-9.-]/.test(domain) || /(?:^|\.)serviceghost\.(ai|co)$/.test(domain))
    return null
  // Send known search engines only. Never relay an arbitrary private referrer or URL.
  for (const [label, matcher] of [
    ['google', /^(?:www\.)?google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})$/],
    ['bing', /^(?:www\.)?bing\.com$/],
    ['duckduckgo', /^(?:www\.)?duckduckgo\.com$/],
    ['yahoo', /^(?:[a-z]{2}\.)?search\.yahoo\.com$/],
    ['brave', /^search\.brave\.com$/],
  ] as const) {
    if (matcher.test(domain))
      return { source: label, medium: 'organic', campaign: null, basis: 'search_referrer' }
  }
  return { source: 'referral', medium: 'referral', campaign: null, basis: 'external_referrer' }
}

export async function issueCheckoutReference(offer: string, touch: FirstTouchAttribution | null) {
  const labels = acquisitionLabels(touch)
  const acquiredAt = Date.parse(touch?.captured_at ?? '')
  const now = Date.now()
  if (!labels || !Number.isFinite(acquiredAt) || acquiredAt > now + 5000 || acquiredAt < now - 90 * 86400000)
    return null
  const { db } = await import('@/db')
  const id = randomUUID()
  await db.execute(sql`INSERT INTO sg_checkout_attribution (id, acquired_at, offer, source, medium, campaign, basis)
    VALUES (${id}, ${new Date(Math.min(now, acquiredAt)).toISOString()}, ${offer}, ${labels.source}, ${labels.medium}, ${labels.campaign}, ${labels.basis})`)
  return 'sg_' + id
}

export async function lookupCheckoutReference(ref: string | null, offer: string, sessionCreated: number) {
  if (!ref || !/^sg_[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(ref)) return null
  const { db } = await import('@/db')
  const rows =
    await db.execute<RevenueAttribution>(sql`SELECT source, medium, campaign, basis FROM sg_checkout_attribution
    WHERE id=${ref.slice(3)} AND offer=${offer}
      AND created_at <= to_timestamp(${sessionCreated + 5})
      AND acquired_at >= to_timestamp(${sessionCreated}) - interval '90 days'`)
  return rows[0] ?? null
}
