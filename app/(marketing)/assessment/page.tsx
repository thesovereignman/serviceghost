import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { FaqSection } from '@/components/marketing/faq-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { ASSESSMENT_FAQS } from '@/lib/seo/faqs'
import { breadcrumbSchema, faqPageSchema, graphSchema, serviceSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Free Job Leak Scorecard for Contractors | Service Ghost',
  description:
    'Get your Job Leak Score and your top 3 leaks across missed calls, your website, and your Google profile. Free. A person reviews it before it’s sent.',
  path: '/assessment',
  absolute: true,
})

const assessmentJsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Job Leak Scorecard', path: '/assessment' },
  ]),
  serviceSchema({
    name: 'Job Leak Scorecard',
    serviceType: 'Free missed-call and website leak scorecard for contractors',
    description:
      'Free Job Leak Score and top 3 leaks across missed calls, website, and Google profile. Human-reviewed, back within a day.',
    url: '/assessment',
    offers: [
      {
        name: 'Job Leak Scorecard',
        description: 'Free scorecard: Job Leak Score plus the top 3 leaks, human-reviewed.',
        price: '0',
        url: '/assessment',
      },
    ],
  }),
  faqPageSchema([...ASSESSMENT_FAQS])
)

export default function AssessmentPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={assessmentJsonLd} />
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
            Free Job Leak Scorecard · no call required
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
            Find out where your jobs leak, free.
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '50ch', margin: '0 0 34px' }}>
            Get your free Job Leak Scorecard. Send your website and see the gaps in how customers contact you,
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
                ['Job Leak Scorecard', '$0'],
                ['Ghost System', '$4,997'],
                ['Ghost Care', '$497/mo or $4,970/yr'],
                ['Ghost Care Priority', '$97/mo add-on'],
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
