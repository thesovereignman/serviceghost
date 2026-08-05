import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Chip, ImageBox, Stat, Section, Inner } from '@/components/marketing/primitives'
import { PRODUCTS } from '@/components/marketing/data'

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = PRODUCTS.find((p) => p.slug === slug)
  return { title: product?.name ?? 'Product' }
}

const FEATURES = [
  { title: 'Automatic bid management', desc: 'Adjusts bids hourly against your ROAS target so you never overspend.' },
  { title: 'Creative rotation', desc: 'Tests 12+ ad variants and kills losers before they drain budget.' },
  { title: 'Audience expansion', desc: 'Lookalike seeds updated weekly from your best converters.' },
  { title: 'Real-time alerts', desc: 'Slack ping if ROAS drops 20% below target before noon.' },
  { title: 'Cross-channel sync', desc: 'Meta and Google budgets rebalance daily to the better performer.' },
  { title: 'Monthly teardown', desc: 'Human strategist reviews every number and adjusts the playbook.' },
]

const STEPS = [
  { n: '01', title: 'Connect your accounts', desc: 'OAuth in 4 minutes. We read everything, write only to campaigns we own.' },
  { n: '02', title: 'Set your ROAS target', desc: 'We build the campaign structure around your unit economics, not a guess.' },
  { n: '03', title: 'We ship week 1', desc: 'First ads live within 5 business days. No long onboarding decks.' },
  { n: '04', title: 'It compounds', desc: 'Every week we learn. By month 3 most clients have hit the 3× threshold.' },
]

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = PRODUCTS.find((p) => p.slug === slug)
  if (!product) notFound()

  return (
    <>
      <Nav active="Products" />

      {/* Hero */}
      <Section style={{ padding: '80px 0 64px' }}>
        <Inner>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <Link href="/products" style={{ fontSize: 13, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)', textDecoration: 'none' }}>Products</Link>
            <span style={{ color: 'var(--sg-line-2)' }}>›</span>
            <Chip tone={product.tone}>{product.tag}</Chip>
          </div>
          <div className="sg-cols-text-image" style={{ gap: 64 }}>
            <div>
              <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 600, letterSpacing: 0, margin: '0 0 18px', lineHeight: 1.1, color: 'var(--sg-ink)' }}>
                {product.name}
              </h1>
              <p style={{ fontSize: 17, color: 'var(--sg-muted)', lineHeight: 1.6, marginBottom: 32 }}>{product.desc}</p>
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
                  href="/pricing"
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
                  See pricing
                </Link>
              </div>
            </div>
            <ImageBox ratio="4/3" label={product.name} />
          </div>
        </Inner>
      </Section>

      {/* Stats strip */}
      <section style={{ background: 'var(--sg-bg-2)', borderTop: '1px solid var(--sg-line)', borderBottom: '1px solid var(--sg-line)', padding: '48px 0' }}>
        <Inner>
          <div className="sg-grid-4" style={{ gap: 32 }}>
            <Stat num="72h" label="Site go-live target" accent />
            <Stat num="14 days" label="To first optimisation" />
            <Stat num="$18" label="Average CPL" />
            <Stat num="8 hrs" label="Saved per week" />
          </div>
        </Inner>
      </section>

      {/* What it does */}
      <Section style={{ padding: '80px 0' }}>
        <Inner>
          <Eyebrow>What it does</Eyebrow>
          <h2 style={{ fontSize: 32, fontWeight: 600, letterSpacing: 0, marginBottom: 40, color: 'var(--sg-ink)' }}>Six things running in the background.</h2>
          <div className="sg-grid-2" style={{ gap: 20 }}>
            {FEATURES.map((f) => (
              <div
                key={f.title}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 6,
                  padding: 20,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 6 }}>{f.title}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.5 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </Inner>
      </Section>

      {/* How it works */}
      <section style={{ background: 'var(--sg-bg-2)', borderTop: '1px solid var(--sg-line)', borderBottom: '1px solid var(--sg-line)', padding: '80px 0' }}>
        <Inner>
          <Eyebrow>How it works</Eyebrow>
          <h2 style={{ fontSize: 32, fontWeight: 600, letterSpacing: 0, marginBottom: 48, color: 'var(--sg-ink)' }}>Live in a week. Compounding by month 3.</h2>
          <div className="sg-grid-4" style={{ gap: 24 }}>
            {STEPS.map((s) => (
              <div key={s.n}>
                <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 28, fontWeight: 600, color: 'var(--sg-line-2)', marginBottom: 12 }}>{s.n}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 6 }}>{s.title}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.5 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </Inner>
      </section>

      {/* Integrations */}
      <Section style={{ padding: '64px 0' }}>
        <Inner>
          <Eyebrow>Integrations</Eyebrow>
          <h2 style={{ fontSize: 24, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 24 }}>Plays well with your stack.</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {product.integrations.map((int) => (
              <span
                key={int}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 6,
                  padding: '8px 16px',
                  fontSize: 13,
                  color: 'var(--sg-ink)',
                  fontFamily: 'var(--sg-font-mono)',
                }}
              >
                {int}
              </span>
            ))}
          </div>
        </Inner>
      </Section>

      {/* Dark demo CTA */}
      <section style={{ background: 'var(--sg-dark)', padding: '72px 0' }}>
        <Inner style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 600, color: '#fff', marginBottom: 12 }}>See {product.name} in action.</h2>
          <p style={{ fontSize: 15, color: '#9c978a', marginBottom: 32 }}>We&apos;ll demo the exact setup we&apos;d build for your business.</p>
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
            Book a 30-min demo →
          </Link>
        </Inner>
      </section>

      <Footer />
    </>
  )
}
