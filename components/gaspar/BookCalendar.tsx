'use client'

import { useSearchParams } from 'next/navigation'
import { launchCallEmbedUrlWithPrefill } from '@/lib/gaspar/booking'
import { LAUNCH_CALL_URL, launchCallEmbedUrl } from '@/lib/marketing/urls'

const FALLBACK = launchCallEmbedUrl(LAUNCH_CALL_URL)

/** Honors /book?name=&email=&phone= without forcing the server page off SSG. */
export function BookCalendar() {
  const q = useSearchParams()
  const embed = launchCallEmbedUrlWithPrefill(LAUNCH_CALL_URL, {
    name: q.get('name'),
    firstName: q.get('first_name'),
    lastName: q.get('last_name'),
    email: q.get('email'),
    phone: q.get('phone'),
  })
  return (
    <iframe
      src={embed || FALLBACK}
      title="Fix My Leaks with Jason calendar"
      style={{ width: '100%', height: 640, border: 0 }}
      loading="lazy"
    />
  )
}
