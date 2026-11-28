import { redirect } from 'next/navigation'
import { BookCopy } from '@/components/daylight/content/book'
import { GhlBookingListener } from './ghl-booking-listener'
import { pageMetadata } from '@/lib/seo/metadata'
import { readBookingPrefill } from '@/lib/marketing/booking'

export const metadata = pageMetadata({
  title: 'Fix My Leaks: Free 15-Minute Call',
  description:
    '15 minutes, no obligation. Tell us your trade, your monthly calls, and your lead spend, and Jason shows you where the jobs are leaking and what to fix first.',
  path: '/book',
  absolute: true,
})

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  // Old email links included an unused lead identifier that blocked optional
  // tracking. Remove it before rendering any scripts, preserving other inputs.
  if ('lid' in sp) {
    const params = new URLSearchParams()
    for (const [key, values] of Object.entries(sp)) {
      if (key === 'lid' || values === undefined) continue
      for (const value of Array.isArray(values) ? values : [values]) params.append(key, value)
    }
    redirect(params.size ? `/book?${params}` : '/book')
  }
  const prefill = readBookingPrefill(sp)
  return (
    <>
      <GhlBookingListener />
      <BookCopy prefill={prefill} />
    </>
  )
}
