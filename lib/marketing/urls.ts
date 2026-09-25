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
