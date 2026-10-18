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
        title="Fix My Leaks calendar"
        className="booking-frame"
        style={{
          display: 'block',
          width: '100%',
          height: 'var(--booking-h, 640px)',
          border: 0,
          borderRadius: 12,
          background: 'var(--sg-card)',
        }}
        loading="lazy"
      />
    </div>
  )
}
