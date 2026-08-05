import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { ContactForm } from '@/components/marketing/contact-form'

export const metadata = {
  title: 'Contact',
  description: 'Reach Service Ghost — Launch Call or Job Leak Scorecard for money trades.',
}

const BOOK = process.env.NEXT_PUBLIC_LAUNCH_CALL_URL || '/book'

export default function ContactPage() {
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
          }}
        >
          <div>
            <p className="sg-eyebrow" style={{ color: 'var(--sg-madder)', fontSize: 11, marginBottom: 14 }}>
              Contact
            </p>
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 48px)', margin: '0 0 16px' }}>Talk to Service Ghost</h1>
            <p style={{ color: 'var(--sg-ink-2)', maxWidth: 420, marginBottom: 24 }}>
              Prefer a calendar?{' '}
              <Link href={BOOK} style={{ color: 'var(--sg-ink)' }}>
                Book a Launch Call
              </Link>
              . Prefer the free wedge?{' '}
              <Link href="/scorecard" style={{ color: 'var(--sg-ink)' }}>
                Get a Scorecard
              </Link>
              .
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
      <Footer />
    </>
  )
}
