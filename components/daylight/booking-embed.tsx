import { LAUNCH_CALL_URL } from '@/lib/marketing/urls'
import {
  launchCallEmbedUrlWithPrefill,
  type BookingPrefill,
} from '@/lib/marketing/booking'

export function BookingEmbed({ prefill = {} }: { prefill?: BookingPrefill }) {
  const src = launchCallEmbedUrlWithPrefill(prefill)
  return (
    <div>
      <iframe
        src={src}
        title="Fix My Leaks with Jason calendar"
        style={{ width: '100%', height: 640, border: 0, borderRadius: 12, background: 'var(--sg-card)' }}
        loading="lazy"
      />
      <p className="cap" style={{ marginTop: 10 }}>
        Calendar not loading?{' '}
        <a href={LAUNCH_CALL_URL} style={{ textDecoration: 'underline' }}>
          Open booking calendar
        </a>
      </p>
    </div>
  )
}
