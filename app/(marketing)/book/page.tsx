import { BookCopy } from '@/components/daylight/content/book'
import { GhlBookingListener } from './ghl-booking-listener'
import { pageMetadata } from '@/lib/seo/metadata'
import { readBookingPrefill } from '@/lib/marketing/booking'

export const metadata = pageMetadata({
  title: 'Fix My Leaks with Jason: Free 15-Minute Call',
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
  const prefill = readBookingPrefill(sp)
  return (
    <>
      <GhlBookingListener />
      <BookCopy prefill={prefill} />
    </>
  )
}
