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

/**
 * Public support/call number. Set NEXT_PUBLIC_SUPPORT_PHONE to e.g. "+15551234567".
 * Empty by default: call CTAs render only when a number is configured, so we
 * never ship a fake or placeholder number.
 */
export const SUPPORT_PHONE_RAW = process.env.NEXT_PUBLIC_SUPPORT_PHONE || ''

/** tel: href derived from SUPPORT_PHONE_RAW (digits + leading + only). */
export const SUPPORT_PHONE_HREF = SUPPORT_PHONE_RAW
  ? `tel:${SUPPORT_PHONE_RAW.replace(/[^+\d]/g, '')}`
  : ''

/** Human-readable display form of the support number. */
export const SUPPORT_PHONE_DISPLAY = SUPPORT_PHONE_RAW

/** Calendar embed src. GHL and Cal.com both tolerate the embed query flag. */
export function launchCallEmbedUrl(base = LAUNCH_CALL_URL): string {
  try {
    const u = new URL(base)
    u.searchParams.set('embed', 'true')
    return u.toString()
  } catch {
    return `${base}${base.includes('?') ? '&' : '?'}embed=true`
  }
}
