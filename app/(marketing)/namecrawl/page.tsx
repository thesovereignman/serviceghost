import Image from 'next/image'
import Link from 'next/link'
import { FooterSite } from '@/components/marketing/footer'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { NamecrawlAuditForm } from '@/components/marketing/namecrawl-audit-form'
import { JsonLd } from '@/components/seo/JsonLd'
import { NAMECRAWL, NAMECRAWL_MONEY } from '@/lib/commerce/namecrawl'
import { STRIPE_NAMECRAWL_URL } from '@/lib/marketing/urls'
import {
  breadcrumbSchema,
  graphSchema,
  organizationSchema,
} from '@/lib/seo/jsonld'
import { pageMetadata } from '@/lib/seo/metadata'
import { SITE_URL, absoluteUrl } from '@/lib/seo/site'

export const metadata = pageMetadata({
  title: 'Namecrawl: Get named when they ask ChatGPT',
  description:
    'Free AI Visibility Audit for high-ticket freelancers. See who ChatGPT recommends instead of you, then a $299 Placement Sprint into the sources the model already cites.',
  path: NAMECRAWL.href,
})

const STEPS = [
  { verb: 'Audit', body: 'We run the prompts a client actually types.' },
  { verb: 'Map', body: 'Who got named, which pages fed the answer, where you are missing.' },
  {
    verb: 'Place',
    body: `${NAMECRAWL_MONEY.sprint}, ${NAMECRAWL.sprint.days} days, ${NAMECRAWL.sprint.placements} earned sources ChatGPT already cites.`,
  },
] as const

const jsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: NAMECRAWL.name, path: NAMECRAWL.href },
  ]),
  {
    '@type': 'Service',
    name: NAMECRAWL.name,
    description: NAMECRAWL.subhead,
    url: absoluteUrl(NAMECRAWL.href),
    provider: { '@id': `${SITE_URL}/#organization` },
    serviceType: 'AI search publicist for independent freelancers',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Namecrawl offers',
      itemListElement: [
        {
          '@type': 'Offer',
          name: NAMECRAWL.audit.name,
          price: '0',
          priceCurrency: 'USD',
          url: absoluteUrl(NAMECRAWL.href),
        },
        {
          '@type': 'Offer',
          name: NAMECRAWL.sprint.name,
          price: String(NAMECRAWL.sprint.price),
          priceCurrency: 'USD',
          url: absoluteUrl(NAMECRAWL.href),
        },
      ],
    },
  }
)

export default function NamecrawlPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NamecrawlHeader />

      <section
        className="sg-split-2 namecrawl-hero"
        style={{ borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div
          className="sg-pad"
          style={{
            paddingTop: 48,
            paddingBottom: 48,
            borderRight: '1.5px solid var(--sg-rule)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(34px, 4.2vw, 48px)',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              margin: '0 0 16px',
              maxWidth: '16ch',
            }}
          >
            {NAMECRAWL.heroHeadline}
          </h1>
          <p
            style={{
              fontSize: 17,
              lineHeight: 1.55,
              color: 'var(--sg-muted)',
              maxWidth: '36ch',
              margin: '0 0 28px',
            }}
          >
            {NAMECRAWL.heroSub}
          </p>
          <a href="#audit" className="sg-btn sg-btn-primary" style={{ padding: '16px 26px', alignSelf: 'flex-start' }}>
            {NAMECRAWL.cta}
          </a>
        </div>
        <div
          style={{
            position: 'relative',
            minHeight: 'clamp(220px, 42vw, 420px)',
            background: 'var(--sg-sunk)',
            overflow: 'hidden',
          }}
        >
          <Image
            src="/namecrawl/hero.jpg"
            alt="Laptop on a paper desk showing a chat answer that names three designers"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
            style={{ objectFit: 'cover', objectPosition: 'center' }}
          />
        </div>
      </section>

      <section
        className="sg-pad"
        style={{
          paddingTop: 56,
          paddingBottom: 56,
          borderBottom: '1.5px solid var(--sg-ink)',
        }}
      >
        <p
          style={{
            fontFamily: 'var(--sg-font-serif)',
            fontSize: 'clamp(72px, 12vw, 128px)',
            lineHeight: 0.9,
            letterSpacing: '-0.04em',
            margin: '0 0 20px',
            color: 'var(--sg-madder)',
          }}
        >
          45%
        </p>
        <h2 style={{ fontSize: 'clamp(26px, 3.2vw, 36px)', lineHeight: 1.12, margin: '0 0 14px', maxWidth: '20ch' }}>
          You can lose the project without ever getting the email.
        </h2>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: 0 }}>
          {NAMECRAWL.subhead} Forty-five percent of consumers used AI to find a business last year, up
          from six. Dashboards will tell you that you are invisible. They will not put your name in
          the sources the model already trusts.
        </p>
      </section>

      <section style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div
          style={{
            position: 'relative',
            height: 'clamp(220px, 38vw, 380px)',
            background: 'var(--sg-sunk)',
            overflow: 'hidden',
          }}
        >
          <Image
            src="/namecrawl/sources.jpg"
            alt="Printed designer directory with one name circled in red pencil"
            fill
            sizes="(max-width: 768px) 100vw, 1280px"
            style={{ objectFit: 'cover', objectPosition: 'center 40%' }}
          />
        </div>
        <div
          className="sg-pad"
          style={{
            paddingTop: 20,
            paddingBottom: 20,
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 12,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--sg-muted)',
          }}
        >
          Models cite directories, roundups, and forum threads. Not your homepage.
        </div>
      </section>

      <section
        className="sg-pad"
        style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <h2 style={{ fontSize: 'clamp(26px, 3.2vw, 36px)', margin: '0 0 32px', maxWidth: '16ch' }}>
          How a name gets into the answer
        </h2>
        <div className="namecrawl-steps">
          {STEPS.map((step) => (
            <div key={step.verb}>
              <h3
                style={{
                  fontFamily: 'var(--sg-font-serif)',
                  fontSize: 32,
                  fontWeight: 400,
                  lineHeight: 1.1,
                  margin: '0 0 10px',
                }}
              >
                {step.verb}
              </h3>
              <p style={{ fontSize: 15.5, lineHeight: 1.55, color: 'var(--sg-muted)', margin: 0, maxWidth: '32ch' }}>
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div
          className="sg-pad"
          style={{
            paddingTop: 48,
            paddingBottom: 48,
            background: 'var(--sg-raised)',
            borderBottom: '1.5px solid var(--sg-rule)',
          }}
        >
          <p style={{ fontSize: 14, color: 'var(--sg-muted)', margin: '0 0 8px' }}>
            {NAMECRAWL.sprint.days} days · {NAMECRAWL.sprint.placements} earned placements
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <h2 style={{ fontSize: 'clamp(28px, 3.4vw, 40px)', margin: 0 }}>{NAMECRAWL.sprint.name}</h2>
            <strong style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 36, fontWeight: 400 }}>
              {NAMECRAWL_MONEY.sprint}
            </strong>
          </div>
          <p style={{ fontSize: 16, lineHeight: 1.55, color: 'var(--sg-muted)', maxWidth: '52ch', margin: '16px 0 24px' }}>
            {NAMECRAWL.promise} Monitoring tools sit at $89-$99/mo and stop at a score. GEO agencies
            start at $1,500 and sell to brands. This is diagnosis plus placement for one named person.
          </p>
          {STRIPE_NAMECRAWL_URL ? (
            <a
              href={STRIPE_NAMECRAWL_URL}
              className="sg-btn sg-btn-primary"
              style={{ padding: '16px 26px', alignSelf: 'flex-start' }}
            >
              Buy the sprint · {NAMECRAWL_MONEY.sprint}
            </a>
          ) : (
            <a href="#audit" className="sg-btn sg-btn-primary" style={{ padding: '16px 26px', alignSelf: 'flex-start' }}>
              {NAMECRAWL.cta}
            </a>
          )}
        </div>
        <div
          className="sg-pad"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
            paddingTop: 0,
            paddingBottom: 0,
          }}
        >
          <OfferCell name={NAMECRAWL.audit.name} price={NAMECRAWL_MONEY.audit} note="The first screen. No score." />
          <OfferCell
            name={NAMECRAWL.retainer.name}
            price={NAMECRAWL_MONEY.retainer}
            note="After a sprint. Not sold first."
          />
        </div>
      </section>

      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }} id="audit">
        <div
          className="sg-pad"
          style={{
            paddingTop: 64,
            paddingBottom: 64,
            borderRight: '1.5px solid var(--sg-rule)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <h2
            style={{
              fontSize: 'clamp(32px, 4.4vw, 44px)',
              lineHeight: 1.1,
              margin: '0 0 16px',
              maxWidth: '14ch',
            }}
          >
            {NAMECRAWL.close}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '42ch', margin: 0 }}>
            Run the audit. If you are already in the answer, you will see it. If you are not, you
            will see exactly who is. Placements are earned mentions in sources a client would
            trust. We do not buy thin directories or fake roundups.
          </p>
        </div>
        <div className="sg-pad" style={{ paddingTop: 64, paddingBottom: 64, background: 'var(--sg-raised)' }}>
          <NamecrawlAuditForm />
        </div>
      </section>

      <FooterSite tagline="Namecrawl is a Service Ghost product for people hired by name." />
    </div>
  )
}

function NamecrawlHeader() {
  return (
    <header className="sg-header sg-header-sticky" style={{ paddingTop: 12, paddingBottom: 12 }}>
      <Link href="/" className="sg-lockup">
        <GhostMark size={22} />
        <span className="sg-wordmark">Service Ghost</span>
      </Link>
      <span
        style={{
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--sg-muted)',
        }}
      >
        {NAMECRAWL.name}
      </span>
      <a href="#audit" className="sg-btn sg-btn-primary sg-btn-nav">
        {NAMECRAWL.cta}
      </a>
    </header>
  )
}

function OfferCell({ name, price, note }: { name: string; price: string; note: string }) {
  return (
    <div
      style={{
        padding: '22px 0',
        borderTop: '1px solid var(--sg-rule)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' }}>
        <span style={{ fontSize: 16 }}>{name}</span>
        <strong style={{ fontWeight: 600 }}>{price}</strong>
      </div>
      <p style={{ fontSize: 14, color: 'var(--sg-muted)', margin: '8px 0 0' }}>{note}</p>
    </div>
  )
}
