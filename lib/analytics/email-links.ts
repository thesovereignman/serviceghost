export type EmailCampaign = 'teaser' | 'confirmation' | 'pathA'

const TRACKING: Record<EmailCampaign, { utm_campaign: string }> = {
  teaser: { utm_campaign: 'teaser' },
  confirmation: { utm_campaign: 'confirmation' },
  pathA: { utm_campaign: 'pathA' },
}

/** Append first-party UTM + optional `lid` without clobbering existing params. */
export function withEmailTracking(
  url: string,
  campaign: EmailCampaign,
  leadId?: string | null
): string {
  if (!url) return url
  let parsed: URL
  try {
    parsed = new URL(url, 'https://serviceghost.ai')
  } catch {
    return url
  }

  if (!parsed.searchParams.get('utm_source')) parsed.searchParams.set('utm_source', 'serviceghost')
  if (!parsed.searchParams.get('utm_medium')) parsed.searchParams.set('utm_medium', 'email')
  if (!parsed.searchParams.get('utm_campaign')) {
    parsed.searchParams.set('utm_campaign', TRACKING[campaign].utm_campaign)
  }
  // The public booking page does not consume a lead ID. Keep tagged email visits
  // measurable without exposing an identifier to third-party scripts.
  if (parsed.pathname === '/book' && ['serviceghost.ai', 'www.serviceghost.ai'].includes(parsed.hostname)) {
    parsed.searchParams.delete('lid')
  } else if (leadId && !parsed.searchParams.get('lid')) {
    parsed.searchParams.set('lid', leadId)
  }

  const isRelative = url.startsWith('/') && !url.startsWith('//')
  if (isRelative) return `${parsed.pathname}${parsed.search}${parsed.hash}`
  return parsed.toString()
}
