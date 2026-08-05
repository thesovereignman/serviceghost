import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'

export const metadata = {
  title: 'Job Capture for money trades',
  description:
    'Missed calls become booked jobs. Live lead-capture site in 72 business hours for roofing, HVAC, plumbing, and electrical.',
}

const BOOK = process.env.NEXT_PUBLIC_LAUNCH_CALL_URL || '/book'

const LEAKS = [
  {
    title: 'Missed and after-hours calls',
    body: 'You are on a roof, in an attic, or under a sink when the money call comes in. Voicemail fills up.',
  },
  {
    title: 'Dead or mobile-broken capture',
    body: 'The website still looks like 2018. Forms fail on phones. Leads never hit a calendar.',
  },
  {
    title: 'Estimates that go cold',
    body: 'Quotes sit without follow-up. The job dies while crews stay on the tools.',
  },
]

const INCLUDES = [
  {
    title: 'Live lead-capture site',
    body: 'Installed in your GoHighLevel — mobile-first, forms to CRM, calendar-ready — within 72 business hours.',
  },
  {
    title: 'Ghost on the phones',
    body: 'Missed calls, after-hours, and estimate follow-up route to a booking agent — best-fit voice stack per niche.',
  },
  {
    title: 'Client-owned GHL',
    body: 'Install + recipes + accountability — not software seats you cannot leave.',
  },
]

export default function HomePage() {
  return (
    <>
      <Nav />

      {/* Hero — brand first, one composition */}
      <section style={{ borderBottom: '1.5px solid var(--sg-ink)', padding: '72px 0 64px' }}>
        <div className="sg-inner">
          <p
            className="sg-display"
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              margin: '0 0 10px',
              color: 'var(--sg-ink)',
            }}
          >
            Service Ghost
          </p>
          <p className="sg-eyebrow" style={{ color: 'var(--sg-madder)', fontSize: 11, margin: '0 0 18px' }}>
            Job capture · Tampa &amp; San Francisco
          </p>
          <h1
            style={{
              fontSize: 'clamp(36px, 6.5vw, 64px)',
              maxWidth: 920,
              margin: '0 0 20px',
              color: 'var(--sg-ink)',
            }}
          >
            Missed calls become booked jobs. Live in 72 hours.
          </h1>
          <p
            style={{
              fontSize: 18,
              maxWidth: 540,
              margin: '0 0 32px',
              color: 'var(--sg-ink-2)',
              lineHeight: 1.55,
            }}
          >
            A lead-capture site in your GHL plus a Ghost on the phones — so roofing, HVAC, plumbing, and
            electrical owners stay on the tools.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link
              href={BOOK}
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
              Book Launch Call
            </Link>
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
      </section>

      {/* Problem */}
      <section style={{ borderBottom: '1.5px solid var(--sg-ink)', padding: '64px 0' }}>
        <div className="sg-inner">
          <p className="sg-eyebrow" style={{ fontSize: 11, color: 'var(--sg-ink-2)', marginBottom: 12 }}>
            The leak
          </p>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', maxWidth: 640, margin: '0 0 12px' }}>
            Jobs die on the phone and on a site that never converts.
          </h2>
          <p style={{ maxWidth: 520, color: 'var(--sg-ink-2)', marginBottom: 36 }}>
            Process targets — not invented customer metrics. Real proof ships when installs earn it.
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(clamp(33.333%, calc((900px - 100vw) * 999), 100%), 1fr))',
              gap: 0,
              border: '1.5px solid var(--sg-ink)',
            }}
          >
            {LEAKS.map((item, i) => (
              <div
                key={item.title}
                style={{
                  padding: 24,
                  borderLeft: i === 0 ? undefined : '1.5px solid var(--sg-ink)',
                  background: i === 1 ? 'var(--sg-card)' : 'var(--sg-bg)',
                }}
              >
                <div className="sg-mono" style={{ fontSize: 11, marginBottom: 10, color: 'var(--sg-ink-2)' }}>
                  0{i + 1}
                </div>
                <h3 style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 22, margin: '0 0 10px' }}>
                  {item.title}
                </h3>
                <p style={{ margin: 0, color: 'var(--sg-ink-2)', fontSize: 14 }}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Offer */}
      <section id="offer" style={{ borderBottom: '1.5px solid var(--sg-ink)', padding: '64px 0' }}>
        <div className="sg-inner">
          <p className="sg-eyebrow" style={{ fontSize: 11, color: 'var(--sg-madder)', marginBottom: 12 }}>
            Flagship · $4,997
          </p>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', maxWidth: 640, margin: '0 0 12px' }}>
            Job Capture Launch
          </h2>
          <p style={{ maxWidth: 540, color: 'var(--sg-ink-2)', marginBottom: 36 }}>
            Site live ≤72 business hours of intake + access — or we work free until it is. Capacity: 4
            installs per week.
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(clamp(33.333%, calc((900px - 100vw) * 999), 100%), 1fr))',
              gap: 0,
              border: '1.5px solid var(--sg-ink)',
            }}
          >
            {INCLUDES.map((item, i) => (
              <div
                key={item.title}
                style={{
                  padding: 24,
                  borderLeft: i === 0 ? undefined : '1.5px solid var(--sg-ink)',
                }}
              >
                <h3 style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 22, margin: '0 0 10px' }}>
                  {item.title}
                </h3>
                <p style={{ margin: 0, color: 'var(--sg-ink-2)', fontSize: 14 }}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How */}
      <section id="how" style={{ borderBottom: '1.5px solid var(--sg-ink)', padding: '64px 0' }}>
        <div className="sg-inner">
          <p className="sg-eyebrow" style={{ fontSize: 11, color: 'var(--sg-ink-2)', marginBottom: 12 }}>
            Path
          </p>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', margin: '0 0 36px' }}>How it works</h2>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column' }}>
            {[
              ['Scorecard', 'Send your URL. Get a one-page grade of what’s leaking — within a day.'],
              ['Launch Call', '15–20 min. Pick Job Capture, Website Launch, or Ghost Agent.'],
              ['Install', '50% deposit. Site live in ≤72 business hours. Ghost path wired.'],
            ].map(([title, body], i) => (
              <li
                key={title}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '88px 1fr',
                  gap: 20,
                  padding: '20px 0',
                  borderTop: i === 0 ? '1.5px solid var(--sg-ink)' : '1px solid var(--sg-line)',
                  borderBottom: i === 2 ? '1.5px solid var(--sg-ink)' : undefined,
                }}
              >
                <span className="sg-mono" style={{ fontSize: 12, color: 'var(--sg-ink-2)' }}>
                  Step 0{i + 1}
                </span>
                <div>
                  <div style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 24, marginBottom: 6 }}>
                    {title}
                  </div>
                  <p style={{ margin: 0, color: 'var(--sg-ink-2)', maxWidth: 520 }}>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Objections */}
      <section style={{ borderBottom: '1.5px solid var(--sg-ink)', padding: '64px 0' }}>
        <div className="sg-inner">
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', margin: '0 0 28px' }}>Straight answers</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0, border: '1.5px solid var(--sg-ink)' }}>
            {[
              [
                '“AI chatbots suck.”',
                'We’re not a toy chatbot. Booking agent path is niche-fit voice — explore best-of-market per trade, not a one-size script.',
              ],
              [
                '“I’ve been burned by agencies.”',
                'Not a 90-day rebrand. Job Capture is a 72-hour lead-capture install into your GHL plus phones covered. Written timeline.',
              ],
              [
                '“Too expensive.”',
                'Job Capture Launch is often covered by one recovered job ticket. Website Launch at $1,997 is the site-only path.',
              ],
            ].map(([q, a], i) => (
              <div
                key={q}
                style={{
                  padding: 24,
                  borderTop: i === 0 ? undefined : '1px solid var(--sg-line)',
                }}
              >
                <div style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 22, marginBottom: 8 }}>{q}</div>
                <p style={{ margin: 0, color: 'var(--sg-ink-2)', maxWidth: 640 }}>{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Close */}
      <section style={{ padding: '72px 0', background: 'var(--sg-dark)', color: '#f5f0e3' }}>
        <div className="sg-inner">
          <p className="sg-eyebrow" style={{ fontSize: 11, color: '#c9c4d4', marginBottom: 14 }}>
            Next
          </p>
          <h2 style={{ fontSize: 'clamp(32px, 5vw, 48px)', margin: '0 0 16px', color: '#f5f0e3' }}>
            Book the Launch Call.
          </h2>
          <p style={{ maxWidth: 480, color: '#c9c4d4', marginBottom: 28 }}>
            Free Job Leak Scorecard — or skip straight to a Launch Call. Capacity capped at 4 installs /
            week.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link
              href={BOOK}
              className="sg-btn"
              style={{
                background: 'var(--sg-madder)',
                color: '#f5f0e3',
                border: '1.5px solid #f5f0e3',
                padding: '14px 22px',
                fontSize: 12,
                textDecoration: 'none',
                borderRadius: 0,
              }}
            >
              Book Launch Call
            </Link>
            <Link
              href="/scorecard"
              className="sg-btn"
              style={{
                background: 'transparent',
                color: '#f5f0e3',
                border: '1.5px solid #f5f0e3',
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
      </section>

      <Footer />
    </>
  )
}
