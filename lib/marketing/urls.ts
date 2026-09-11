/**
 * Public marketing URLs — Lightning path.
 * Env overrides win; defaults keep local/preview usable when Vercel env lags.
 */

export const LAUNCH_CALL_URL =
  process.env.NEXT_PUBLIC_LAUNCH_CALL_URL ||
  'https://cal.com/coolestcompanyever/service-ghost'

/** Job Capture Launch — $2,498.50 deposit to start. */
export const STRIPE_CHECKOUT_URL =
  process.env.NEXT_PUBLIC_STRIPE_CHECKOUT_URL ||
  'https://buy.stripe.com/28E00k6sebmo19Q8Z633W00'

/** Job Leak Assessment — warm gate ($999). */
export const STRIPE_ASSESSMENT_URL =
  process.env.NEXT_PUBLIC_STRIPE_ASSESSMENT_URL ||
  'https://buy.stripe.com/5kQ9AUg2O624aKq1wE33W01'

/** Namecrawl Placement Sprint — $299. Empty until the Payment Link is created. */
export const STRIPE_NAMECRAWL_URL = process.env.NEXT_PUBLIC_STRIPE_NAMECRAWL_URL || ''

/** Cal.com embed src (same event; embed flag for iframe chrome). */
export function launchCallEmbedUrl(base = LAUNCH_CALL_URL, extraQuery = ''): string {
  try {
    const u = new URL(base)
    u.searchParams.set('embed', 'true')
    if (extraQuery) {
      const extra = new URLSearchParams(extraQuery)
      extra.forEach((value, key) => {
        if (value) u.searchParams.set(key, value)
      })
    }
    return u.toString()
  } catch {
    const join = base.includes('?') ? '&' : '?'
    return `${base}${join}embed=true${extraQuery ? `&${extraQuery}` : ''}`
  }
}
