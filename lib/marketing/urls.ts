/**
 * Public marketing URLs — Lightning path.
 * Env overrides win; defaults keep local/preview usable when Vercel env lags.
 */

/** GHL calendar ID of the 15-minute Launch Call ("15 minutes with Jason"). */
export const LAUNCH_CALL_CALENDAR_ID = 'eoNaOAb4piFQtpRhoXsi'

export const LAUNCH_CALL_URL =
  process.env.NEXT_PUBLIC_LAUNCH_CALL_URL ||
  `https://api.leadconnectorhq.com/widget/booking/${LAUNCH_CALL_CALENDAR_ID}`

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

/**
 * The GHL calendar ID in a `/widget/booking/<id>` URL, or null. The same ID is
 * served on every allowed host, so calendars are compared by ID, never by
 * host. The slug form (`/widget/bookings/<slug>`) carries no checkable ID.
 */
export function ghlBookingCalendarId(value: string | URL | undefined | null): string | null {
  if (!value) return null
  try {
    const url = typeof value === 'string' ? new URL(value) : value
    return url.pathname.match(/^\/widget\/booking\/([A-Za-z0-9_-]+)\/?$/)?.[1] ?? null
  } catch {
    return null
  }
}

/**
 * The dedicated Growth Assessment calendar (founder decision D4), or null.
 * Enabled only after ASSESSMENT_CALENDAR_VERIFIED=true, only as an HTTPS
 * `/widget/booking/<id>` URL on an allowed host, only when <id> equals
 * SG_ASSESSMENT_GHL_CALENDAR_ID (so bookings match the webhook filter), and
 * never when <id> is the Launch Call calendar on any host. Returns the
 * normalized URL, which every caller compares against (never the raw env).
 */
export function getAssessmentCalendarUrl(env: NodeJS.ProcessEnv = process.env): string | null {
  if (env.ASSESSMENT_CALENDAR_VERIFIED !== 'true' || !env.ASSESSMENT_CALENDAR_URL) return null
  const expectedId = env.SG_ASSESSMENT_GHL_CALENDAR_ID
  if (!expectedId) return null
  try {
    const url = new URL(env.ASSESSMENT_CALENDAR_URL)
    if (url.protocol !== 'https:' || !ASSESSMENT_CALENDAR_HOSTS.includes(url.hostname) || url.username || url.password) return null
    const id = ghlBookingCalendarId(url)
    if (!id || id !== expectedId) return null
    const launchCallIds = [LAUNCH_CALL_CALENDAR_ID, ghlBookingCalendarId(LAUNCH_CALL_URL), ghlBookingCalendarId(env.NEXT_PUBLIC_LAUNCH_CALL_URL)]
    if (launchCallIds.includes(id)) return null
    return url.toString()
  } catch {
    return null
  }
}
