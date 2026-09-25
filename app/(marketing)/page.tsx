import Link from 'next/link'
import dynamic from 'next/dynamic'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { AssessmentIntakeForm } from '@/components/assessment/intake-form'
import { isAssessmentIntakeReady } from '@/lib/assessment/abuse'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import {
  FLAGSHIP_OFFERS,
  graphSchema,
  organizationSchema,
  serviceSchema,
  websiteSchema,
} from '@/lib/seo/jsonld'
import { MONEY, OFFER } from '@/lib/commerce/offer'

/** Keep hero LCP on brand + headline — load the scan form after first paint. */
const HeroScanForm = dynamic(
  () =>
    import('@/components/marketing/hero-scan-form').then((m) => m.HeroScanForm),
  {
    loading: () => (
      <div
        style={{
          minHeight: 160,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--sg-muted)',
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 12,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        Loading scan…
      </div>
    ),
  }
)

export const metadata = pageMetadata({
  title: 'Job Capture for money trades',
  description:
    'Missed calls become booked jobs. Live lead-capture site in 72 business hours for roofing, HVAC, plumbing, and electrical.',
  path: '/',
})

const BOOK = '/book'

const homeJsonLd = graphSchema(
  organizationSchema(),
  websiteSchema(),
  serviceSchema({
    name: 'Job Capture for money trades',
    description:
      'Missed calls become booked jobs. Live lead-capture website you own plus Ghost phone coverage for roofing, HVAC, plumbing, and electrical — across the US.',
    url: '/',
    offers: FLAGSHIP_OFFERS,
  })
)

export default function HomePage() {
  // B5: choose the intake at the page. Until every SG_ASSESSMENT_* gate passes,
  // the homepage keeps main's live forms and copy (D3 keeps this homepage).
  const intakeReady = isAssessmentIntakeReady()
  const remindersEnabled = process.env.SG_ASSESSMENT_REMINDERS_ENABLED === 'true'
  return (
    <div className="sg-rail">
      <JsonLd data={homeJsonLd} />
      <NavLanding />
      <main id="content">
        {/* Hero */}
        <section
          className="sg-pad"
          style={{
            paddingTop: 84,
            paddingBottom: 'clamp(20px, 4.5vw, 76px)',
            borderBottom: '1.5px solid var(--sg-ink)',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <GhostMark size={28} />
          </div>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            Job capture for money trades · Across the US
          </div>
          <h1
            style={{
              fontSize: 'clamp(38px, 5.7vw, 64px)',
              lineHeight: 1.03,
              letterSpacing: '-0.02em',
              margin: '0 auto 20px',
              maxWidth: '20ch',
              textWrap: 'balance',
            }}
          >
            Missed calls become booked jobs. Live in 72 hours.
          </h1>
          <p
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: 'var(--sg-muted)',
              maxWidth: '48ch',
              margin: '0 auto 34px',
            }}
          >
            A lead-capture website plus a Ghost on the phones — so roofing, HVAC, plumbing, and
            electrical owners stay on the tools.
          </p>
          <div className="sg-panel" style={{ padding: 24, textAlign: 'left', maxWidth: 760, margin: '0 auto' }}>
            <HeroScanForm intakeReady={intakeReady} remindersEnabled={remindersEnabled} />
          </div>
        </section>

        {/* The leak */}
        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20, letterSpacing: '0.12em' }}>
            The leak
          </div>
          <h2
            style={{
              fontSize: 'clamp(27px, 3.4vw, 38px)',
              lineHeight: 1.08,
              letterSpacing: '-0.015em',
              margin: '0 0 18px',
              maxWidth: '24ch',
            }}
          >
            Jobs die on the phone and on a site that never converts.
          </h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 34px' }}>
            You&apos;re on a roof, in an attic, or under a sink when the money call comes in. Voicemail fills
            up. The website still looks like 2018. Estimates sit cold in the inbox.
          </p>
          <div style={{ maxWidth: 640 }}>
            {[
              'Missed and after-hours calls.',
              'Dead or mobile-broken capture site.',
              'Estimates that never get a follow-up.',
            ].map((t, i) => (
              <div
                key={t}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 16,
                  padding: '14px 0',
                  borderTop: '1px solid var(--sg-rule)',
                  borderBottom: i === 2 ? '1px solid var(--sg-rule)' : undefined,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 11,
                    letterSpacing: '0.1em',
                    color: 'var(--sg-muted)',
                  }}
                >
                  0{i + 1}
                </span>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{t}</p>
              </div>
            ))}
          </div>
        </section>

        {/* The mechanism */}
        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            The mechanism
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 30px' }}>Job Capture Launch.</h2>
          <div className="sg-panel" style={{ maxWidth: 760 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                padding: '13px 22px',
                borderBottom: '1px solid var(--sg-rule)',
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--sg-muted)',
              }}
            >
              <span>What you get</span>
              <span>In 72h +</span>
            </div>
            {(
              [
                [
                  'Live capture site',
                  'Built for your business — mobile-first, forms to CRM, calendar-ready — within 72 business hours.',
                  'Live',
                ],
                [
                  'Ghost on the phones',
                  'Missed calls, after-hours, and estimate follow-up route to a booking agent — best-fit voice stack per niche, not a one-size chatbot toy.',
                  'Covered',
                ],
                [
                  'You own the account',
                  "Your account, your customer data. Setup + support + accountability — not software seats you can't leave.",
                  'Yours',
                ],
              ] as const
            ).map(([title, body, tag], i, arr) => (
              <div
                key={title}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px 16px',
                  alignItems: 'baseline',
                  padding: '16px 22px',
                  borderBottom: i < arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
                }}
              >
                <span style={{ flex: '0 0 210px', fontSize: 14.5, fontWeight: 600 }}>{title}</span>
                <span style={{ flex: '1 1 260px', fontSize: 13.5, lineHeight: 1.55, color: 'var(--sg-muted)' }}>
                  {body}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--sg-muted)',
                    textAlign: 'right',
                    flex: '0 0 96px',
                  }}
                >
                  {tag}
                </span>
              </div>
            ))}
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              marginTop: 16,
            }}
          >
            Site live ≤72 business hours of intake + access — or we work free until it is.
          </div>
        </section>

        {/* Outcomes */}
        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            The outcomes · when true
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 30px' }}>What recovery looks like.</h2>
          <div className="sg-seam-grid sg-outcomes">
            {(
              [
                ['Hours to live', '≤72', 'Business hours'],
                ['Installs / week', '4', 'Real capacity'],
                ['Deposit to start', '50%', 'Balance on live'],
                ['Grand Slam', '$4,997', 'Job Capture'],
              ] as const
            ).map(([a, b, c]) => (
              <div key={a} className="sg-seam-cell">
                <div
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--sg-muted)',
                  }}
                >
                  {a}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontVariantNumeric: 'tabular-nums',
                    fontSize: 30,
                    lineHeight: 1,
                    margin: '10px 0 6px',
                  }}
                >
                  {b}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--sg-muted)',
                  }}
                >
                  {c}
                </div>
              </div>
            ))}
          </div>
          <div
            className="sg-split-2"
            style={{ gap: 16, marginTop: 16 }}
          >
            <SamplePath />
            <SampleWho />
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              marginTop: 16,
            }}
          >
            Process targets — not invented customer metrics. Real proof ships when installs earn it.
          </div>
        </section>

        {/* Wedge */}
        <section
          id="scan"
          className="sg-pad"
          style={{
            paddingTop: 72,
            paddingBottom: 72,
            borderBottom: '1.5px solid var(--sg-ink)',
            scrollMarginTop: 84,
          }}
        >
          <div style={{ maxWidth: 760 }}>
            <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
              Free {OFFER.scorecard.publicName}
            </div>
            <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 18px' }}>
              See what to fix first.
            </h2>
            {intakeReady ? (
              <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 30px' }}>
                Start with what your website shows: a private scorecard of the checks we could verify, with the
                evidence and any unknowns. Then book a free 30-minute {OFFER.scorecard.explanatoryName} for a
                reviewed 30-day action plan.
              </p>
            ) : (
              <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 30px' }}>
                The ghost reads your site and sends a short, real teardown — mobile capture gaps, missed-call
                paths, form friction, estimate follow-up holes — and the three highest-leverage fixes. A person
                reads it before it goes. Back within a day.
              </p>
            )}
            <div className="sg-panel" style={{ padding: 26 }}>
              {intakeReady ? (
                <AssessmentIntakeForm surface="landing" remindersEnabled={remindersEnabled} />
              ) : (
                <AssessmentForm surface="landing" />
              )}
            </div>
          </div>
        </section>

        {/* Objections */}
        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div style={{ maxWidth: 760 }}>
            <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
              Honest answers
            </div>
            <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 30px' }}>Asked, answered.</h2>
            {(
              [
                [
                  '“AI chatbots suck.”',
                  "This isn't a widget toy. Missed-call text-back, after-hours coverage, and estimate follow-up that books into your calendar — wired to the same CRM as the site. Voice stack is chosen for the niche, not forced one-size.",
                ],
                [
                  '“I\'ve been burned by agencies.”',
                  "We're not a 90-day rebrand. Job Capture is a 72-hour lead-capture setup for your business plus a booking agent path. Written timeline: live in 72 business hours or we work free until it is.",
                ],
                [
                  '“Too expensive.”',
                  'Job Capture Launch is often covered by one recovered job ticket. Website Launch at $1,997 is the low-regret site-only path. Ghost Agent is month to month after setup.',
                ],
                [
                  '“I already have a guy / agency.”',
                  'Keep them for brand if you want. We fix the leak: mobile capture + phones covered so jobs stop dying while crews are on tools.',
                ],
              ] as const
            ).map(([q, a], i, arr) => (
              <div
                key={q}
                style={{
                  padding: '20px 0',
                  borderTop: '1px solid var(--sg-rule)',
                  borderBottom: i === arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
                }}
              >
                <h3 style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.3, margin: '0 0 7px' }}>{q}</h3>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '64ch' }}>
                  {a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Close */}
        <section
          className="sg-pad"
          style={{
            paddingTop: 76,
            paddingBottom: 76,
            borderBottom: '1.5px solid var(--sg-ink)',
            textAlign: 'center',
          }}
        >
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            What happens next
          </div>
          <h2
            style={{
              fontSize: 'clamp(32px, 4.6vw, 52px)',
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              margin: '0 0 34px',
            }}
          >
            Book the Launch Call.
          </h2>
          <div style={{ maxWidth: 560, margin: '0 auto 34px', textAlign: 'left' }}>
            {(
              [
                `Free ${OFFER.scorecard.publicName} — or skip straight to a Launch Call.`,
                '15–20 min Launch Call → pick Job Capture, Website Launch, or Ghost Agent.',
                `${MONEY.deposit} deposit → site live in ≤72 business hours. Four installs a week, max.`,
              ] as const
            ).map((t, i) => (
              <div
                key={t}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 16,
                  padding: '14px 0',
                  borderTop: '1px solid var(--sg-rule)',
                  borderBottom: i === 2 ? '1px solid var(--sg-rule)' : undefined,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 11,
                    letterSpacing: '0.1em',
                    color: 'var(--sg-muted)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {i + 1} ·
                </span>
                <p style={{ margin: 0, fontSize: 15 }}>{t}</p>
              </div>
            ))}
          </div>
          <div
            id="book"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'center',
              scrollMarginTop: 84,
            }}
          >
            <Link href={BOOK} className="sg-btn sg-btn-primary" style={{ padding: '16px 26px' }}>
              Book Launch Call
            </Link>
            <a href="#scan" className="sg-btn sg-btn-ghost" style={{ padding: '16px 26px' }}>
              Get {OFFER.scorecard.publicName}
            </a>
          </div>
          <p
            style={{
              margin: '22px 0 0',
              fontSize: 14,
              color: 'var(--sg-muted)',
              textAlign: 'center',
            }}
          >
            <Link href="/how-it-works" style={{ color: 'var(--sg-ink)' }}>
              How it works
            </Link>
            {' · '}
            <Link href="/job-capture" style={{ color: 'var(--sg-ink)' }}>
              Job Capture Launch
            </Link>
            {' · '}
            <Link href="/pricing" style={{ color: 'var(--sg-ink)' }}>
              Pricing
            </Link>
          </p>
        </section>
      </main>
      <FooterLanding />
    </div>
  )
}

function SamplePath() {
  return (
    <div style={{ background: 'var(--sg-raised)', border: '1.5px solid var(--sg-rule)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 20px',
          borderBottom: '1px solid var(--sg-rule)',
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--sg-muted)',
        }}
      >
        <span>Path</span>
        <span>Sample</span>
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          padding: '15px 20px',
          borderBottom: '1px solid var(--sg-rule)',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600 }}>Job Capture Launch</span>
        <span style={{ fontSize: 13, color: 'var(--sg-muted)', flex: 1 }}>Site + Ghost · $4,997</span>
        <StatusDot color="var(--sg-ok)" label="Running" />
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          padding: '15px 20px',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600 }}>Website Launch</span>
        <span style={{ fontSize: 13, color: 'var(--sg-muted)', flex: 1 }}>Site only · $1,997</span>
        <StatusDot color="var(--sg-warn)" label="Queued" />
      </div>
    </div>
  )
}

function SampleWho() {
  return (
    <div style={{ background: 'var(--sg-raised)', border: '1.5px solid var(--sg-rule)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 20px',
          borderBottom: '1px solid var(--sg-rule)',
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--sg-muted)',
        }}
      >
        <span>Who it&apos;s for</span>
        <span>Sample</span>
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          padding: '15px 20px',
          borderBottom: '1px solid var(--sg-rule)',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600 }}>Roofing · HVAC · Plumbing · Electrical</span>
        <span style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11.5, color: 'var(--sg-muted)' }}>09:41</span>
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          padding: '15px 20px',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 600 }}>Across the US · owner-ops</span>
        <span style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11.5, color: 'var(--sg-muted)' }}>08:17</span>
      </div>
    </div>
  )
}

function StatusDot({ color, label }: { color: string; label: string }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        fontFamily: 'var(--sg-font-mono)',
        fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--sg-muted)',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
      {label}
    </span>
  )
}
