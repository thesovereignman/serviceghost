import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Section, Inner } from '@/components/marketing/primitives'
import { ContactForm } from '@/components/marketing/contact-form'

export const metadata = { title: 'Get a demo' }

const WHAT_TO_EXPECT = [
  { n: '01', title: '30-minute strategy session', desc: 'A real conversation about your growth ceiling, current channels, and what\'s holding you back.' },
  { n: '02', title: 'A custom growth map', desc: 'We\'ll identify the two or three moves that would have the highest impact for your specific business.' },
  { n: '03', title: 'A clear proposal', desc: 'If it\'s a fit, we\'ll send a scoped proposal within 48 hours. No vague retainers.' },
]

export default function ContactPage() {
  return (
    <>
      <Nav />

      <Section style={{ padding: '72px 0 80px' }}>
        <Inner>
          <div className="sg-cols-text-image" style={{ gap: 80, alignItems: 'start' }}>

            {/* Left column */}
            <div>
              <Eyebrow>Get a demo</Eyebrow>
              <h1 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 600, letterSpacing: 0, margin: '0 0 18px', lineHeight: 1.1, color: 'var(--sg-ink)' }}>
                Let&apos;s map your growth opportunity.
              </h1>
              <p style={{ fontSize: 15, color: 'var(--sg-muted)', lineHeight: 1.7, marginBottom: 48 }}>
                We take 12 new clients per quarter. Each one gets a dedicated strategist and a system built around their specific numbers — not a template.
              </p>

              <Eyebrow>What to expect</Eyebrow>
              <div style={{ display: 'grid', gap: 28 }}>
                {WHAT_TO_EXPECT.map((item) => (
                  <div key={item.n} style={{ display: 'grid', gridTemplateColumns: '40px 1fr', gap: 16 }}>
                    <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 12, color: 'var(--sg-muted)', paddingTop: 2 }}>{item.n}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 4 }}>{item.title}</div>
                      <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.5 }}>{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right column — form */}
            <ContactForm />

          </div>
        </Inner>
      </Section>

      <Footer />
    </>
  )
}
