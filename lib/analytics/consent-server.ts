import { cookies, headers } from 'next/headers'
import { OPTIONAL_TRACKING_COOKIE } from '@/lib/analytics/consent'

export async function requestHasOptionalTrackingConsent(): Promise<boolean> {
  try {
    if ((await headers()).get('sec-gpc') === '1') return false
    return (await cookies()).get(OPTIONAL_TRACKING_COOKIE)?.value === 'granted'
  } catch {
    return false
  }
}
