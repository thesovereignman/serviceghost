/**
 * Public marketing URLs — Lightning path.
 * Env overrides win; defaults keep local/preview usable when Vercel env lags.
 */

export const LAUNCH_CALL_URL =
  process.env.NEXT_PUBLIC_LAUNCH_CALL_URL ||
  'https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi'

/** Job Capture Launch — 50% deposit ($2,498.50). */
export const STRIPE_CHECKOUT_URL =
  process.env.NEXT_PUBLIC_STRIPE_CHECKOUT_URL ||
  'https://buy.stripe.com/28E00k6sebmo19Q8Z633W00'

/** Job Leak Assessment — warm gate ($999). */
export const STRIPE_ASSESSMENT_URL =
  process.env.NEXT_PUBLIC_STRIPE_ASSESSMENT_URL ||
  'https://buy.stripe.com/5kQ9AUg2O624aKq1wE33W01'

/** Calendar embed src. GHL and Cal.com both tolerate the embed query flag.
 * `extraQuery` carries first-party attribution (UTMs, visitor id) to the booking form. */
export function launchCallEmbedUrl(base = LAUNCH_CALL_URL, extraQuery = ''): string {
  try {
    const u = new URL(base)
    u.searchParams.set('embed', 'true')
    if (extraQuery) {
      new URLSearchParams(extraQuery).forEach((value, key) => {
        if (value) u.searchParams.set(key, value)
      })
    }
    return u.toString()
  } catch {
    const join = base.includes('?') ? '&' : '?'
    return `${base}${join}embed=true${extraQuery ? `&${extraQuery}` : ''}`
  }
}

/**
 * Hosts allowed to serve the free 30-minute Growth Assessment calendar:
 * GHL's widget host and the branded GHL booking domain. Imported by the
 * intake readiness gate so the list is defined once.
 */
export const ASSESSMENT_CALENDAR_HOSTS: readonly string[] = ['api.leadconnectorhq.com', 'link.serviceghost.co']

function sameCalendar(a: URL, b: string): boolean {
  try {
    const other = new URL(b)
    const id = (url: URL) => url.pathname.replace(/\/+$/, '').split('/').pop() || ''
    return a.hostname === other.hostname && id(a) === id(other)
  } catch {
    return false
  }
}

/**
 * The dedicated Growth Assessment calendar (founder decision D4), or null.
 * Enabled only after ASSESSMENT_CALENDAR_VERIFIED=true, only on an allowed
 * HTTPS host, and never when it points at the Launch Call calendar. Returns
 * the normalized URL, which every caller compares against (never the raw env).
 */
export function getAssessmentCalendarUrl(env: NodeJS.ProcessEnv = process.env): string | null {
  if (env.ASSESSMENT_CALENDAR_VERIFIED !== 'true' || !env.ASSESSMENT_CALENDAR_URL) return null
  try {
    const url = new URL(env.ASSESSMENT_CALENDAR_URL)
    if (url.protocol !== 'https:' || !ASSESSMENT_CALENDAR_HOSTS.includes(url.hostname) || url.username || url.password) return null
    if (sameCalendar(url, LAUNCH_CALL_URL)) return null
    return url.toString()
  } catch {
    return null
  }
}
