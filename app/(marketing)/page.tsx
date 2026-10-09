import Link from 'next/link'
import dynamic from 'next/dynamic'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { LeadLoop } from '@/components/marketing/lead-loop'
import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_HREF } from '@/lib/marketing/urls'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import {
  faqPageSchema,
  graphSchema,
  organizationSchema,
  serviceSchema,
  websiteSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Ghost System for high-ticket trades',
  description:
    'Missed calls become booked jobs. Done-for-you leak repair for high-ticket trades — lead-capture website you own, voice agent on the phones, managed Google Business Profile. No ads, no contracts. Live in 72 hours.',
  path: '/',
})

const HOME_OFFERS = [
  {
    name: 'Ghost System',
    description:
      'Capture site + voice agent + GBP cleanup. Live in 72 business hours or we work free until it is. 50% deposit reserves one of four weekly install slots. Deposits are non-refundable.',
    price: '4997',
    url: '/book',
  },
  {
    name: 'Ghost Managed',
    description:
      'Voice agent + GBP management + ongoing leak monitoring. Monthly leak report. Cancel any month.',
    price: '497',
    url: '/book',
  },
  {
    name: 'Job Leak Scorecard',
    description:
      'Free human-reviewed scan of your site — named findings and ranked fixes, back within a day.',
    price: '0',
    url: '/#scan',
  },
]

const HOME_FAQS = [
  {
    question: 'AI chatbots suck.',
    answer:
      "This isn't a widget toy. Missed-call text-back, after-hours coverage, and estimate follow-up that books into your calendar — wired to the same CRM as the site. Voice stack is chosen for the niche, not forced one-size.",
  },
  {
    question: "I've been burned by agencies.",
    answer:
      "We're not a 90-day rebrand. Ghost System is a 72-hour install of your website, voice agent, and GBP cleanup — then managed monthly. Written timeline: live in 72 business hours or we work free until it is.",
  },
  {
    question: "Isn't this another platform I'd have to manage?",
    answer:
      "That's exactly what this replaces. Ghost System isn't software you run — it's a done-for-you system we run. You own the accounts and the data; we do the work, you get the jobs.",
  },
  {
    question: 'Too expensive.',
    answer:
      'One recovered job ticket often covers the install. Then Ghost Managed keeps the system running for less than a part-time hire.',
  },
  {
    question: 'I already have a guy / agency.',
    answer:
      'Keep them for brand if you want. We fix the leak: calls answered, site converting, GBP working — while your crew stays on the tools.',
  },
]

const homeJsonLd = graphSchema(
  organizationSchema(),
  websiteSchema(),
  serviceSchema({
    name: 'Ghost System',
    description:
      'Missed calls become booked jobs. Done-for-you leak repair for high-ticket trades and home services: lead-capture website you own, voice agent on the phones, and managed Google Business Profile — across the US. No ads sold, no contracts, you own the accounts and the data.',
    url: '/',
    offers: HOME_OFFERS,
  }),
  faqPageSchema(HOME_FAQS)
)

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

const eyebrow = {
  fontFamily: 'var(--sg-font-mono)',
  fontSize: 12,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'var(--sg-muted)',
  marginBottom: 20,
} as const

const h2 = {
  fontSize: 'clamp(27px, 3.4vw, 38px)',
  lineHeight: 1.08,
  letterSpacing: '-0.015em',
  margin: '0 0 18px',
} as const

const sectionPad = {
  paddingTop: 72,
  paddingBottom: 72,
  borderBottom: '1.5px solid var(--sg-ink)',
} as const

export default function HomePage() {
  return (
    <div className="sg-rail">
      <JsonLd data={homeJsonLd} />
      <NavLanding />
      <main id="content">
        {/* Hero */}
        <section
          className="sg-pad sg-hero"
          style={{
            paddingBottom: 'clamp(20px, 4.5vw, 76px)',
            borderBottom: '1.5px solid var(--sg-ink)',
            textAlign: 'center',
          }}
        >
          <div className="sg-hero-mark">
            <GhostMark size={28} />
          </div>
          <div className="sg-eyebrow sg-hero-eyebrow" style={{ color: 'var(--sg-madder)' }}>
            Job-leak repair for high-ticket home services · Across the US
          </div>
          <h1
            className="sg-hero-h1"
            style={{
              fontSize: 'clamp(38px, 5.7vw, 64px)',
              lineHeight: 1.03,
              letterSpacing: '-0.02em',
              maxWidth: '20ch',
              textWrap: 'balance',
            }}
          >
            Missed calls become booked jobs. Live in 72 hours.
          </h1>
          <p
            className="sg-hero-sub"
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: 'var(--sg-muted)',
              maxWidth: '52ch',
            }}
          >
            A lead-capture website, a voice agent on the phones, and a fixed Google Business
            Profile — one system, so owners of high-ticket trades and home services stay on
            the tools.
          </p>
          <div className="sg-panel" style={{ padding: 24, textAlign: 'left', maxWidth: 760, margin: '0 auto' }}>
            <HeroScanForm />
          </div>
          <p
            style={{
              margin: '20px auto 0',
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
            }}
          >
            Roofing · HVAC · Plumbing · Electrical ·{' '}
            <Link
              href="/for"
              style={{ color: 'var(--sg-ink)', textDecoration: 'underline', whiteSpace: 'nowrap' }}
            >
              + 19 more trades
            </Link>
          </p>
        </section>

        {/* The leak — expanded */}
        <section className="sg-pad" style={sectionPad}>
          <div style={eyebrow}>The leak</div>
          <h2 style={{ ...h2, maxWidth: '24ch' }}>Jobs die across five leaks, not one.</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 34px' }}>
            You&apos;re on a roof, in an attic, or under a sink when the money call comes in.
            Voicemail fills up. The website still looks like 2018. Your Google listing sends
            callers to the competitor next door. Estimates sit cold. Nobody asks for the review.
          </p>
          <div style={{ maxWidth: 640 }}>
            {[
              'Missed and after-hours calls.',
              'Dead or mobile-broken capture site.',
              'Invisible Google Business Profile.',
              'Estimates that never get a follow-up.',
              'Reviews nobody asks for.',
            ].map((t, i, arr) => (
              <div
                key={t}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 16,
                  padding: '14px 0',
                  borderTop: '1px solid var(--sg-rule)',
                  borderBottom: i === arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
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

        {/* The system */}
        <section className="sg-pad" style={sectionPad}>
          <div style={eyebrow}>The system</div>
          <h2 style={{ ...h2, maxWidth: '26ch' }}>One leak. One fix. Ghost System.</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 34px' }}>
            Not three products. Not software you have to run. One done-for-you system — website,
            voice agent, and GBP management working as a single loop — installed in 72 business
            hours, then kept fixed every month.
          </p>
          <LeadLoop />
        </section>

        {/* The mechanism */}
        <section className="sg-pad" style={sectionPad}>
          <div style={eyebrow}>The mechanism</div>
          <h2 style={{ ...h2 }}>What gets installed.</h2>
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
                fontSize: 12,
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
                  'Capture site',
                  'SEO/AEO-optimized, mobile-first lead-capture website you own — forms to CRM, calendar-ready — live within 72 business hours.',
                  'Live',
                ],
                [
                  'Voice agent',
                  'Missed calls, after-hours, and estimate follow-up route to a booking agent. The phones are covered, day and night.',
                  'Covered',
                ],
                [
                  'GBP management',
                  'Categories, services, photos, and review path cleaned up and maintained — the listing stops leaking calls.',
                  'Fixed',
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
                    fontSize: 12,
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
              fontSize: 12,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              marginTop: 16,
              maxWidth: 760,
            }}
          >
            Site live ≤72 business hours of intake + access — or we work free until it is.
            Then Ghost Managed keeps every leak fixed, monthly.
          </div>
        </section>

        {/* Install journal */}
        <section className="sg-pad" style={sectionPad}>
          <div style={eyebrow}>Proof · install journal</div>
          <h2 style={{ ...h2, maxWidth: '26ch' }}>Watch it get built.</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 30px' }}>
            No invented metrics. No stock-photo testimonials. When the first install ships, the
            entry lands here — trade, market, and what got fixed, logged as it happens.
          </p>
          <div className="sg-panel" style={{ maxWidth: 760, padding: '20px 22px' }}>
            <p
              style={{
                margin: 0,
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 12,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--sg-muted)',
              }}
            >
              The journal opens with the first live install.
            </p>
          </div>
        </section>

        {/* Wedge */}
        <section
          id="scan"
          className="sg-pad"
          style={{ ...sectionPad, scrollMarginTop: 84 }}
        >
          <div style={{ maxWidth: 760 }}>
            <div style={eyebrow}>Free Job Leak Scorecard</div>
            <h2 style={h2}>See what to fix first.</h2>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 30px' }}>
              The ghost reads your site and sends a short, real teardown — mobile capture gaps,
              missed-call paths, GBP holes, form friction, estimate follow-up gaps — and the three
              highest-leverage fixes. A person reads it before it goes. Back within a day.
            </p>
            <div className="sg-panel" style={{ padding: 26 }}>
              <AssessmentForm surface="landing" />
            </div>
          </div>
        </section>

        {/* Objections */}
        <section className="sg-pad" style={sectionPad}>
          <div style={{ maxWidth: 760 }}>
            <div style={eyebrow}>Honest answers</div>
            <h2 style={{ ...h2, marginBottom: 30 }}>Asked, answered.</h2>
            {(
              [
                [
                  '“AI chatbots suck.”',
                  "This isn't a widget toy. Missed-call text-back, after-hours coverage, and estimate follow-up that books into your calendar — wired to the same CRM as the site. Voice stack is chosen for the niche, not forced one-size.",
                ],
                [
                  '“I\'ve been burned by agencies.”',
                  "We're not a 90-day rebrand. Ghost System is a 72-hour install of your website, voice agent, and GBP cleanup — then managed monthly. Written timeline: live in 72 business hours or we work free until it is.",
                ],
                [
                  '“Isn\'t this another platform I\'d have to manage?”',
                  "That's exactly what this replaces. Ghost System isn't software you run — it's a done-for-you system we run. You own the accounts and the data; we do the work, you get the jobs.",
                ],
                [
                  '“Too expensive.”',
                  'One recovered job ticket often covers the install. Then Ghost Managed keeps the system running for less than a part-time hire.',
                ],
                [
                  '“I already have a guy / agency.”',
                  'Keep them for brand if you want. We fix the leak: calls answered, site converting, GBP working — while your crew stays on the tools.',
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

        {/* Offer */}
        <section className="sg-pad" style={sectionPad}>
          <div style={eyebrow}>The offer</div>
          <h2 style={{ ...h2, maxWidth: '26ch' }}>One system. Two ways to buy it.</h2>
          <div style={{ display: 'grid', gap: 16, maxWidth: 760, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            <div className="sg-panel" style={{ padding: 26 }}>
              <div style={{ ...eyebrow, color: 'var(--sg-madder)' }}>Flagship install</div>
              <div style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>Ghost System</div>
              <div
                style={{
                  fontFamily: 'var(--sg-font-mono)',
                  fontVariantNumeric: 'tabular-nums',
                  fontSize: 30,
                  margin: '0 0 12px',
                }}
              >
                $4,997
              </div>
              <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 16px' }}>
                Capture site + voice agent + GBP cleanup. Live in 72 business hours or we work
                free until it is. 50% deposit reserves one of four weekly install slots.
              </p>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>
                Deposits are non-refundable — your slot is reserved and work starts immediately.
              </p>
            </div>
            <div className="sg-panel" style={{ padding: 26 }}>
              <div style={{ ...eyebrow, color: 'var(--sg-madder)' }}>Managed monthly</div>
              <div style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>Ghost Managed</div>
              <div
                style={{
                  fontFamily: 'var(--sg-font-mono)',
                  fontVariantNumeric: 'tabular-nums',
                  fontSize: 30,
                  margin: '0 0 12px',
                }}
              >
                $497<span style={{ fontSize: 16 }}>/mo</span>
              </div>
              <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>
                Voice agent + GBP management + ongoing leak monitoring. The system stays fixed;
                you get a monthly leak report. Cancel any month.
              </p>
            </div>
          </div>
          <div className="sg-panel" style={{ maxWidth: 760, padding: 26, marginTop: 16 }}>
            <div style={{ ...eyebrow, color: 'var(--sg-madder)' }}>How we work</div>
            <div
              style={{
                display: 'grid',
                gap: 16,
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              }}
            >
              <div>
                <p style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>No ads.</p>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: 'var(--sg-muted)' }}>
                  We never sell you ads. The work you already earned gets answered and booked
                  instead.
                </p>
              </div>
              <div>
                <p style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>No contracts.</p>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: 'var(--sg-muted)' }}>
                  Ghost Managed is month-to-month. Cancel any month — the system has to earn its
                  keep every 30 days.
                </p>
              </div>
              <div>
                <p style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>Nothing rented.</p>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: 'var(--sg-muted)' }}>
                  You own the site, the accounts, and the customer data. We do the work; you keep
                  the asset.
                </p>
              </div>
            </div>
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
          <div style={{ ...eyebrow, textAlign: 'center' }}>What happens next</div>
          <h2
            style={{
              fontSize: 'clamp(32px, 4.6vw, 52px)',
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              margin: '0 0 34px',
            }}
          >
            Get the Ghost System.
          </h2>
          <div style={{ maxWidth: 560, margin: '0 auto 34px', textAlign: 'left' }}>
            {(
              [
                'Free Job Leak Scorecard — or skip straight to a Launch Call.',
                '15–20 min Launch Call → Ghost System install or Ghost Managed.',
                '50% deposit → live in ≤72 business hours. Four installs a week, max.',
              ] as const
            ).map((t, i, arr) => (
              <div
                key={t}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 16,
                  padding: '14px 0',
                  borderTop: '1px solid var(--sg-rule)',
                  borderBottom: i === arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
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
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'center',
              scrollMarginTop: 84,
            }}
          >
            <Link href="/book" className="sg-btn sg-btn-primary" style={{ padding: '16px 26px' }}>
              Book Launch Call
            </Link>
            <a href="#scan" className="sg-btn sg-btn-ghost" style={{ padding: '16px 26px' }}>
              Get Job Leak Scorecard
            </a>
          </div>
          {SUPPORT_PHONE_HREF && (
            <p style={{ margin: '18px 0 0', fontSize: 14, color: 'var(--sg-muted)', textAlign: 'center' }}>
              Prefer to talk?{' '}
              <a href={SUPPORT_PHONE_HREF} style={{ color: 'var(--sg-ink)', fontWeight: 600 }}>
                Call {SUPPORT_PHONE_DISPLAY}
              </a>
            </p>
          )}
        </section>
      </main>
      <FooterLanding />
    </div>
  )
}
