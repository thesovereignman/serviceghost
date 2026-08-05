import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, ImageBox, Stat, Section, Inner } from '@/components/marketing/primitives'

export const metadata = { title: 'About' }

const TEAM = [
  { name: 'Sam Okafor', role: 'Co-founder & CEO', bg: '#e6dfc9' },
  { name: 'Mira Davies', role: 'Co-founder & CPO', bg: '#d6f5e3' },
  { name: 'Wren Halevi', role: 'Head of Strategy', bg: '#ffe2d8' },
  { name: 'Jordan Park', role: 'Head of Engineering', bg: '#e2e5ff' },
  { name: 'Casey Tran', role: 'Lead Designer', bg: '#fff1a8' },
  { name: 'Riley Moss', role: 'Growth Lead', bg: '#e6dfc9' },
]

const VALUES = [
  { title: 'Ship, don\'t pitch', desc: 'We measure ourselves by what went live this week, not what we\'re planning to build.' },
  { title: 'Outcomes over hours', desc: 'Billing tied to results isn\'t just a sales pitch — it\'s how we stay honest about what works.' },
  { title: 'SMBs deserve enterprise tools', desc: 'Franchise-grade AI shouldn\'t require a franchise budget. We\'re fixing that.' },
  { title: 'Compound, don\'t sprint', desc: 'We build systems that improve week over week, not campaigns that peak and crash.' },
]

export default function AboutPage() {
  return (
    <>
      <Nav />

      {/* Hero */}
      <Section style={{ padding: '80px 0 64px' }}>
        <Inner>
          <div className="sg-cols-text-image" style={{ gap: 64 }}>
            <div>
              <Eyebrow>About Service Ghost</Eyebrow>
              <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 600, letterSpacing: 0, margin: '0 0 20px', lineHeight: 1.1, color: 'var(--sg-ink)' }}>
                We are the growth team SMBs hire when they don&apos;t want to hire a growth team.
              </h1>
              <p style={{ fontSize: 15, color: 'var(--sg-muted)', lineHeight: 1.7 }}>
                Founded in 2024. Bootstrapped. Built by ex-agency operators who got tired of selling decks instead of shipping results. Service Ghost runs on agents, bills on outcomes, and takes 12 clients per quarter.
              </p>
            </div>
            <ImageBox ratio="4/3" label="founders" />
          </div>
        </Inner>
      </Section>

      {/* Stats */}
      <section style={{ background: 'var(--sg-bg-2)', borderTop: '1px solid var(--sg-line)', borderBottom: '1px solid var(--sg-line)', padding: '48px 0' }}>
        <Inner>
          <div className="sg-grid-4" style={{ gap: 32 }}>
            <Stat num="Money trades" label="Roof · HVAC · Plumbing · Electrical" accent />
            <Stat num="72h" label="Site launch target" />
            <Stat num="$0" label="Venture funded (bootstrapped)" />
            <Stat num="2024" label="Founded" />
          </div>
        </Inner>
      </section>

      {/* Mission */}
      <Section style={{ padding: '80px 0' }}>
        <Inner>
          <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
            <Eyebrow>Mission</Eyebrow>
            <blockquote style={{ fontSize: 32, fontWeight: 400, fontStyle: 'italic', fontFamily: 'var(--sg-font-serif)', color: 'var(--sg-ink)', lineHeight: 1.4, margin: '0 0 24px' }}>
              &ldquo;Every local business deserves a growth system that compounds — not a campaign that exhausts.&rdquo;
            </blockquote>
            <p style={{ fontSize: 15, color: 'var(--sg-muted)', lineHeight: 1.7 }}>
              The average SMB spends 14 hours a week on marketing tasks that generate zero new revenue. We automate the grunt work, compound the signal, and give those hours back to the people who built the business.
            </p>
          </div>
        </Inner>
      </Section>

      {/* Team */}
      <section style={{ background: 'var(--sg-bg-2)', borderTop: '1px solid var(--sg-line)', borderBottom: '1px solid var(--sg-line)', padding: '72px 0' }}>
        <Inner>
          <Eyebrow>Team</Eyebrow>
          <h2 style={{ fontSize: 32, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 40 }}>The people behind the agents.</h2>
          <div className="sg-grid-3" style={{ gap: 20 }}>
            {TEAM.map((member) => (
              <div
                key={member.name}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 8,
                  padding: 20,
                }}
              >
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: member.bg, border: '1px solid var(--sg-line)', marginBottom: 14 }} />
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 4 }}>{member.name}</div>
                <div style={{ fontSize: 12, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)' }}>{member.role}</div>
              </div>
            ))}
          </div>
        </Inner>
      </section>

      {/* Values */}
      <Section style={{ padding: '72px 0' }}>
        <Inner>
          <Eyebrow>Values</Eyebrow>
          <h2 style={{ fontSize: 32, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 40 }}>How we work.</h2>
          <div className="sg-grid-2" style={{ gap: 24 }}>
            {VALUES.map((v) => (
              <div
                key={v.title}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 6,
                  padding: 24,
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 8 }}>{v.title}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.6 }}>{v.desc}</div>
              </div>
            ))}
          </div>
        </Inner>
      </Section>

      {/* Join us CTA */}
      <section style={{ background: 'var(--sg-dark)', padding: '72px 0' }}>
        <Inner style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 32, fontWeight: 600, color: '#fff', marginBottom: 12 }}>Join us.</h2>
          <p style={{ fontSize: 15, color: '#9c978a', marginBottom: 28, maxWidth: 420, margin: '0 auto 28px' }}>
            We&apos;re small, remote-first, and obsessed with compounding. We hire for judgment, not credentials.
          </p>
          <Link
            href="/contact"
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
            See open roles →
          </Link>
        </Inner>
      </section>

      <Footer />
    </>
  )
}
