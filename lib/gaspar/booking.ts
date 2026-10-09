import { LAUNCH_CALL_URL, launchCallEmbedUrl } from '@/lib/marketing/urls'
import { BOOK_PATH } from '@/lib/gaspar/facts'

export type BookingPrefill = {
  name?: string | null
  firstName?: string | null
  lastName?: string | null
  email?: string | null
  phone?: string | null
}

function splitName(name?: string | null): { first: string; last: string } {
  const trimmed = (name ?? '').trim()
  if (!trimmed) return { first: '', last: '' }
  const [first, ...rest] = trimmed.split(/\s+/)
  return { first, last: rest.join(' ') }
}

function setIf(url: URL, key: string, value?: string | null) {
  const v = value?.trim()
  if (v) url.searchParams.set(key, v)
}

/**
 * GHL booking widgets accept first_name / last_name / email / phone / name
 * as query params. Empty values are omitted so a no-prefill URL stays identical
 * to launchCallEmbedUrl().
 */
export function launchCallEmbedUrlWithPrefill(
  base = LAUNCH_CALL_URL,
  prefill: BookingPrefill = {}
): string {
  const embed = launchCallEmbedUrl(base)
  const { first, last } = splitName(prefill.name)
  const firstName = prefill.firstName?.trim() || first
  const lastName = prefill.lastName?.trim() || last
  if (!firstName && !lastName && !prefill.email && !prefill.phone && !prefill.name) {
    return embed
  }
  try {
    const u = new URL(embed)
    setIf(u, 'first_name', firstName)
    setIf(u, 'last_name', lastName)
    setIf(u, 'name', prefill.name)
    setIf(u, 'email', prefill.email)
    setIf(u, 'phone', prefill.phone)
    return u.toString()
  } catch {
    return embed
  }
}

/** In-app /book URL with prefill query params for the widget + Pipecat tool. */
export function gasparBookUrl(prefill: BookingPrefill = {}, origin?: string): string {
  const path = BOOK_PATH
  const { first, last } = splitName(prefill.name)
  const params = new URLSearchParams()
  const firstName = prefill.firstName?.trim() || first
  const lastName = prefill.lastName?.trim() || last
  if (firstName) params.set('first_name', firstName)
  if (lastName) params.set('last_name', lastName)
  if (prefill.name?.trim()) params.set('name', prefill.name.trim())
  if (prefill.email?.trim()) params.set('email', prefill.email.trim())
  if (prefill.phone?.trim()) params.set('phone', prefill.phone.trim())
  const qs = params.toString()
  const relative = qs ? `${path}?${qs}` : path
  if (!origin) return relative
  return `${origin.replace(/\/$/, '')}${relative}`
}
