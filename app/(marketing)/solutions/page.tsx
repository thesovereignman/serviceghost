import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Chip, ImageBox, Section, Inner } from '@/components/marketing/primitives'
import { SOLUTIONS } from '@/components/marketing/data'

export const metadata = { title: 'Solutions' }

export default function SolutionsPage() {
  return (
    <>
      <Nav active="Solutions" />

      {/* Hero */}
      <Section style={{ padding: '72px 0 56px' }}>
        <Inner>
          <Eyebrow>Solutions</Eyebrow>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 600, letterSpacing: 0, maxWidth: 600, margin: '0 0 18px', lineHeight: 1.1, color: 'var(--sg-ink)' }}>
            Built for the way SMBs actually grow.
          </h1>
          <p style={{ fontSize: 16, color: 'var(--sg-muted)', maxWidth: 480, lineHeight: 1.6 }}>
            Every industry has different CAC, different seasonality, different buyers. We have a playbook for each.
          </p>
        </Inner>
      </Section>

      {/* Solutions grid */}
      <Section style={{ padding: '0 0 80px', borderTop: 'none' }}>
        <Inner>
          <div className="sg-grid-3" style={{ gap: 24 }}>
            {SOLUTIONS.map((s) => (
              <Link
                key={s.slug}
                href={`/solutions/${s.slug}`}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 8,
                  padding: 28,
                  textDecoration: 'none',
                  display: 'block',
                }}
              >
                <ImageBox ratio="16/9" style={{ marginBottom: 20 }} label={s.name} />
                <Chip tone={s.tone} style={{ marginBottom: 10 }}>{s.name}</Chip>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 6, marginTop: 4 }}>{s.name}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.5 }}>{s.desc}</div>
              </Link>
            ))}
          </div>
        </Inner>
      </Section>

      {/* Not sure? CTA */}
      <section style={{ background: 'var(--sg-bg-2)', borderTop: '1px solid var(--sg-line)', borderBottom: '1px solid var(--sg-line)', padding: '72px 0' }}>
        <Inner>
          <div className="sg-cols-text-image" style={{ gap: 64 }}>
            <div>
              <Eyebrow>Not sure which fits?</Eyebrow>
              <h2 style={{ fontSize: 32, fontWeight: 600, color: 'var(--sg-ink)', lineHeight: 1.2, marginBottom: 16 }}>
                We&apos;ll map your growth opportunity in 30 minutes.
              </h2>
              <p style={{ fontSize: 14, color: 'var(--sg-muted)', lineHeight: 1.6, marginBottom: 28 }}>
                A strategist reviews your current channels, unit economics, and growth ceiling — then recommends the right starting point. No pitch deck. Just a map.
              </p>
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
                Book a free strategy call →
              </Link>
            </div>
            <ImageBox ratio="4/3" label="strategist" />
          </div>
        </Inner>
      </section>

      <Footer />
    </>
  )
}
