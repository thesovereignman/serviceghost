import Link from 'next/link'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { CtaPair, LaunchCallLink, ScorecardLink } from '@/components/marketing/cta'
import { FooterLanding } from '@/components/marketing/footer'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { NavLanding } from '@/components/marketing/nav'
import { PricingSnapshot } from '@/components/marketing/pricing-snapshot'
import { PROCESS_PROOF, ProofSection } from '@/components/marketing/proof-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { COPY, CORE_PROBLEMS, CORE_TRADES, MONEY, OFFER, ROUTES } from '@/lib/commerce/offer'
import { pageMetadata } from '@/lib/seo/metadata'
import {
  FLAGSHIP_OFFERS,
  graphSchema,
  organizationSchema,
  serviceSchema,
  websiteSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Job Capture for home-service companies',
  description:
    'Missed calls become booked jobs. Service Ghost installs a lead-capture site in your GoHighLevel plus Ghost phone coverage for roofing, HVAC, plumbing, and electrical owners across the US.',
  path: '/',
})

const homeJsonLd = graphSchema(
  organizationSchema(),
  websiteSchema(),
  serviceSchema({
    name: 'Job Capture for home-service companies',
    description: COPY.whatIsServiceGhost,
    url: '/',
    offers: FLAGSHIP_OFFERS,
  })
)

const INSTALLED = [
  'Done-for-you lead-capture website in your GoHighLevel',
  'Mobile-first forms to CRM, calendar-ready booking',
  'AI/Ghost phone agent on missed and after-hours calls',
  'Missed-call text-back',
  'Estimate follow-up',
  'Month 1 of Ghost Agent included',
]

const LAUNCH_STEPS = [
  ['01', 'Intake', 'GHL access, domain, numbers, calendar, after-hours rules.'],
  ['02', 'Capture site', 'Mobile-first site installed in your account — not a rented SaaS page.'],
  ['03', 'Phone path', 'Missed-call, after-hours, and follow-up wired to the same CRM.'],
  ['04', 'Live', `${OFFER.jobCapture.launchWindowBusinessHours} business hours after required access — or we work free until it is.`],
]

export default function HomePage() {
  return (
    <div className="sg-rail">
      <JsonLd data={homeJsonLd} />
      <NavLanding />
      <main id="content">
        <section
          className="sg-pad"
          style={{
            paddingTop: 84,
            paddingBottom: 'clamp(28px, 5vw, 76px)',
            borderBottom: '1.5px solid var(--sg-ink)',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <GhostMark size={28} />
          </div>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            {COPY.geography}
          </div>
          <h1
            style={{
              fontSize: 'clamp(38px, 5.7vw, 64px)',
              lineHeight: 1.03,
              letterSpacing: '-0.02em',
              margin: '0 auto 20px',
              maxWidth: '18ch',
              textWrap: 'balance',
            }}
          >
            {COPY.heroHeadline}
          </h1>
          <p
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: 'var(--sg-muted)',
              maxWidth: '48ch',
              margin: '0 auto 18px',
            }}
          >
            {COPY.heroSupport}
          </p>
          <p style={{ fontSize: 15, fontWeight: 600, margin: '0 auto 28px' }}>{COPY.nearCta}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <LaunchCallLink location="home-hero" style={{ padding: '16px 26px' }} />
            <ScorecardLink location="home-hero" style={{ padding: '16px 26px' }} />
          </div>
        </section>

        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            The leak
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', lineHeight: 1.08, margin: '0 0 18px', maxWidth: '24ch' }}>
            Jobs die on the phone and on a site that never converts.
          </h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 34px' }}>
            You&apos;re on a roof, in an attic, or under a sink when the money call comes in. Voicemail fills
            up. The website still looks like 2018. Estimates sit cold in the inbox.
          </p>
          {[
            { href: ROUTES.missedCalls, label: 'Missed and after-hours calls.' },
            { href: ROUTES.jobCapture, label: 'Dead or mobile-broken capture site.' },
            { href: ROUTES.estimateFollowUp, label: 'Estimates that never get a follow-up.' },
          ].map((item, i, arr) => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 16,
                padding: '14px 0',
                borderTop: '1px solid var(--sg-rule)',
                borderBottom: i === arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
                maxWidth: 640,
              }}
            >
              <span style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '0.1em', color: 'var(--sg-muted)' }}>
                0{i + 1}
              </span>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>
                <Link href={item.href} style={{ color: 'inherit' }}>
                  {item.label}
                </Link>
              </p>
            </div>
          ))}
        </section>

        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            The mechanism
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 16px' }}>Job Capture — site plus phones.</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 30px' }}>
            {COPY.vsReceptionist}
          </p>
          <div className="sg-panel" style={{ maxWidth: 760 }}>
            {(
              [
                ['Lead-capture site', 'Installed in your GoHighLevel — mobile-first, forms to CRM, calendar-ready.'],
                ['Ghost on the phones', 'Missed calls, after-hours answering, and estimate follow-up into the same calendar.'],
                ['You own the account', COPY.ownership],
              ] as const
            ).map(([title, body], i, arr) => (
              <div
                key={title}
                style={{
                  padding: '16px 22px',
                  borderBottom: i < arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
                }}
              >
                <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 6 }}>{title}</div>
                <div style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--sg-muted)' }}>{body}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            What is installed
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 24px' }}>What you get with Job Capture Launch.</h2>
          <div style={{ maxWidth: 640 }}>
            {INSTALLED.map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', padding: '12px 0', fontSize: 15.5 }}>
                {t}
              </div>
            ))}
          </div>
          <p style={{ marginTop: 20, fontSize: 14 }}>
            <Link href={ROUTES.jobCapture} style={{ color: 'var(--sg-ink)' }}>
              Full Job Capture details →
            </Link>
          </p>
        </section>

        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            Who it&apos;s for
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 18px' }}>
            Roofing, HVAC, plumbing, and electrical.
          </h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 28px' }}>
            Owner-operated shops, roughly 1–25 trucks or crews, across the US. Adjacent trades wait until these
            four are proven.
          </p>
          <div className="sg-seam-grid sg-outcomes">
            {CORE_TRADES.map((t) => (
              <Link key={t.href} href={t.href} className="sg-seam-cell" style={{ color: 'inherit', textDecoration: 'none' }}>
                <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{t.name}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)' }}>Job Capture for {t.name.toLowerCase()} →</div>
              </Link>
            ))}
          </div>
          <p style={{ marginTop: 20, fontSize: 14, color: 'var(--sg-muted)' }}>
            Problems:{' '}
            {CORE_PROBLEMS.map((p, i) => (
              <span key={p.href}>
                {i > 0 ? ' · ' : null}
                <Link href={p.href} style={{ color: 'var(--sg-ink)' }}>
                  {p.name}
                </Link>
              </span>
            ))}
          </p>
        </section>

        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            72 business hours
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 28px' }}>How the launch works.</h2>
          {LAUNCH_STEPS.map((step) => (
            <div
              key={step[0]}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(56px, 72px) 1fr',
                gap: 16,
                padding: '16px 0',
                borderTop: '1px solid var(--sg-rule)',
                maxWidth: 720,
              }}
            >
              <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 12, letterSpacing: '0.1em', color: 'var(--sg-madder)' }}>
                {step[0]}
              </div>
              <div>
                <h3 style={{ fontSize: 18, margin: '0 0 6px' }}>{step[1]}</h3>
                <p style={{ margin: 0, fontSize: 15, color: 'var(--sg-muted)', lineHeight: 1.55 }}>{step[2]}</p>
              </div>
            </div>
          ))}
          <p style={{ marginTop: 16, fontSize: 14 }}>
            <Link href={ROUTES.howItWorks} style={{ color: 'var(--sg-ink)' }}>
              Full how-it-works →
            </Link>
          </p>
        </section>

        <ProofSection type="process" heading="Process proof — until installs earn case studies">
          <div className="sg-panel" style={{ maxWidth: 760 }}>
            <div
              style={{
                padding: '12px 22px',
                borderBottom: '1px solid var(--sg-rule)',
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 12,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--sg-muted)',
              }}
            >
              Sample missed-call path
            </div>
            {PROCESS_PROOF.missedCallFlow.map((s, i, arr) => (
              <div
                key={s}
                style={{
                  padding: '14px 22px',
                  borderBottom: i < arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
                  fontSize: 15,
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </ProofSection>

        <section
          id="scan"
          className="sg-pad"
          style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)', scrollMarginTop: 84 }}
        >
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            Job Leak Scorecard
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 18px' }}>See what&apos;s leaking.</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 30px' }}>
            Free Job Leak Scorecard — website, name, email. We scan the site, a person reads it, and the report
            is back within a day. Not an SEO audit. If you already know you want the install, skip this and book
            a Launch Call.
          </p>
          <div className="sg-panel" style={{ padding: 26, maxWidth: 760 }}>
            <AssessmentForm surface="landing" />
          </div>
        </section>

        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            Pricing
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 12px' }}>
            {OFFER.jobCapture.name} is {MONEY.jobCapture}.
          </h2>
          <p style={{ fontSize: 16, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
            {COPY.depositLine} {COPY.month1}. {COPY.thenMonthly}.
          </p>
          <PricingSnapshot location="home-pricing" />
          <p style={{ marginTop: 16, fontSize: 14 }}>
            <Link href={ROUTES.pricing} style={{ color: 'var(--sg-ink)' }}>
              Full pricing, including standalone Ghost Agent →
            </Link>
          </p>
        </section>

        <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            Honest answers
          </div>
          <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 30px' }}>Asked, answered.</h2>
          {(
            [
              ['What is Service Ghost?', COPY.whatIsServiceGhost],
              ['How is this different from an AI receptionist?', COPY.vsReceptionist],
              ['Who owns the GoHighLevel account?', COPY.ownership],
              ['How much does Job Capture Launch cost?', COPY.jobCapturePriceStack],
              ['What happens after month 1?', `${COPY.month1}. ${COPY.thenMonthly}. Cancel any month.`],
            ] as const
          ).map(([q, a], i, arr) => (
            <div
              key={q}
              style={{
                padding: '20px 0',
                borderTop: '1px solid var(--sg-rule)',
                borderBottom: i === arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
                maxWidth: 760,
              }}
            >
              <h3 style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.3, margin: '0 0 7px' }}>{q}</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)' }}>{a}</p>
            </div>
          ))}
        </section>

        <section
          className="sg-pad"
          style={{ paddingTop: 76, paddingBottom: 76, borderBottom: '1.5px solid var(--sg-ink)', textAlign: 'center' }}
        >
          <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
            What happens next
          </div>
          <h2
            style={{
              fontSize: 'clamp(32px, 4.6vw, 52px)',
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              margin: '0 0 18px',
            }}
          >
            Book the Launch Call.
          </h2>
          <p style={{ fontSize: 16, color: 'var(--sg-muted)', maxWidth: '46ch', margin: '0 auto 28px' }}>
            {COPY.nearCta}. {COPY.depositLine}
          </p>
          <CtaPair location="home-close" />
        </section>
      </main>
      <FooterLanding />
    </div>
  )
}
