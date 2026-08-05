import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Chip, ImageBox, Stat, Section, Inner } from '@/components/marketing/primitives'
import { SOLUTIONS } from '@/components/marketing/data'

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const solution = SOLUTIONS.find((s) => s.slug === slug)
  return { title: solution?.name ?? 'Solution' }
}

const TIMELINE = [
  { week: 'Week 1', title: 'Audit & baseline', desc: 'We pull every data source — ads, web analytics, CRM, POS — and establish the real baseline.' },
  { week: 'Week 2', title: 'Campaign architecture', desc: 'Geo-fenced ad structure built, landing pages live, tracking verified pixel-perfect.' },
  { week: 'Week 3', title: 'First ads live', desc: 'Three audience segments, six creatives, two placements. Let the data talk.' },
  { week: 'Week 4+', title: 'Optimise & compound', desc: 'Weekly iteration. Monthly playbook review. Quarterly expansion into the next channel.' },
]

export default async function SolutionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const solution = SOLUTIONS.find((s) => s.slug === slug)
  if (!solution) notFound()

  return (
    <>
      <Nav active="Solutions" />

      {/* Hero */}
      <Section style={{ padding: '80px 0 64px' }}>
        <Inner>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <Link href="/solutions" style={{ fontSize: 13, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)', textDecoration: 'none' }}>Solutions</Link>
            <span style={{ color: 'var(--sg-line-2)' }}>›</span>
            <Chip tone={solution.tone}>{solution.name}</Chip>
          </div>
          <div className="sg-cols-text-image" style={{ gap: 64 }}>
            <div>
              <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 600, letterSpacing: 0, margin: '0 0 18px', lineHeight: 1.1, color: 'var(--sg-ink)' }}>
                {solution.name}
              </h1>
              <p style={{ fontSize: 17, color: 'var(--sg-muted)', lineHeight: 1.6, marginBottom: 32 }}>{solution.desc}</p>
              <div style={{ display: 'flex', gap: 12 }}>
                <Link
                  href="/contact"
                  style={{
                    background: 'var(--sg-accent)',
                    border: '1px solid var(--sg-ink)',
                    color: 'var(--sg-ink)',
                    padding: '12px 22px',
                    borderRadius: 4,
                    fontSize: 14,
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  Get a demo →
                </Link>
                <Link
                  href="/customers"
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--sg-ink)',
                    color: 'var(--sg-ink)',
                    padding: '12px 22px',
                    borderRadius: 4,
                    fontSize: 14,
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  See case studies
                </Link>
              </div>
            </div>
            <ImageBox ratio="4/3" label={solution.name} />
          </div>
        </Inner>
      </Section>

      {/* Stats strip */}
      <section style={{ background: 'var(--sg-bg-2)', borderTop: '1px solid var(--sg-line)', borderBottom: '1px solid var(--sg-line)', padding: '48px 0' }}>
        <Inner>
          <div className="sg-grid-4" style={{ gap: 32 }}>
            <Stat num="72h" label="Site go-live target" accent />
            <Stat num="24/7" label="After-hours coverage" />
            <Stat num="$14" label="Cost per lead" />
            <Stat num="90 days" label="To steady state" />
          </div>
        </Inner>
      </section>

      {/* Timeline */}
      <Section style={{ padding: '80px 0' }}>
        <Inner>
          <div className="sg-cols-text-image" style={{ gap: 64, alignItems: 'start' }}>
            <div>
              <Eyebrow>How it works</Eyebrow>
              <h2 style={{ fontSize: 28, fontWeight: 600, color: 'var(--sg-ink)', lineHeight: 1.2 }}>
                Live in a week. Compounding by month 3.
              </h2>
            </div>
            <div style={{ display: 'grid', gap: 0 }}>
              {TIMELINE.map((t, i) => (
                <div
                  key={t.week}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '80px 1fr',
                    gap: 20,
                    paddingBottom: i < TIMELINE.length - 1 ? 32 : 0,
                    borderBottom: i < TIMELINE.length - 1 ? '1px solid var(--sg-line)' : 'none',
                    marginBottom: i < TIMELINE.length - 1 ? 32 : 0,
                  }}
                >
                  <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, color: 'var(--sg-muted)', textTransform: 'uppercase', letterSpacing: '.1em', paddingTop: 3 }}>
                    {t.week}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 6 }}>{t.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.5 }}>{t.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Inner>
      </Section>

      {/* Dark testimonial */}
      <section style={{ background: 'var(--sg-dark)', padding: '72px 0' }}>
        <Inner>
          <div style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontFamily: 'var(--sg-font-mono)', color: 'var(--sg-accent)', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 24 }}>
              Client story
            </div>
            <blockquote style={{ fontSize: 24, fontWeight: 400, color: '#fff', lineHeight: 1.5, margin: '0 0 28px', fontStyle: 'italic', fontFamily: 'var(--sg-font-serif)' }}>
              &ldquo;We fired our agency in week 2. Cost-per-booking is down 40% and we finally know what&apos;s actually working.&rdquo;
            </blockquote>
            <div style={{ fontSize: 13, color: '#9c978a' }}>— Owner, Crestwood Dental · {solution.name}</div>
          </div>
        </Inner>
      </section>

      {/* Demo CTA */}
      <Section style={{ padding: '72px 0', textAlign: 'center' } as React.CSSProperties}>
        <Inner style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 32, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 12 }}>
            See what this looks like for your business.
          </h2>
          <p style={{ fontSize: 15, color: 'var(--sg-muted)', marginBottom: 28 }}>30-minute strategy session. No pitch deck. Just a plan.</p>
          <Link
            href="/contact"
            style={{
              background: 'var(--sg-accent)',
              border: '1px solid var(--sg-ink)',
              color: 'var(--sg-ink)',
              padding: '12px 28px',
              borderRadius: 4,
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Book a free strategy call →
          </Link>
        </Inner>
      </Section>

      <Footer />
    </>
  )
}
