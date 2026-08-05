import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Chip, ImageBox, Section, Inner } from '@/components/marketing/primitives'
import { CASE_STUDIES } from '@/components/marketing/data'

export const metadata = { title: 'Customers' }

const INDUSTRIES = ['All', 'Home services', 'Restaurants', 'Local services', 'eCommerce'] as const

export default function CustomersPage() {
  const [featured, ...rest] = CASE_STUDIES

  return (
    <>
      <Nav active="Customers" />

      {/* Hero */}
      <Section style={{ padding: '72px 0 56px' }}>
        <Inner>
          <Eyebrow>Customers</Eyebrow>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 600, letterSpacing: 0, maxWidth: 560, margin: '0 0 18px', lineHeight: 1.1, color: 'var(--sg-ink)' }}>
            Real numbers from real businesses.
          </h1>
          <p style={{ fontSize: 16, color: 'var(--sg-muted)', maxWidth: 440, lineHeight: 1.6 }}>
            Early installs and partner results — we publish numbers we can stand behind. Case studies below are directional examples while we document live Launch Stacks.
          </p>

          {/* Filter chips */}
          <div style={{ display: 'flex', gap: 8, marginTop: 32, flexWrap: 'wrap' }}>
            {INDUSTRIES.map((f, i) => (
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

      {/* Featured case study (dark) */}
      <section style={{ background: 'var(--sg-dark)', padding: '64px 0' }}>
        <Inner>
          <div className="sg-cols-text-image" style={{ gap: 56 }}>
            <div>
              <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-accent)', marginBottom: 12 }}>
                {featured.cat}
              </div>
              <h2 style={{ fontSize: 36, fontWeight: 600, color: '#fff', lineHeight: 1.2, marginBottom: 12 }}>{featured.name}</h2>
              <p style={{ fontSize: 15, color: '#9c978a', lineHeight: 1.6, marginBottom: 28 }}>{featured.desc}</p>
              <div style={{ display: 'flex', gap: 32, marginBottom: 28 }}>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 600, color: 'var(--sg-accent)', lineHeight: 1 }}>{featured.metric.split(' ')[0]}</div>
                  <div style={{ fontSize: 11, color: '#6b6b67', fontFamily: 'var(--sg-font-mono)', textTransform: 'uppercase', letterSpacing: '.1em', marginTop: 6 }}>
                    {featured.metric.split(' ').slice(1).join(' ')}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 600, color: '#fff', lineHeight: 1 }}>90</div>
                  <div style={{ fontSize: 11, color: '#6b6b67', fontFamily: 'var(--sg-font-mono)', textTransform: 'uppercase', letterSpacing: '.1em', marginTop: 6 }}>Days to results</div>
                </div>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 600, color: '#fff', lineHeight: 1 }}>$18</div>
                  <div style={{ fontSize: 11, color: '#6b6b67', fontFamily: 'var(--sg-font-mono)', textTransform: 'uppercase', letterSpacing: '.1em', marginTop: 6 }}>Cost per lead</div>
                </div>
              </div>
              <Link
                href="/contact"
                style={{ fontSize: 13, color: '#fff', fontFamily: 'var(--sg-font-mono)', textDecoration: 'none', borderBottom: '1px solid var(--sg-accent)', paddingBottom: 2 }}
              >
                Get the same results →
              </Link>
            </div>
            <ImageBox ratio="4/3" dark label="case study" />
          </div>
        </Inner>
      </section>

      {/* Case study grid */}
      <Section style={{ padding: '64px 0' }}>
        <Inner>
          <div className="sg-grid-3" style={{ gap: 24 }}>
            {rest.map((cs) => (
              <div
                key={cs.name}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 8,
                  padding: 24,
                }}
              >
                <ImageBox ratio="16/9" style={{ marginBottom: 20 }} label={cs.cat} />
                <Chip style={{ marginBottom: 10 }}>{cs.cat}</Chip>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 4, marginTop: 4 }}>{cs.name}</div>
                <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--sg-accent)', marginBottom: 4 }}>{cs.metric}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.5 }}>{cs.desc}</div>
              </div>
            ))}
          </div>
        </Inner>
      </Section>

      {/* CTA */}
      <section style={{ background: 'var(--sg-accent)', borderTop: '1px solid var(--sg-ink)', borderBottom: '1px solid var(--sg-ink)', padding: '64px 0' }}>
        <Inner style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 14 }}>Ready to compound?</h2>
          <p style={{ fontSize: 16, color: 'var(--sg-ink)', marginBottom: 28, opacity: 0.7 }}>We take 12 new clients per quarter. Spots fill in the first week.</p>
          <Link
            href="/contact"
            style={{
              background: 'var(--sg-ink)',
              color: '#f5f1e8',
              padding: '14px 28px',
              borderRadius: 4,
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Book a strategy call →
          </Link>
        </Inner>
      </section>

      <Footer />
    </>
  )
}
