import { updateReportBookingLinks } from '@/lib/analytics/booking/calendar'

/**
 * Teaser and other raw report HTML outside the v3 route keep no optional analytics
 * besides the site GTM container.
 * Nov 4, 2026: Jason approved PostHog on v3 scorecard pages without a consent prompt
 * (GPC honored). Those responses use `scorecardV3ContentSecurityPolicy()` instead.
 */
const GTM_SCRIPT_SRC =
  'https://www.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com'
const GTM_CONNECT_SRC =
  'https://www.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com'

export const REPORT_CONTENT_SECURITY_POLICY =
  `script-src 'self' 'unsafe-inline' https://unpkg.com ${GTM_SCRIPT_SRC}; connect-src 'self' ${GTM_CONNECT_SRC}`

const DEFAULT_POSTHOG_HOST = 'https://us.i.posthog.com'

export function scorecardPostHogHost(): string {
  const raw = process.env.NEXT_PUBLIC_POSTHOG_HOST || DEFAULT_POSTHOG_HOST
  try {
    return new URL(raw).origin
  } catch {
    return DEFAULT_POSTHOG_HOST
  }
}

/** PostHog's static assets live on `<region>-assets.i.posthog.com` beside the ingest host. */
export function scorecardPostHogAssetsHost(host = scorecardPostHogHost()): string {
  const match = /^https:\/\/(us|eu)\.i\.posthog\.com$/.exec(host)
  return match ? `https://${match[1]}-assets.i.posthog.com` : host
}

/** v3 scorecard CSP: report hosts plus PostHog and the site GTM container. */
export function scorecardV3ContentSecurityPolicy(): string {
  const host = scorecardPostHogHost()
  const assets = scorecardPostHogAssetsHost(host)
  const origins = Array.from(new Set([host, assets])).join(' ')
  return `script-src 'self' 'unsafe-inline' https://unpkg.com ${origins} ${GTM_SCRIPT_SRC}; connect-src 'self' ${origins} ${GTM_CONNECT_SRC}; worker-src 'self' blob:`
}

/** Older saved reports may contain the former inline PostHog bootstrap; remove it before injecting the current one. */
export function stripLegacyReportAnalytics(html: string): string {
  return updateReportBookingLinks(html).replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, (script) => {
    if (/data-sg-scorecard-analytics/.test(script)) return script
    return /\b(?:window\.)?posthog\b/i.test(script)
      || /(?:us\.i\.posthog\.com|eu\.i\.posthog\.com)\//i.test(script)
      ? ''
      : script
  })
}
