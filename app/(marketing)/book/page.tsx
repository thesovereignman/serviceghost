import Link from 'next/link'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'

export const metadata = {
  title: 'Book a Launch Call',
  description: '15–20 minute Launch Call for Job Capture. Tampa & San Francisco money trades.',
}

const BOOK = process.env.NEXT_PUBLIC_LAUNCH_CALL_URL

export default function BookPage() {
  return (
    <div className="sg-rail">
      <NavLanding />
      <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 96, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div style={{ maxWidth: 720 }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            Primary CTA
          </div>
          <h1
            style={{
              fontSize: 'clamp(36px, 5vw, 52px)',
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              margin: '0 0 16px',
            }}
          >
            Book a Launch Call
          </h1>
          <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 520 }}>
            15–20 minutes. Pick Job Capture Launch, Website Launch, or Ghost Agent. Capacity: 4 installs / week.
          </p>

          {BOOK ? (
            <div className="sg-panel" style={{ minHeight: 640 }}>
              <iframe
                src={BOOK}
                title="Launch Call calendar"
                style={{ width: '100%', height: 640, border: 0 }}
              />
            </div>
          ) : (
            <div className="sg-panel" style={{ padding: 28 }}>
              <p style={{ margin: '0 0 16px', color: 'var(--sg-muted)' }}>
                Calendar embed not configured yet. Email to book, or start with an Assessment.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href="mailto:hello@serviceghost.ai?subject=Launch%20Call"
                  className="sg-btn sg-btn-primary"
                  style={{ padding: '14px 22px' }}
                >
                  Email to book
                </a>
                <Link href="/assessment" className="sg-btn sg-btn-ghost" style={{ padding: '14px 22px' }}>
                  Get Assessment
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
      <FooterLanding />
    </div>
  )
}
