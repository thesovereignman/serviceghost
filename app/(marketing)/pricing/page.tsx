import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Section, Inner } from '@/components/marketing/primitives'
import { PricingPlans } from '@/components/marketing/PricingPlans'

export const metadata = { title: 'Pricing' }

const COMPARE_ROWS = [
  { label: 'Products included', solo: '1', growth: '3', outcomes: 'All 6' },
  { label: 'Ad accounts', solo: '2', growth: 'Unlimited', outcomes: 'Unlimited' },
  { label: 'Strategy calls', solo: 'Monthly', growth: 'Weekly', outcomes: 'On-demand' },
  { label: 'Creative Studio', solo: '—', growth: '✓', outcomes: '✓' },
  { label: 'Custom agents', solo: '—', growth: '—', outcomes: '✓' },
  { label: 'Outcome billing', solo: '—', growth: '—', outcomes: '✓' },
  { label: 'Dedicated strategist', solo: '—', growth: '—', outcomes: '✓' },
]

const FAQS = [
  { q: 'What does "outcome-based billing" mean?', a: 'On the Outcomes plan, a portion of our fee is tied to hitting agreed KPIs — ROAS targets, CPL ceilings, booking volume. If we miss, you don\'t pay the performance component.' },
  { q: 'How quickly will I see results?', a: 'Most clients see measurable movement in week 1. Meaningful ROAS improvement typically shows by week 6. We set baseline expectations during onboarding.' },
  { q: 'Can I start with Solo and upgrade?', a: 'Yes. You can add product modules or upgrade tiers at any time. Your data and campaign history carry over.' },
  { q: 'Do you require a contract?', a: 'Solo and Growth are month-to-month. Outcomes contracts are typically 6–12 months with a performance exit clause.' },
  { q: 'What platforms do you run ads on?', a: 'Meta (Facebook + Instagram), Google (Search + Performance Max), and optionally TikTok, YouTube, and connected TV depending on your vertical.' },
]

export default function PricingPage() {
  return (
    <>
      <Nav active="Pricing" />

      {/* Hero */}
      <Section style={{ padding: '72px 0 56px' }}>
        <Inner style={{ textAlign: 'center' }}>
          <Eyebrow>Pricing</Eyebrow>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 600, letterSpacing: '-.03em', margin: '0 auto 16px', lineHeight: 1.1, color: 'var(--sg-ink)', maxWidth: 560 }}>
            Less than one in-house hire.
          </h1>
          <p style={{ fontSize: 16, color: 'var(--sg-muted)', maxWidth: 440, margin: '0 auto 32px', lineHeight: 1.6 }}>
            No hidden fees. No long-term lock-in on the base plans. Billing on outcomes, not time.
          </p>
        </Inner>
      </Section>

      <PricingPlans />

      {/* Compare table */}
      <section style={{ background: 'var(--sg-bg-2)', borderTop: '1px solid var(--sg-line)', borderBottom: '1px solid var(--sg-line)', padding: '72px 0' }}>
        <Inner>
          <Eyebrow>Compare plans</Eyebrow>
          <h2 style={{ fontSize: 28, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 32 }}>What&apos;s included</h2>
          <div className="sg-table-scroll" style={{ border: '1px solid var(--sg-line)', borderRadius: 8, overflow: 'hidden auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', minWidth: 560, background: 'var(--sg-card)', borderBottom: '1px solid var(--sg-line)', padding: '12px 20px' }}>
              <div />
              {['Solo', 'Growth', 'Outcomes'].map((t) => (
                <div key={t} style={{ fontSize: 12, fontWeight: 600, fontFamily: 'var(--sg-font-mono)', textAlign: 'center', color: 'var(--sg-ink)' }}>{t}</div>
              ))}
            </div>
            {COMPARE_ROWS.map((row, i) => (
              <div
                key={row.label}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1fr',
                  minWidth: 560,
                  padding: '12px 20px',
                  borderBottom: i < COMPARE_ROWS.length - 1 ? '1px solid var(--sg-line)' : 'none',
                  background: i % 2 === 0 ? 'var(--sg-card)' : 'var(--sg-bg-2)',
                }}
              >
                <div style={{ fontSize: 13, color: 'var(--sg-ink)' }}>{row.label}</div>
                {(['solo', 'growth', 'outcomes'] as const).map((col) => {
                  const v = row[col]
                  return (
                    <div key={col} style={{ fontSize: 13, color: v === '—' ? 'var(--sg-line-2)' : 'var(--sg-ink)', textAlign: 'center', fontFamily: 'var(--sg-font-mono)' }}>{v}</div>
                  )
                })}
              </div>
            ))}
          </div>
        </Inner>
      </section>

      {/* FAQ */}
      <Section style={{ padding: '72px 0' }}>
        <Inner>
          <Eyebrow>FAQ</Eyebrow>
          <h2 style={{ fontSize: 28, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 32 }}>Common questions</h2>
          <div style={{ display: 'grid', gap: 0, maxWidth: 720 }}>
            {FAQS.map((faq, i) => (
              <div
                key={faq.q}
                style={{
                  padding: '20px 0',
                  borderBottom: i < FAQS.length - 1 ? '1px solid var(--sg-line)' : 'none',
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 8 }}>{faq.q}</div>
                <div style={{ fontSize: 14, color: 'var(--sg-muted)', lineHeight: 1.6 }}>{faq.a}</div>
              </div>
            ))}
          </div>
        </Inner>
      </Section>

      <Footer />
    </>
  )
}
