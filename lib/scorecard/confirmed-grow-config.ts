import { createHash } from 'node:crypto'

/** The native routine receives its Authorization value exactly as issued.
 * Never forward it to another host or to the generic form-fill alert routine. */
export function growWebhookConfig() {
  const endpoint = process.env.SCORECARD_GROW_WEBHOOK_URL
  const authorization = process.env.SCORECARD_GROW_WEBHOOK_SECRET
  if (process.env.SCORECARD_GROW_ENABLED !== 'true') return null
  if (!endpoint || !authorization?.trim() || !process.env.CRON_SECRET || process.env.VERCEL_ENV === 'preview') return null
  try {
    const url = new URL(endpoint)
    if (url.origin !== 'https://api2.cursor.sh' || url.username || url.password ||
      url.search || url.hash || url.pathname === '/') return null
    const alertUrl = process.env.SCORECARD_FORM_ALERT_WEBHOOK_URL
    if (alertUrl && new URL(alertUrl).href === url.href) return null
    return { url: url.href, authorization }
  } catch {
    return null
  }
}

export function isConfirmedGrowDeliveryConfigured() {
  return growWebhookConfig() !== null
}

// The service forwards only a business origin. The bot performs passive public
// research; it receives neither contact credentials nor a customer email.
export function publicBusinessOrigin(value: string): string | null {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      url.search || url.hash || url.pathname !== '/') return null
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(url.hostname) ||
      /\.(?:localhost|local|internal|lan|test|invalid|onion|arpa)$/.test(url.hostname)) return null
    return url.origin
  } catch {
    return null
  }
}

export function confirmedGrowRecipientDigest(email: string): string {
  return createHash('sha256').update(email.trim().toLowerCase()).digest('hex')
}
