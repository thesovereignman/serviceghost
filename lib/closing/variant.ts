import {
  CLOSING_VARIANT_FREE,
  CLOSING_VARIANT_PAID,
  type ClosingVariant,
} from './copy'

export function normalizeClosingVariant(raw: unknown): ClosingVariant {
  if (raw === CLOSING_VARIANT_PAID) return CLOSING_VARIANT_PAID
  return CLOSING_VARIANT_FREE
}

export function stripeCallLinkOrFallback(
  stripeCallLink: string | null | undefined,
  bookingUrl: string,
  variant: ClosingVariant
): { url: string; variant: ClosingVariant; usedStripeCall: boolean } {
  if (variant !== CLOSING_VARIANT_PAID) {
    return { url: bookingUrl, variant: CLOSING_VARIANT_FREE, usedStripeCall: false }
  }
  if (!stripeCallLink) {
    return { url: bookingUrl, variant: CLOSING_VARIANT_FREE, usedStripeCall: false }
  }
  return { url: stripeCallLink, variant: CLOSING_VARIANT_PAID, usedStripeCall: true }
}

export function withStripeClientFields(
  baseUrl: string,
  input: { leadId?: string | null; email?: string | null }
): string {
  let url: URL
  try {
    url = new URL(baseUrl)
  } catch {
    return baseUrl
  }
  if (input.leadId) url.searchParams.set('client_reference_id', input.leadId)
  if (input.email) url.searchParams.set('prefilled_email', input.email)
  return url.toString()
}
