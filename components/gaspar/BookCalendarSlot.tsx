import { Suspense } from 'react'
import { LAUNCH_CALL_URL, launchCallEmbedUrl } from '@/lib/marketing/urls'

const EMBED = launchCallEmbedUrl(LAUNCH_CALL_URL)

const iframeStyle = { width: '100%', height: 640, border: 0 } as const

function StaticCalendar() {
  return (
    <iframe
      src={EMBED}
      title="Fix My Leaks with Jason calendar"
      style={iframeStyle}
      loading="lazy"
    />
  )
}

/** Prefill iframe only when Gaspar is compiled in; otherwise the original static embed. */
export async function BookCalendarSlot() {
  if (process.env.NEXT_PUBLIC_GASPAR_ENABLED !== 'true') {
    return <StaticCalendar />
  }
  const { BookCalendar } = await import('./BookCalendar')
  return (
    <Suspense fallback={<StaticCalendar />}>
      <BookCalendar />
    </Suspense>
  )
}
