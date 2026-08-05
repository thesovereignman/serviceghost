import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Inner } from '@/components/marketing/primitives'

export const metadata = { title: 'The SaaS Intentionality Manifesto' }

const TOC = [
  { n: '§1', label: 'Cognitive' },
  { n: '§2', label: 'Emotional' },
  { n: '§3', label: 'Temporal' },
  { n: '§4', label: 'Philosophical' },
  { n: '§5', label: 'Soul Matrix' },
  { n: '§6', label: 'Checklist' },
]

const PRINCIPLES = [
  {
    section: '§1',
    title: 'Cognitive Sovereignty',
    bg: 'var(--sg-bg)',
    items: [
      { label: 'Attention is finite', desc: 'Every UI element competes for the same fixed budget of human attention. Spend it deliberately.' },
      { label: 'Defaults are decisions', desc: 'What you ship by default is a value judgment about what matters. Own it.' },
      { label: 'Complexity is not depth', desc: 'A product that takes 3 weeks to learn has failed the user on day 1.' },
      { label: 'Clarity scales', desc: 'Simple systems compound. Complex systems fragment.' },
    ],
  },
  {
    section: '§2',
    title: 'Emotional Honesty',
    bg: 'var(--sg-bg-2)',
    items: [
      { label: 'Fear is a dark pattern', desc: 'Building on user anxiety — FOMO, status anxiety, imposter syndrome — is a short-term extraction that destroys long-term trust.' },
      { label: 'Confidence transfers', desc: 'When your product is confident in its design, users feel confident using it. Ambiguity breeds anxiety.' },
      { label: 'Celebrate real wins', desc: 'Don\'t gamify. Don\'t streak. Show users the actual outcome their effort produced.' },
      { label: 'Support is a product surface', desc: 'The moment a user needs help is a product failure. Fix the product.' },
    ],
  },
  {
    section: '§3',
    title: 'Temporal Respect',
    bg: 'var(--sg-bg)',
    items: [
      { label: 'Ship weekly, not quarterly', desc: 'The team that ships every Friday is three times more aligned with reality than the team that ships every quarter.' },
      { label: 'Compound beats spike', desc: 'A 2% weekly improvement outperforms a 50% launch spike over any meaningful timeframe.' },
      { label: 'Downtime is debt', desc: 'Every minute your product is unavailable is a withdrawal from a trust account you can\'t top up overnight.' },
      { label: 'Changelogs are contracts', desc: 'When you change behavior, tell users. When you break behavior, apologize first, explain second.' },
    ],
  },
  {
    section: '§4',
    title: 'Philosophical Foundations',
    bg: 'var(--sg-bg-2)',
    items: [
      { label: 'Outcomes over outputs', desc: 'Features are not products. Revenue is not growth. Retention is not satisfaction.' },
      { label: 'Agents are not features', desc: 'An AI agent that runs unsupervised is a product decision with moral weight. Treat it accordingly.' },
      { label: 'Data is borrowed', desc: 'User data is given to you in trust for a specific purpose. Use it only for that purpose.' },
      { label: 'The company is the product', desc: 'Users don\'t just buy what you build. They buy the team, the culture, the trajectory.' },
    ],
  },
]

const SOUL_MATRIX = [
  { dimension: 'Billing', extractive: 'Maximize LTV per seat', intentional: 'Charge for delivered outcomes' },
  { dimension: 'Notifications', extractive: 'Maximize DAU through pings', intentional: 'Alert only when action required' },
  { dimension: 'Onboarding', extractive: 'Get to paywall ASAP', intentional: 'Get to first value ASAP' },
  { dimension: 'Support', extractive: 'Deflect tickets with AI', intentional: 'Resolve the underlying confusion' },
  { dimension: 'Data', extractive: 'Collect everything, use later', intentional: 'Collect only what serves the user' },
  { dimension: 'Pricing', extractive: 'Obscure true cost', intentional: 'Make the math obvious' },
]

const CHECKLIST = [
  'Does this feature serve the user\'s goal or the company\'s engagement metric?',
  'Would we be comfortable if users could see exactly how we use their data?',
  'If we shipped nothing else this month, would users be better or worse off?',
  'Does our support queue teach us more than our analytics dashboard?',
]

const SIGNATURES = [
  'Sam Okafor', 'Mira Davies', 'Wren Halevi', 'Jordan Park', 'Casey Tran', 'Riley Moss',
  'Alex Keene', 'Morgan Bliss', 'Sasha Petrov', 'Drew Callahan', 'Blair Nomura', 'Quinn Farrow',
  'Reese Holloway', 'Avery Strand', 'Lennox Addo', 'Sage Watkins', 'Cam Fischer', 'Jules Torres',
  'Noor Ibrahim', 'Eli Strand', 'Charlie Rhodes', 'Frankie Bell', 'Arlo West', 'Sunday Osei',
]

export default function ManifestoPage() {
  return (
    <>
      <Nav />

      {/* Dark hero */}
      <section
        style={{
          background: 'var(--sg-dark)',
          padding: '100px 0 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Watermark § */}
        <div
          style={{
            position: 'absolute',
            right: '-40px',
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: 'clamp(220px, 40vw, 480px)',
            fontWeight: 600,
            fontStyle: 'italic',
            fontFamily: 'var(--sg-font-serif)',
            color: 'transparent',
            WebkitTextStroke: '1px #2a2a2a',
            lineHeight: 1,
            userSelect: 'none',
            pointerEvents: 'none',
          }}
        >
          §
        </div>

        <Inner>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-accent)', marginBottom: 24 }}>
            Service Ghost · 2026
          </div>
          <h1
            style={{
              fontSize: 'clamp(36px, 6vw, 72px)',
              fontWeight: 600,
              letterSpacing: 0,
              color: '#fff',
              lineHeight: 1.05,
              maxWidth: 800,
              marginBottom: 24,
            }}
          >
            The SaaS Intentionality Manifesto
          </h1>
          <p
            style={{
              fontSize: 18,
              color: '#9c978a',
              maxWidth: 560,
              lineHeight: 1.7,
              fontStyle: 'italic',
              fontFamily: 'var(--sg-font-serif)',
            }}
          >
            Six principles for building software that serves people, not metrics.
          </p>
        </Inner>
      </section>

      {/* Table of contents */}
      <section style={{ background: '#0e0e0e', borderBottom: '1px solid #2a2a2a', padding: '0' }}>
        <Inner>
          <div className="sg-grid-6">
            {TOC.map((t, i) => (
              <div
                key={t.n}
                style={{
                  padding: '20px 24px',
                  borderRight: i < TOC.length - 1 ? '1px solid #2a2a2a' : 'none',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, color: 'var(--sg-accent)', marginBottom: 4 }}>{t.n}</div>
                <div style={{ fontSize: 13, color: '#c5c1b5' }}>{t.label}</div>
              </div>
            ))}
          </div>
        </Inner>
      </section>

      {/* Principle sections */}
      {PRINCIPLES.map((p) => (
        <section key={p.section} style={{ background: p.bg, borderBottom: '1px solid var(--sg-line)', padding: '72px 0' }}>
          <Inner>
            <div className="sg-manifesto-row">
              <div className="sg-manifesto-label">
                <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 28, fontWeight: 600, color: 'var(--sg-accent)', marginBottom: 8 }}>{p.section}</div>
                <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--sg-ink)', lineHeight: 1.2 }}>{p.title}</div>
              </div>
              <div style={{ display: 'grid', gap: 0 }}>
                {p.items.map((item, i) => (
                  <div
                    key={item.label}
                    style={{
                      padding: '24px 0',
                      borderBottom: i < p.items.length - 1 ? '1px solid var(--sg-line)' : 'none',
                    }}
                  >
                    <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 6 }}>{item.label}</div>
                    <div style={{ fontSize: 14, color: 'var(--sg-muted)', lineHeight: 1.6 }}>{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </Inner>
        </section>
      ))}

      {/* Soul Matrix */}
      <section style={{ background: 'var(--sg-dark)', padding: '80px 0' }}>
        <Inner>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-accent)', marginBottom: 12 }}>
            §5
          </div>
          <h2 style={{ fontSize: 36, fontWeight: 600, color: '#fff', marginBottom: 8, lineHeight: 1.2 }}>The Soul Matrix</h2>
          <p style={{ fontSize: 14, color: '#9c978a', marginBottom: 40 }}>Extractive vs. intentional product decisions, side by side.</p>
          <div className="sg-table-scroll" style={{ border: '1px solid #2a2a2a', borderRadius: 8, overflow: 'auto hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', minWidth: 600, background: '#0e0e0e', borderBottom: '1px solid #2a2a2a', padding: '12px 20px' }}>
              {['Dimension', 'Extractive', 'Intentional'].map((h) => (
                <div key={h} style={{ fontSize: 11, fontFamily: 'var(--sg-font-mono)', letterSpacing: '.1em', textTransform: 'uppercase', color: '#6b6b67' }}>{h}</div>
              ))}
            </div>
            {SOUL_MATRIX.map((row, i) => (
              <div
                key={row.dimension}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  minWidth: 600,
                  padding: '16px 20px',
                  borderBottom: i < SOUL_MATRIX.length - 1 ? '1px solid #2a2a2a' : 'none',
                  background: i % 2 === 0 ? '#161616' : '#111',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{row.dimension}</div>
                <div style={{ fontSize: 13, color: '#ff6b4a' }}>{row.extractive}</div>
                <div style={{ fontSize: 13, color: '#2bd482' }}>{row.intentional}</div>
              </div>
            ))}
          </div>
        </Inner>
      </section>

      {/* Checklist */}
      <section style={{ background: 'var(--sg-accent)', borderTop: '1px solid var(--sg-ink)', borderBottom: '1px solid var(--sg-ink)', padding: '72px 0' }}>
        <Inner>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-ink)', opacity: 0.6, marginBottom: 12 }}>
            §6
          </div>
          <h2 style={{ fontSize: 32, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 32, lineHeight: 1.2 }}>Agent Implementation Checklist</h2>
          <div style={{ display: 'grid', gap: 16, maxWidth: 720 }}>
            {CHECKLIST.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: 20,
                    height: 20,
                    border: '2px solid var(--sg-ink)',
                    borderRadius: 3,
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                />
                <div style={{ fontSize: 15, color: 'var(--sg-ink)', lineHeight: 1.5 }}>{item}</div>
              </div>
            ))}
          </div>
        </Inner>
      </section>

      {/* Signatures */}
      <section style={{ background: 'var(--sg-bg-2)', borderBottom: '1px solid var(--sg-line)', padding: '72px 0' }}>
        <Inner>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-muted)', marginBottom: 28 }}>
            Signed by 24 practitioners
          </div>
          <div className="sg-grid-6" style={{ gap: 12, marginBottom: 40 }}>
            {SIGNATURES.map((name) => (
              <div
                key={name}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 6,
                  padding: '10px 12px',
                  fontSize: 12,
                  color: 'var(--sg-ink)',
                  fontFamily: 'var(--sg-font-mono)',
                }}
              >
                {name}
              </div>
            ))}
          </div>
          <Link
            href="/contact"
            style={{
              background: 'var(--sg-ink)',
              color: '#f5f1e8',
              padding: '12px 24px',
              borderRadius: 4,
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            Add your name →
          </Link>
        </Inner>
      </section>

      <Footer />
    </>
  )
}
