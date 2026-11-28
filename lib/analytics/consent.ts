/** One affirmative preference for optional site analytics and advertising measurement. */
export const OPTIONAL_TRACKING_COOKIE = 'sg_optional_tracking'
export const OPTIONAL_TRACKING_MAX_AGE_DAYS = 180
export const CLIENT_REFERENCE_SESSION_KEY = 'sg_client_reference_id'

export type OptionalTrackingConsent = 'granted' | 'denied' | null

export function readOptionalTrackingConsent(cookieHeader: string | null | undefined): OptionalTrackingConsent {
  const match = cookieHeader?.match(new RegExp(`(?:^|;\\s*)${OPTIONAL_TRACKING_COOKIE}=([^;]*)`))
  return match?.[1] === 'granted' || match?.[1] === 'denied' ? match[1] : null
}

export function hasOptionalTrackingConsent(cookieHeader: string | null | undefined): boolean {
  return readOptionalTrackingConsent(cookieHeader) === 'granted'
}

export function browserOptionalTrackingConsent(): OptionalTrackingConsent {
  if (typeof document === 'undefined') return null
  if (browserHasGlobalPrivacyControl()) return 'denied'
  return readOptionalTrackingConsent(document.cookie)
}

export function browserHasGlobalPrivacyControl(): boolean {
  return typeof navigator !== 'undefined'
    && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}

function expireCookie(name: string): void {
  document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`
}

/** A denial after a grant reloads to stop already loaded third-party scripts. */
export function setOptionalTrackingConsent(value: Exclude<OptionalTrackingConsent, null>): void {
  if (typeof document === 'undefined') return
  if (value === 'granted' && browserHasGlobalPrivacyControl()) return
  const previous = browserOptionalTrackingConsent()
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${OPTIONAL_TRACKING_COOKIE}=${value}; Max-Age=${OPTIONAL_TRACKING_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`
  if (value === 'denied') {
    expireCookie('sg_ft')
    try { window.sessionStorage.removeItem(CLIENT_REFERENCE_SESSION_KEY) } catch { /* Storage may be unavailable. */ }
    expireCookie('_fbp')
    expireCookie('_fbc')
  }
  window.dispatchEvent(new Event('sg:optional-tracking-changed'))
  if (previous === 'granted' && value === 'denied') location.reload()
}
