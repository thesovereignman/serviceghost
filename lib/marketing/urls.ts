/**
 * Public marketing URLs — Lightning path.
 * Env overrides win; defaults keep local/preview usable when Vercel env lags.
 */

export const LAUNCH_CALL_URL =
  process.env.NEXT_PUBLIC_LAUNCH_CALL_URL ||
  'https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi'

/** Ghost System setup (via Stripe if configured; no deposit required). */
export const STRIPE_CHECKOUT_URL =
  process.env.NEXT_PUBLIC_STRIPE_CHECKOUT_URL ||
  'https://buy.stripe.com/28E00k6sebmo19Q8Z633W00'

/** Job Leak Score → paid deep-dive option (if configured). */
export const STRIPE_ASSESSMENT_URL =
  process.env.NEXT_PUBLIC_STRIPE_ASSESSMENT_URL ||
  'https://buy.stripe.com/5kQ9AUg2O624aKq1wE33W01'

/**
 * Public business line. Env override wins; default is the founder's
 * published business number so call CTAs work without extra config.
 */
export const SUPPORT_PHONE_RAW = process.env.NEXT_PUBLIC_SUPPORT_PHONE || '+17744467821'

/** tel: href derived from SUPPORT_PHONE_RAW (digits + leading + only). */
export const SUPPORT_PHONE_HREF = SUPPORT_PHONE_RAW
  ? `tel:${SUPPORT_PHONE_RAW.replace(/[^+\d]/g, '')}`
  : ''

/** Human-readable display form, e.g. (774) 446-7821. Falls back to raw. */
export const SUPPORT_PHONE_DISPLAY = formatPhoneDisplay(SUPPORT_PHONE_RAW)

function formatPhoneDisplay(raw: string): string {
  const m = raw.replace(/\D/g, '').match(/^1(\d{3})(\d{3})(\d{4})$/)
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : raw
}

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
