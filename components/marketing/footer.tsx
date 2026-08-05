import Link from 'next/link'
import { Logo } from './logo'

const BOOK_HREF = process.env.NEXT_PUBLIC_LAUNCH_CALL_URL || '/book'

export function Footer() {
  return (
    <footer
      style={{
        borderTop: '1.5px solid var(--sg-ink)',
        background: 'var(--sg-dark)',
        color: '#f5f0e3',
        marginTop: 0,
      }}
    >
      <div className="sg-inner" style={{ paddingTop: 48, paddingBottom: 48 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(clamp(25%, calc((900px - 100vw) * 999), 100%), 1fr))',
            gap: 32,
          }}
        >
          <div>
            <Logo inverted />
            <p style={{ marginTop: 16, maxWidth: 320, color: '#c9c4d4', fontSize: 14, lineHeight: 1.55 }}>
              Job capture for money trades. Tampa &amp; San Francisco. Missed calls become booked jobs —
              live in 72 business hours.
            </p>
          </div>
          <div>
            <div className="sg-eyebrow" style={{ color: '#c9c4d4', fontSize: 11, marginBottom: 12 }}>
              Paths
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
              <Link href="/scorecard" style={{ color: '#f5f0e3', textDecoration: 'none' }}>
                Job Leak Scorecard
              </Link>
              <Link href="/pricing" style={{ color: '#f5f0e3', textDecoration: 'none' }}>
                Pricing
              </Link>
              <Link href={BOOK_HREF} style={{ color: '#f5f0e3', textDecoration: 'none' }}>
                Book Launch Call
              </Link>
            </div>
          </div>
          <div>
            <div className="sg-eyebrow" style={{ color: '#c9c4d4', fontSize: 11, marginBottom: 12 }}>
              Ops
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: '#c9c4d4' }}>
              <span>Capacity: 4 installs / week</span>
              <span>Client OS: GoHighLevel (yours)</span>
              <a href="mailto:hello@serviceghost.ai" style={{ color: '#f5f0e3', textDecoration: 'none' }}>
                hello@serviceghost.ai
              </a>
            </div>
          </div>
        </div>
        <div
          className="sg-footer-bottom"
          style={{
            marginTop: 40,
            paddingTop: 20,
            borderTop: '1px solid #3a3550',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: 12,
            color: '#9a94a8',
            fontFamily: 'var(--sg-font-mono)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          <span>© {new Date().getFullYear()} Service Ghost</span>
          <span>Not a SaaS seat. Not an agency retainer.</span>
        </div>
      </div>
    </footer>
  )
}
