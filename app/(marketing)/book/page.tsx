import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'

export const metadata = {
  title: 'Book a Launch Call',
  description: '15–20 minute Launch Call for Job Capture. Tampa & San Francisco money trades.',
}

const BOOK = process.env.NEXT_PUBLIC_LAUNCH_CALL_URL

export default function BookPage() {
  return (
    <>
      <Nav />
      <section style={{ padding: '72px 0 96px' }}>
        <div className="sg-inner" style={{ maxWidth: 720 }}>
          <p className="sg-eyebrow" style={{ color: 'var(--sg-madder)', fontSize: 11, marginBottom: 14 }}>
            Primary CTA
          </p>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', margin: '0 0 16px' }}>Book a Launch Call</h1>
          <p style={{ fontSize: 17, color: 'var(--sg-ink-2)', marginBottom: 28, maxWidth: 520 }}>
            15–20 minutes. Pick Job Capture Launch, Website Launch, or Ghost Agent. Capacity: 4 installs /
            week.
          </p>

          {BOOK ? (
            <div style={{ border: '1.5px solid var(--sg-ink)', minHeight: 640, background: 'var(--sg-card)' }}>
              <iframe
                src={BOOK}
                title="Launch Call calendar"
                style={{ width: '100%', height: 640, border: 0 }}
              />
            </div>
          ) : (
            <div style={{ border: '1.5px solid var(--sg-ink)', padding: 28, background: 'var(--sg-card)' }}>
              <p style={{ margin: '0 0 16px', color: 'var(--sg-ink-2)' }}>
                Calendar embed not configured yet. Email to book, or start with a Scorecard.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href="mailto:hello@serviceghost.ai?subject=Launch%20Call"
                  className="sg-btn"
                  style={{
                    background: 'var(--sg-madder)',
                    color: '#f5f0e3',
                    border: '1.5px solid var(--sg-ink)',
                    padding: '14px 22px',
                    fontSize: 12,
                    textDecoration: 'none',
                    borderRadius: 0,
                  }}
                >
                  Email to book
                </a>
                <Link
                  href="/scorecard"
                  className="sg-btn"
                  style={{
                    background: 'transparent',
                    color: 'var(--sg-ink)',
                    border: '1.5px solid var(--sg-ink)',
                    padding: '14px 22px',
                    fontSize: 12,
                    textDecoration: 'none',
                    borderRadius: 0,
                  }}
                >
                  Get Scorecard
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </>
  )
}
