import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { AssessmentIntakeForm } from '@/components/assessment/intake-form'
import { ScorecardViewed } from '@/components/analytics/FunnelContext'
import { ASSESSMENT_PILLARS, AssessmentSteps } from '@/components/marketing/assessment-content'
import { FaqSection } from '@/components/marketing/faq-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { isAssessmentIntakeReady } from '@/lib/assessment/abuse'
import { OFFER, ROUTES } from '@/lib/commerce/offer'
import { pageMetadata } from '@/lib/seo/metadata'
import { ASSESSMENT_FAQS, GROWTH_ASSESSMENT_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
} from '@/lib/seo/jsonld'

const SCORECARD = OFFER.scorecard.publicName
const ASSESSMENT = OFFER.scorecard.explanatoryName

export function generateMetadata() {
  return isAssessmentIntakeReady()
    ? pageMetadata({
        title: `Free ${SCORECARD}`,
        description: `Get a free ${SCORECARD} for your home-service business. Review what your website shows, then book a free ${ASSESSMENT} for a reviewed 30-day action plan.`,
        path: '/assessment',
      })
    : pageMetadata({
        title: SCORECARD,
        description: `Free ${SCORECARD} — human-reviewed scan of your site, named findings, back within a day. No call, no pitch attached.`,
        path: '/assessment',
      })
}

/**
 * B5: the page, not the action, chooses the intake. Until every
 * SG_ASSESSMENT_* gate passes it renders main's live form and copy, so leads,
 * alerts and today's promise stay exactly as they are in production.
 */
export default function AssessmentPage() {
  if (isAssessmentIntakeReady()) return <DurableAssessmentPage />
  return <LegacyAssessmentPage />
}

function DurableAssessmentPage() {
  const remindersEnabled = process.env.SG_ASSESSMENT_REMINDERS_ENABLED === 'true'
  const jsonLd = graphSchema(
    organizationSchema(),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: SCORECARD, path: '/assessment' },
    ]),
    faqPageSchema([...GROWTH_ASSESSMENT_FAQS])
  )
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <ScorecardViewed variant="assessment-page" />
      <NavSite active="assessment" />
      <section id="assessment" className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)', scrollMarginTop: 90 }}>
        <div className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderRight: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>Free {SCORECARD}</div>
          <h1 style={{ fontSize: 'clamp(38px, 5.5vw, 62px)', lineHeight: 1.04, letterSpacing: '-0.02em', margin: '0 0 24px', maxWidth: '15ch' }}>
            Find the next thing worth fixing.
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '46ch' }}>
            Start with what your website shows. Then put it in context with a free 30-minute {ASSESSMENT} and a
            reviewed 30-day action plan.
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.6, maxWidth: '48ch', marginTop: 26 }}>
            For home-service business owners across the US. No payment details. No purchase required. The scorecard is
            yours before you book.
          </p>
          <p style={{ fontSize: 14, marginTop: 18 }}>
            <Link href={ROUTES.growthAssessment} style={{ color: 'var(--sg-madder)' }}>
              Already have your scorecard? Book your free {ASSESSMENT} →
            </Link>
          </p>
        </div>
        <div className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, background: 'var(--sg-raised)' }}>
          <AssessmentIntakeForm surface="page" remindersEnabled={remindersEnabled} />
        </div>
      </section>
      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 34, margin: '0 0 28px' }}>A useful first look. A practical next step.</h2>
        <AssessmentSteps />
      </section>
      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ marginBottom: 16 }}>What the number means</div>
        <h2 style={{ fontSize: 34, margin: '0 0 18px' }}>Public website checks, with the evidence.</h2>
        <p style={{ fontSize: 16, lineHeight: 1.7, maxWidth: '66ch', color: 'var(--sg-muted)' }}>
          Ten checks cover website access, mobile experience, speed, clarity, contact paths, identity, and visible
          proof. Each check we can assess is worth up to ten points. The scorecard shows the points you earned on the
          checks we could assess, and how many of the ten that was. A total out of 100 appears only when all ten are
          assessed. A check we cannot assess is marked unknown, never counted as a failure.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.7, maxWidth: '66ch' }}>
          Your website cannot prove your revenue, customer experience, or sales performance. We never turn a missing
          measurement into a made-up leak.
        </p>
      </section>
      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ marginBottom: 16 }}>The full {ASSESSMENT}</div>
        <h2 style={{ fontSize: 34, margin: '0 0 24px' }}>Look beyond the website.</h2>
        {ASSESSMENT_PILLARS.map(([title, body]) => (
          <div key={title} style={{ padding: '18px 0', borderTop: '1px solid var(--sg-rule)', maxWidth: 760 }}>
            <h3 style={{ fontSize: 18, margin: '0 0 6px' }}>{title}</h3>
            <p style={{ fontSize: 15, color: 'var(--sg-muted)', lineHeight: 1.6, margin: 0 }}>{body}</p>
          </div>
        ))}
        <p style={{ maxWidth: '65ch', marginTop: 24, lineHeight: 1.7 }}>
          We use your answers to choose up to three priorities for the next 30 days. Each priority has a reason, a
          next step, and a way to check progress.
        </p>
      </section>
      <FaqSection items={GROWTH_ASSESSMENT_FAQS} heading="Before you start" />
      {/* The default tagline promises a human-reviewed report within a day; the
          durable scorecard is automatic and the reviewed plan follows the call. */}
      <FooterSite tagline={`Automatic ${SCORECARD}. Reviewed plan after your ${ASSESSMENT}.`} />
    </div>
  )
}

const legacyJsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: SCORECARD, path: '/assessment' },
  ]),
  faqPageSchema([...ASSESSMENT_FAQS])
)

/** Main's live /assessment page and form (legacy intake). */
function LegacyAssessmentPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={legacyJsonLd} />
      <NavSite active="assessment" />

      <section
        id="assessment"
        className="sg-split-2"
        style={{ borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div
          className="sg-pad"
          style={{ paddingTop: 72, paddingBottom: 72, borderRight: '1.5px solid var(--sg-ink)' }}
        >
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            Free {SCORECARD} · no call required
          </div>
          <h1
            style={{
              fontSize: 'clamp(38px, 5.5vw, 62px)',
              lineHeight: 1.02,
              letterSpacing: '-0.02em',
              margin: '0 0 22px',
              maxWidth: '16ch',
            }}
          >
            See what to fix first.
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '50ch', margin: '0 0 34px' }}>
            Get your free {SCORECARD}. Send your website and see the gaps in how customers contact you,
            with the fixes to tackle first. A person reviews the findings before your report arrives within a day.
            For home-service businesses across the US. No call required.
          </p>

          <div
            className="sg-seam-grid"
            style={{
              maxWidth: 560,
              gridTemplateColumns:
                'repeat(auto-fit, minmax(clamp(30%, calc((1260px - 100vw) * 999), 100%), 1fr))',
            }}
          >
            {(
              [
                ['Step one', 'We review your website and the paths customers use to contact you.'],
                ['Step two', "Jason reads it and cuts anything that isn't true."],
                ['Within a day', 'The report lands in your inbox, signed.'],
              ] as const
            ).map(([label, body]) => (
              <div
                key={label}
                className="sg-seam-cell"
                style={{ background: 'var(--sg-paper)', padding: '18px 20px' }}
              >
                <div
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: label === 'Within a day' ? 'var(--sg-ink)' : 'var(--sg-muted)',
                    lineHeight: '13px',
                    minHeight: 26,
                    marginBottom: 8,
                  }}
                >
                  {label}
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.5 }}>{body}</div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="sg-pad"
          style={{
            paddingTop: 72,
            paddingBottom: 72,
            background: 'var(--sg-raised)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <AssessmentForm surface="page" />
        </div>
      </section>

      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div
          id="work"
          className="sg-pad"
          style={{ paddingTop: 56, paddingBottom: 56, borderRight: '1.5px solid var(--sg-rule)' }}
        >
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              marginBottom: 18,
            }}
          >
            One client, named
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-serif)',
              fontSize: 'clamp(25px, 3vw, 34px)',
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
              marginBottom: 16,
              maxWidth: '22ch',
            }}
          >
            Kendrick Henry tripled Grow Moringa&apos;s annual revenue.
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '52ch', margin: '0 0 18px' }}>
            Email and SMS automations, plus better video sales letters on social. No new hires, no ad budget
            experiment — the existing audience, worked properly.
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 22,
              paddingTop: 14,
              borderTop: '1px solid var(--sg-rule)',
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              letterSpacing: '0.04em',
              color: 'var(--sg-muted)',
            }}
          >
            <span>growmoringa.com</span>
            <span>Levers · email · SMS · VSL</span>
            <span>3× annual revenue</span>
          </div>
          <p style={{ marginTop: 18, fontSize: 14 }}>
            <Link href="/work/grow-moringa" style={{ color: 'var(--sg-ink)' }}>
              Full case study →
            </Link>
          </p>
        </div>
        <div id="pricing" className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, background: 'var(--sg-raised)' }}>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              borderBottom: '1.5px solid var(--sg-ink)',
              paddingBottom: 10,
              marginBottom: 4,
            }}
          >
            What things cost, if you go on
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 14 }}>
            {(
              [
                [SCORECARD, '$0'],
                ['Launch', '$4,997'],
                ['Website', '$1,997'],
                ['Ghost Agent', '$997 + $497/mo'],
              ] as const
            ).map(([a, b], i, arr) => (
              <div
                key={a}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '15px 0',
                  borderBottom: i < arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
                }}
              >
                <span>{a}</span>
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FaqSection items={ASSESSMENT_FAQS} heading="Scorecard questions" />

      <FooterSite />
    </div>
  )
}
