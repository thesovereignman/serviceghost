import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { LAUNCH_CALL_URL } from '@/lib/marketing/urls'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'APT Job Leak Scorecard',
  description:
    'Prepared for Richard Kerster. Parents type Soccer 5 1,600 times a month. They type aptspeed never. APT scored 42.',
  path: '/aptspeed-scorecard',
  noIndex: true,
})

const LEAKS = [
  {
    n: '01',
    door: 'Site',
    title: 'The homepage takes 15 seconds to show the hero',
    body: 'Parents shopping the $15 trial and summer camp on a phone bounce before the offer paints. The first load pulls about 75 MB — two raw videos plus a slideshow. Most of them never see the session.',
    fact: 'On a phone, the hero took 15.2 seconds to appear. A pass is 2.5 seconds.',
  },
  {
    n: '02',
    door: 'Ghost',
    title: 'After-practice calls go nowhere',
    body: 'Youth-sports demand spikes 5–9 pm. There is no chat, no missed-call text-back, and no hours on the homepage. The phone is an icon. Night inquiries sit until morning — if they sit at all.',
    fact: 'Parents who miss you book Soccer 5 or the academy down the road.',
  },
  {
    n: '03',
    door: 'Both',
    title: 'Three addresses, three booking doors',
    body: 'The footer says 4801 Johnson Road Suite 1. Setmore says Suite 2. Google Maps still routes to 4811 Lyons Technology. Camp is two Google Forms. “Book Online” leaves the site. Duplicate try-a-session pages split the $15 offer.',
    fact: 'Parents — and Google — do not know which door is real.',
  },
] as const

const SCORE_ROW = [
  ['Overall', '42', '/100'],
  ['Job Leak', '26', '/70'],
  ['Local', '16', '/30'],
] as const

export default function AptSpeedScorecardPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <NavSite />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Job Leak Scorecard · Coconut Creek marketplace · Richard Kerster
        </div>
        <h1
          style={{
            fontSize: 'clamp(34px, 5vw, 56px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 22px',
            maxWidth: '16ch',
          }}
        >
          Parents type Soccer&nbsp;5 1,600 times a month. They type aptspeed never.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 28px' }}>
          Google already picked a front door in your zip. Soccer&nbsp;5 — two miles away — has{' '}
          <strong style={{ color: 'var(--sg-ink)' }}>163 reviews</strong> and the branded search. D1 and My
          Speed Trainer own “speed and agility.” You show up{' '}
          <strong style={{ color: 'var(--sg-ink)' }}>14th</strong> for youth soccer training. When a parent
          does find APT, the homepage takes <strong style={{ color: 'var(--sg-ink)' }}>15 seconds</strong> to
          paint. The field is not the leak. The map is.
        </p>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 22,
            paddingTop: 18,
            borderTop: '1px solid var(--sg-rule)',
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 12,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--sg-muted)',
          }}
        >
          <span>aptspeed.com</span>
          <span>Athletes Performance Training</span>
          <span>Coconut Creek, FL</span>
          <span>Market pull 23 Aug 2026</span>
        </div>
      </section>

      <section
        className="sg-seam-grid"
        style={{
          borderBottom: '1.5px solid var(--sg-ink)',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(clamp(30%, calc((1260px - 100vw) * 999), 100%), 1fr))',
        }}
      >
        {SCORE_ROW.map(([label, score, max]) => (
          <div key={label} className="sg-seam-cell" style={{ padding: '28px 24px', background: 'var(--sg-paper)' }}>
            <div
              style={{
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 12,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--sg-muted)',
                marginBottom: 10,
              }}
            >
              {label}
            </div>
            <div style={{ fontSize: 'clamp(40px, 6vw, 56px)', lineHeight: 1, letterSpacing: '-0.03em' }}>
              {score}
              <span style={{ fontSize: 18, letterSpacing: 0, color: 'var(--sg-muted)' }}>{max}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 12 }}>
        <div
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 12,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--sg-muted)',
            marginBottom: 16,
          }}
        >
          What parents in this zip actually type
        </div>
        <p style={{ fontSize: 16, lineHeight: 1.6, maxWidth: '62ch', margin: '0 0 8px' }}>
          Google Ads search volume, United States, pulled 23 Aug 2026. Local pack ranks are Maps results
          centered on Coconut Creek.
        </p>
      </section>

      {(
        [
          ['soccer 5 coconut creek', 'Soccer 5 · 4.9 / 163', '1,600', false],
          ['weston fc', 'Club west of I-75', '1,900', false],
          ['inter miami academy', 'MLS pathway · 825 reviews', '1,300', false],
          ['raptors soccer academy', '#1 local pack', '320', false],
          ['coral springs soccer academy', 'CSSA · 4.6 / 73', '170', false],
          ['aptspeed', 'APT · 4.8 / 62', '0', true],
        ] as const
      ).map(([kw, who, vol, apt]) => (
        <div
          key={kw}
          style={{
            display: 'grid',
            gridTemplateColumns: '1.4fr 0.8fr 0.6fr',
            borderBottom: apt ? '1.5px solid var(--sg-ink)' : '1px solid var(--sg-rule)',
            background: apt ? '#f3e6d8' : undefined,
            fontSize: 14,
          }}
        >
          <span style={{ padding: '12px 16px' }}>{kw}</span>
          <span style={{ padding: '12px 16px', color: 'var(--sg-muted)' }}>{who}</span>
          <span style={{ padding: '12px 16px', fontWeight: 600 }}>{vol}</span>
        </div>
      ))}

      <section className="sg-pad" style={{ paddingTop: 40, paddingBottom: 20 }}>
        <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--sg-muted)', maxWidth: '62ch', margin: '0 0 16px' }}>
          On Maps, “youth soccer training” in Coconut Creek is Raptors, Brazil Academy, CSSA, then Soccer 5.
          APT is 14th. “Soccer academy” does not list you at all. “Speed and agility” is D1, then My Speed
          Trainer on Lyons Technology — your park — then South Florida Speed School. You are 7th.
        </p>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
          Three leaks, from the live homepage — not a guess. Coaching is not the problem. The front door is.
        </p>
      </section>

      {LEAKS.map((leak) => (
        <section
          key={leak.n}
          className="sg-pad"
          style={{ paddingTop: 8, paddingBottom: 40, borderBottom: '1px solid var(--sg-rule)' }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'baseline',
              marginBottom: 12,
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
            }}
          >
            <span style={{ color: 'var(--sg-madder)' }}>{leak.n}</span>
            <span>{leak.door}</span>
          </div>
          <h2
            style={{
              fontFamily: 'var(--sg-font-serif)',
              fontSize: 'clamp(24px, 3vw, 32px)',
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
              margin: '0 0 14px',
              maxWidth: '28ch',
            }}
          >
            {leak.title}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, maxWidth: '62ch', margin: '0 0 12px' }}>{leak.body}</p>
          <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--sg-muted)', maxWidth: '62ch', margin: 0 }}>
            {leak.fact}
          </p>
        </section>
      ))}

      <section
        className="sg-pad"
        style={{ paddingTop: 48, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 12,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--sg-muted)',
            marginBottom: 16,
          }}
        >
          What the phone actually did
        </div>
        <p style={{ fontSize: 16, lineHeight: 1.6, maxWidth: '62ch', margin: '0 0 16px' }}>
          We opened the real homepage in Chrome on 22 Aug 2026 — not a parked page, not a bot wall. On a
          phone it scored 60 for speed. The first meaningful picture took 15.2 seconds. The page transferred
          about 75 MB, led by a 49 MB team video. Reviews you already earned (67 Google reviews at 4.7) are
          not on the homepage.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.6, maxWidth: '62ch', margin: 0 }}>
          The $15 trial and the camp seats are good offers. The site is dropping the handoff.
        </p>
      </section>

      <section
        className="sg-split-2"
        style={{ borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div
          className="sg-pad"
          style={{ paddingTop: 56, paddingBottom: 56, borderRight: '1.5px solid var(--sg-rule)' }}
        >
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 12,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              marginBottom: 16,
            }}
          >
            What we would fix first
          </div>
          <p
            style={{
              fontFamily: 'var(--sg-font-serif)',
              fontSize: 'clamp(24px, 3vw, 32px)',
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
              margin: '0 0 16px',
              maxWidth: '20ch',
            }}
          >
            One address. One booking path. A page that loads.
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '48ch', margin: 0 }}>
            Then catch the after-practice call so the $15 eval still books at 8:40 pm. Coaches stay on the
            session. The front door stops leaking.
          </p>
        </div>
        <div className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, background: 'var(--sg-raised)' }}>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 12,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              borderBottom: '1.5px solid var(--sg-ink)',
              paddingBottom: 10,
              marginBottom: 4,
            }}
          >
            If you want the door fixed
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 14 }}>
            {(
              [
                ['Website Launch — the page, the NAP, one booking path', '$1,997'],
                ['Ghost Agent — missed-call text-back after practice', '$997 + $497/mo'],
              ] as const
            ).map(([a, b], i) => (
              <div
                key={a}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 16,
                  padding: '15px 0',
                  borderBottom: i === 0 ? '1px solid var(--sg-rule)' : undefined,
                }}
              >
                <span>{a}</span>
                <span style={{ whiteSpace: 'nowrap' }}>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sg-pad" style={{ paddingTop: 64, paddingBottom: 72 }}>
        <h2
          style={{
            fontSize: 'clamp(28px, 4vw, 40px)',
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            margin: '0 0 16px',
            maxWidth: '18ch',
          }}
        >
          The zip already voted. We fix the door.
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
          This page is private — not in Google, not in the sitemap. Share it with DJ if you want him in the
          room. Jason Rashidnia, Service Ghost.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <a href={LAUNCH_CALL_URL} className="sg-btn sg-btn-primary" style={{ padding: '14px 22px' }}>
            Book a walkthrough
          </a>
          <Link href="/book" className="sg-btn sg-btn-ghost" style={{ padding: '14px 22px' }}>
            Open the calendar on this site
          </Link>
        </div>
      </section>

      <FooterSite tagline="Private scorecard · aptspeed.com · not indexed." />
    </div>
  )
}
