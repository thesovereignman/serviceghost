import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { ScorecardForm } from './scorecard-form'

export const metadata = {
  title: 'Job Leak Scorecard',
  description:
    'Free one-page grade of your site and capture leaks. Back within a day. Soft path to a Launch Call.',
}

const BOOK = process.env.NEXT_PUBLIC_LAUNCH_CALL_URL || '/book'

export default function ScorecardPage() {
  return (
    <>
      <Nav />
      <section style={{ padding: '64px 0 80px' }}>
        <div
          className="sg-inner"
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(clamp(50%, calc((900px - 100vw) * 999), 100%), 1fr))',
            gap: 40,
            alignItems: 'start',
          }}
        >
          <div>
            <p className="sg-eyebrow" style={{ color: 'var(--sg-madder)', fontSize: 11, marginBottom: 14 }}>
              Free wedge · never an “audit”
            </p>
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', margin: '0 0 16px' }}>
              Job Leak Scorecard
            </h1>
            <p style={{ fontSize: 17, color: 'var(--sg-ink-2)', maxWidth: 440, marginBottom: 24 }}>
              Send your URL. Get a one-page mobile/site grade plus 3–5 fixes — human-read, within a day.
              Then book a Launch Call if you want the fix installed.
            </p>
            <ul style={{ margin: '0 0 28px', paddingLeft: 18, color: 'var(--sg-ink-2)', maxWidth: 420 }}>
              <li>Mobile capture &amp; forms</li>
              <li>Click-to-call / after-hours path</li>
              <li>Follow-up gaps on estimates</li>
            </ul>
            <p style={{ fontSize: 14, color: 'var(--sg-ink-2)' }}>
              Already know you need the install?{' '}
              <Link href={BOOK} style={{ color: 'var(--sg-ink)' }}>
                Book a Launch Call →
              </Link>
            </p>
          </div>
          <ScorecardForm />
        </div>
      </section>
      <Footer />
    </>
  )
}
