import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Chip, ImageBox, Section, Inner } from '@/components/marketing/primitives'
import { PRODUCTS } from '@/components/marketing/data'

export const metadata = { title: 'Products' }

const FILTERS = ['All', 'Acquisition', 'SEO', 'Retention', 'Brand', 'Analytics', 'Platform'] as const

export default function ProductsPage() {
  return (
    <>
      <Nav active="Products" />

      {/* Hero */}
      <Section style={{ padding: '72px 0 56px' }}>
        <Inner>
          <Eyebrow>Products</Eyebrow>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 600, letterSpacing: 0, maxWidth: 600, margin: '0 0 18px', lineHeight: 1.1, color: 'var(--sg-ink)' }}>
            A growth team in your stack.
          </h1>
          <p style={{ fontSize: 16, color: 'var(--sg-muted)', maxWidth: 480, lineHeight: 1.6 }}>
            Done-for-you outcomes powered by composable AI agents. Pick one or run the full stack.
          </p>

          {/* Filter chips */}
          <div style={{ display: 'flex', gap: 8, marginTop: 32, flexWrap: 'wrap' }}>
            {FILTERS.map((f, i) => (
              <span
                key={f}
                style={{
                  padding: '5px 12px',
                  borderRadius: 100,
                  border: '1px solid',
                  fontSize: 12,
                  fontFamily: 'var(--sg-font-mono)',
                  cursor: 'pointer',
                  background: i === 0 ? 'var(--sg-ink)' : 'transparent',
                  borderColor: i === 0 ? 'var(--sg-ink)' : 'var(--sg-line)',
                  color: i === 0 ? '#f5f1e8' : 'var(--sg-ink-2)',
                }}
              >
                {f}
              </span>
            ))}
          </div>
        </Inner>
      </Section>

      {/* Products grid */}
      <Section style={{ padding: '0 0 80px', borderTop: 'none' }}>
        <Inner>
          <div className="sg-grid-2" style={{ gap: 24 }}>
            {PRODUCTS.map((p) => (
              <Link
                key={p.slug}
                href={`/products/${p.slug}`}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 8,
                  padding: 28,
                  textDecoration: 'none',
                  display: 'block',
                }}
              >
                <ImageBox ratio="16/7" style={{ marginBottom: 20 }} label={p.name} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Chip tone={p.tone}>{p.tag}</Chip>
                </div>
                <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 6 }}>{p.name}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.6, marginBottom: 16 }}>{p.desc}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {p.integrations.slice(0, 4).map((int) => (
                    <span
                      key={int}
                      style={{
                        fontSize: 11,
                        fontFamily: 'var(--sg-font-mono)',
                        color: 'var(--sg-muted)',
                        background: 'var(--sg-bg-2)',
                        padding: '2px 6px',
                        borderRadius: 3,
                        border: '1px solid var(--sg-line)',
                      }}
                    >
                      {int}
                    </span>
                  ))}
                  {p.integrations.length > 4 && (
                    <span style={{ fontSize: 11, fontFamily: 'var(--sg-font-mono)', color: 'var(--sg-muted)' }}>
                      +{p.integrations.length - 4} more
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </Inner>
      </Section>

      {/* Dark CTA */}
      <section style={{ background: 'var(--sg-dark)', padding: '72px 0' }}>
        <Inner style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-accent)', marginBottom: 16 }}>
            Bundled pricing
          </div>
          <h2 style={{ fontSize: 36, fontWeight: 600, color: '#fff', marginBottom: 16, lineHeight: 1.2 }}>
            Run them all for less than one hire.
          </h2>
          <p style={{ fontSize: 15, color: '#9c978a', marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>
            The Outcomes plan bundles every product with a dedicated strategist and outcome-based billing.
          </p>
          <Link
            href="/pricing"
            style={{
              background: 'var(--sg-accent)',
              border: '1px solid var(--sg-ink)',
              color: 'var(--sg-ink)',
              padding: '12px 24px',
              borderRadius: 4,
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            See bundled pricing →
          </Link>
        </Inner>
      </section>

      <Footer />
    </>
  )
}
