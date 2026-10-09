import { Suspense } from 'react'
import Link from 'next/link'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'
import { noIndexMetadata } from '@/lib/seo/metadata'
import { LaunchCallBooked } from './launch-call-booked'

export const metadata = noIndexMetadata(
  'You are booked',
  'Thanks — your call with Jason is on the calendar.'
)

export default function BookConfirmedPage() {
  return (
    <div className="sg-rail">
      <NavLanding />
      <Suspense fallback={null}>
        <LaunchCallBooked />
      </Suspense>
      <section
        className="sg-pad"
        style={{ paddingTop: 72, paddingBottom: 96, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div style={{ maxWidth: 640 }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            Booked
          </div>
          <h1
            style={{
              fontSize: 'clamp(36px, 5vw, 52px)',
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              margin: '0 0 16px',
            }}
          >
            You&apos;re on Jason&apos;s calendar.
          </h1>
          <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 520 }}>
            Check your email for the time and the join link. If you need to move it, use the
            reschedule link in that message.
          </p>
          <p>
            <Link href="/" className="sg-btn sg-btn-primary">
              Back to Service Ghost
            </Link>
          </p>
        </div>
      </section>
      <FooterLanding />
    </div>
  )
}
