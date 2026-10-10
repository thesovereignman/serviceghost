import { LAUNCH_CALL_URL, launchCallEmbedUrl } from '@/lib/marketing/urls'

/** GHL iframe / `/book` query keys used by PR 81's closing-flow prefill. */
export const BOOKING_PREFILL_KEYS = {
  firstName: 'first_name',
  email: 'email',
  phone: 'phone',
  trade: 'trade',
  website: 'website',
} as const

export type BookingPrefill = {
  firstName?: string | null
  email?: string | null
  phone?: string | null
  trade?: string | null
  website?: string | null
}

function firstNameFromFullName(name: string): string {
  return name.trim().split(/\s+/)[0] || name.trim()
}

/**
 * Path + query for the post-scorecard booking redirect.
 * Relative so server actions can `redirect()` without depending on SITE_URL.
 */
export function buildBookingRedirectUrl(input: {
  name: string
  email: string
  phone: string
  trade: string
  website?: string
}): string {
  const params = new URLSearchParams()
  const first = firstNameFromFullName(input.name)
  if (first) params.set(BOOKING_PREFILL_KEYS.firstName, first)
  if (input.email) params.set(BOOKING_PREFILL_KEYS.email, input.email)
  if (input.phone) params.set(BOOKING_PREFILL_KEYS.phone, input.phone)
  if (input.trade) params.set(BOOKING_PREFILL_KEYS.trade, input.trade)
  if (input.website) params.set(BOOKING_PREFILL_KEYS.website, input.website)
  const q = params.toString()
  return q ? `/book?${q}` : '/book'
}

export function readBookingPrefill(
  searchParams: Record<string, string | string[] | undefined>
): BookingPrefill {
  const one = (key: string) => {
    const v = searchParams[key]
    if (Array.isArray(v)) return v[0] || undefined
    return v || undefined
  }
  return {
    firstName: one(BOOKING_PREFILL_KEYS.firstName),
    email: one(BOOKING_PREFILL_KEYS.email),
    phone: one(BOOKING_PREFILL_KEYS.phone),
    trade: one(BOOKING_PREFILL_KEYS.trade),
    website: one(BOOKING_PREFILL_KEYS.website),
  }
}

/** Calendar embed src with GHL-recognized prefill keys copied onto the widget URL. */
export function launchCallEmbedUrlWithPrefill(
  prefill: BookingPrefill,
  base = LAUNCH_CALL_URL
): string {
  const embed = launchCallEmbedUrl(base)
  try {
    const u = new URL(embed)
    if (prefill.firstName) u.searchParams.set(BOOKING_PREFILL_KEYS.firstName, prefill.firstName)
    if (prefill.email) u.searchParams.set(BOOKING_PREFILL_KEYS.email, prefill.email)
    if (prefill.phone) u.searchParams.set(BOOKING_PREFILL_KEYS.phone, prefill.phone)
    if (prefill.trade) u.searchParams.set(BOOKING_PREFILL_KEYS.trade, prefill.trade)
    if (prefill.website) u.searchParams.set(BOOKING_PREFILL_KEYS.website, prefill.website)
    return u.toString()
  } catch {
    return embed
  }
}
