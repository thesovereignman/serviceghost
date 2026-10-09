import Link from 'next/link'
import Image from 'next/image'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, graphSchema, personSchema } from '@/lib/seo/jsonld'
import { FixLeaksCta } from '@/components/marketing/fix-leaks-cta'

export const metadata = pageMetadata({
  title: 'About Service Ghost and Jason Rashidnia',
  description:
    'Who runs Service Ghost, why it exists, and how we work with contractors who service homes and buildings across the US.',
  path: '/about',
  absolute: true,
})

const aboutJsonLd = graphSchema(
  personSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
  ])
)

export default function AboutPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={aboutJsonLd} />
      <NavSite active="about" />

      <section id="about" className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div
          className="sg-pad"
          style={{
            paddingTop: 72,
            paddingBottom: 'clamp(20px, 4.5vw, 60px)',
            borderRight: '1.5px solid var(--sg-ink)',
          }}
        >
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            About · who reads your work
          </div>
          <h1
            style={{
              fontSize: 'clamp(38px, 5.2vw, 58px)',
              lineHeight: 1.03,
              letterSpacing: '-0.02em',
              margin: '0 0 22px',
              maxWidth: '18ch',
            }}
          >
            Built by an operator who hates a ringing phone nobody answers.
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 16px', maxWidth: '56ch' }}>
            Service Ghost is Jason Rashidnia. The software scans, drafts and sends. I read everything before it
            reaches you or your customers — which is why the promise is <em>human-reviewed</em> and not{' '}
            <em>fully autonomous</em>.
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 16px', maxWidth: '56ch' }}>
            More about the founder, current work, and writing:{' '}
            <a href="https://jasonrashidnia.com" rel="me" style={{ color: 'var(--sg-ink)' }}>
              jasonrashidnia.com
            </a>
            .
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 16px', maxWidth: '56ch' }}>
            Serving owners of high-ticket trades and home services across the US who lose jobs
            to missed calls and weak mobile capture.
          </p>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0, maxWidth: '56ch' }}>
            That&apos;s the whole company. Contact:{' '}
            <a href="mailto:hello@serviceghost.ai" style={{ color: 'var(--sg-ink)' }}>
              hello@serviceghost.ai
            </a>
            .
          </p>
        </div>
        <div
          style={{
            position: 'relative',
            minHeight: 440,
            background: 'var(--sg-ink)',
            overflow: 'hidden',
          }}
        >
          <Image
            src="/brand/jason-rashidnia.png"
            alt="Jason Rashidnia, founder of Service Ghost"
            fill
            sizes="(max-width: 900px) 100vw, 50vw"
            priority
            style={{ objectFit: 'cover', objectPosition: 'center top' }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              padding: '48px 24px 20px',
              background: 'linear-gradient(transparent, oklch(22% 0.045 290 / 0.85))',
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'oklch(95.5% 0.018 90 / 0.9)',
            }}
          >
            Jason Rashidnia · founder
          </div>
        </div>
      </section>

      <section
        className="sg-seam-grid"
        style={{
          border: 'none',
          borderBottom: '1.5px solid var(--sg-ink)',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(clamp(30%, calc((700px - 100vw) * 999), 100%), 1fr))',
        }}
      >
        {(
          [
            [
              'Why it exists',
              'Service businesses get sold two bad options.',
              'A $3,000-a-month retainer, or a pile of tools nobody has time to run. This is the middle: missed and after-hours calls answered and handed off to your lead manager, plus a live capture site — while you stay on the tools.',
            ],
            [
              'Why four installs / week',
              'Real capacity only.',
              'When the week is full the waitlist says so. It doesn’t quietly keep selling what can’t ship in 72 business hours.',
            ],
            [
              "What I won't do",
              'Touch your ad budget or promise a number.',
              "If ads are what you need, I'll say so and point you at someone who does them well. Nobody can honestly promise you revenue.",
            ],
          ] as const
        ).map(([eyebrow, h, body]) => (
          <div
            key={eyebrow}
            className="sg-seam-cell"
            style={{ background: 'var(--sg-paper)', padding: '40px 34px' }}
          >
            <div
              style={{
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--sg-muted)',
                marginBottom: 16,
              }}
            >
              {eyebrow}
            </div>
            <h2 style={{ fontSize: 26, lineHeight: 1.15, margin: '0 0 14px' }}>{h}</h2>
            <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>{body}</p>
          </div>
        ))}
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'flex-end' }}>
          <FixLeaksCta ctaId="about" />
          <p style={{ margin: 0, fontSize: 15, color: 'var(--sg-muted)' }}>
            Or{' '}
            <Link href="/assessment" style={{ color: 'var(--sg-ink)' }}>
              get a Job Leak Scorecard
            </Link>
            .
          </p>
        </div>
      </section>

      <FooterSite />
    </div>
  )
}
