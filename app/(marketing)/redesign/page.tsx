import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Chip, Section, Inner } from '@/components/marketing/primitives'
import { RedesignLeadForm } from '@/components/marketing/redesign-form'

export const metadata = {
  title: 'Website redesign in 24 hours — $199 flat | Service Ghost',
  description:
    'Your outdated website is costing you customers. We redesign it with AI — live in 24 hours, $199 flat — and you see the new site before you pay a cent.',
}

const PROBLEMS = [
  {
    n: '01',
    title: 'Customers judge in 3 seconds',
    desc: 'They Google you, land on a site that looks ten years old, and call the competitor whose site doesn’t. You never find out it happened.',
  },
  {
    n: '02',
    title: 'It breaks on phones',
    desc: 'Most local searches happen on a phone. If visitors have to pinch-zoom to find your number, a chunk of them simply won’t.',
  },
  {
    n: '03',
    title: 'The quotes are absurd',
    desc: 'Agencies quote $3,000–$8,000 and six weeks of meetings. So the redesign gets postponed every year, and the site keeps costing you quietly.',
  },
]

const STEPS = [
  {
    n: '01',
    title: 'Send us your site',
    desc: 'Drop your web address in the form below. That’s the whole job on your end — we rebuild from your existing content, photos, and brand.',
  },
  {
    n: '02',
    title: 'Preview it free',
    desc: 'We email you a private link to your redesigned homepage. Look at it on your phone, show your spouse, take your time. If you don’t want it, close the tab — it costs nothing.',
  },
  {
    n: '03',
    title: 'Approve it — live in 24 hours',
    desc: 'Say go, and the full redesign is live within 24 hours for $199 flat. Your old site stays untouched until the moment you approve the switch.',
  },
]

const STACK = [
  { item: 'Full redesign of up to 5 pages, rebuilt from your existing content', value: '$1,500' },
  { item: 'Mobile optimization — works on every phone', value: '$400' },
  { item: 'Speed pass — loads in under 2 seconds', value: '$300' },
  { item: 'Copy polish — your words, tightened so visitors act', value: '$350' },
  { item: 'Web Presence Report — how you score against local competitors', value: '$200' },
  { item: 'One full round of revisions', value: '$250' },
]

const GUARANTEES = [
  {
    title: 'See it before you pay',
    desc: 'Your redesigned homepage is built before you spend a cent. If you don’t want it, walk away — no invoice, no follow-up pressure.',
  },
  {
    title: 'Your current site stays untouched',
    desc: 'Nothing changes on your live site until the moment you approve the new one. Zero risk of downtime or a half-finished swap.',
  },
  {
    title: '100% money-back guarantee',
    desc: 'If you don’t love the final result after your revision round, you get a full refund and we put everything back exactly the way it was.',
  },
]

const FAQS = [
  {
    q: 'Is it really $199? What’s the catch?',
    a: 'It’s really $199, flat. AI does the heavy lifting on layout and rebuild, which is why we can charge a tenth of an agency. The honest "catch": we hope you’ll like working with us enough to let us host and maintain the site afterward — that part is optional, from $49/month, and you can take your redesigned site elsewhere instead.',
  },
  {
    q: 'What does the 24 hours cover?',
    a: 'The clock starts when you approve your preview. Within 24 hours the full redesign — up to 5 pages — is live on your domain.',
  },
  {
    q: 'Will I lose my content, photos, or Google ranking?',
    a: 'No. We rebuild from your existing content and keep your page addresses intact (or redirect them properly), so search engines keep treating you the way they do today — usually better, because the new site is faster and mobile-friendly.',
  },
  {
    q: 'What if I want changes?',
    a: 'One full revision round is included. Tell us everything you’d change after seeing the live site, and we’ll do it in one pass.',
  },
  {
    q: 'What kind of sites is this NOT for?',
    a: 'Online stores, web apps, and sites needing custom functionality like member portals. This is for businesses whose site exists to make the phone ring — trades, restaurants, clinics, local services. If you need a 50-product store, we’re not your guys, and we’ll tell you so.',
  },
  {
    q: 'Do I have to move my hosting or domain?',
    a: 'No. We can deploy to your existing hosting, or — if you take the optional hosting plan — we handle everything and your domain simply points at the new site.',
  },
  {
    q: 'What happens after my site is live?',
    a: 'It’s yours. If you want us to keep it fast, secure, and updated — and make edits when you need them — hosting and maintenance starts at $49/month. Optional, cancel anytime.',
  },
]

export default function RedesignPage() {
  return (
    <>
      <Nav />

      {/* Hero */}
      <Section style={{ padding: '72px 0 56px' }}>
        <Inner>
          <div className="sg-hero-grid">
            <div>
              <Eyebrow>Website redesign — $199 flat</Eyebrow>
              <h1
                style={{
                  fontSize: 'clamp(38px, 5vw, 58px)',
                  fontWeight: 600,
                  lineHeight: 1.08,
                  maxWidth: 640,
                  margin: '0 0 22px',
                  color: 'var(--sg-ink)',
                }}
              >
                Your website is costing you customers. We already know how to fix it.
              </h1>
              <p style={{ fontSize: 17, color: 'var(--sg-muted)', maxWidth: 520, lineHeight: 1.55, margin: '0 0 18px' }}>
                Enter your web address and see your redesigned homepage — free. Like it? It&apos;s
                live in 24 hours for $199 flat. You see the new site before you pay anything.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
                <Chip tone="yellow">$199 flat — no surprises</Chip>
                <Chip tone="mint">Live in 24 hours</Chip>
                <Chip tone="coral">Preview before you pay</Chip>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link
                  href="#get-started"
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
                  Show me my new website →
                </Link>
                <Link
                  href="#included"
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
                  See what&apos;s included
                </Link>
              </div>
            </div>

            {/* Before/after sketch */}
            <div style={{ display: 'grid', gap: 12 }}>
              <div
                style={{
                  border: '1px solid var(--sg-line)',
                  borderRadius: 6,
                  padding: 16,
                  background: '#efe9da',
                  color: 'var(--sg-muted)',
                  fontFamily: 'var(--sg-font-mono)',
                  fontSize: 11,
                }}
              >
                <div style={{ textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>
                  Before — your site today
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  {[88, 64, 76].map((w) => (
                    <div key={w} style={{ height: 10, width: `${w}%`, background: '#d8d0bc', borderRadius: 2 }} />
                  ))}
                  <div style={{ fontSize: 10, marginTop: 8 }}>Built 2014 · slow · broken on phones</div>
                </div>
              </div>
              <div
                style={{
                  border: '1px solid var(--sg-ink)',
                  borderRadius: 6,
                  padding: 16,
                  background: '#fffdf5',
                  color: 'var(--sg-ink)',
                  fontFamily: 'var(--sg-font-mono)',
                  fontSize: 11,
                  boxShadow: '0 18px 36px rgba(22,22,22,.08)',
                }}
              >
                <div style={{ textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10, color: 'var(--sg-muted)' }}>
                  After — 24 hours later
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <div style={{ height: 14, width: '70%', background: 'var(--sg-accent)', borderRadius: 2 }} />
                  {[92, 58].map((w) => (
                    <div key={w} style={{ height: 10, width: `${w}%`, background: '#ece6d6', borderRadius: 2 }} />
                  ))}
                  <div style={{ fontSize: 10, marginTop: 8 }}>Fast · mobile-first · built to make the phone ring</div>
                </div>
              </div>
            </div>
          </div>
        </Inner>
      </Section>

      {/* Problem */}
      <Section>
        <Inner>
          <Eyebrow>The real cost of an outdated site</Eyebrow>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 600, margin: '0 0 40px', color: 'var(--sg-ink)', maxWidth: 560, lineHeight: 1.15 }}>
            You don&apos;t see the customers an old website loses. They just never call.
          </h2>
          <div className="sg-grid-3" style={{ gap: 20 }}>
            {PROBLEMS.map((p) => (
              <div key={p.n} style={{ border: '1px solid var(--sg-line)', borderRadius: 8, padding: 24, background: 'var(--sg-card)' }}>
                <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 12, color: 'var(--sg-muted)', marginBottom: 12 }}>{p.n}</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 8 }}>{p.title}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.6 }}>{p.desc}</div>
              </div>
            ))}
          </div>
        </Inner>
      </Section>

      {/* How it works */}
      <Section>
        <Inner>
          <Eyebrow>How it works</Eyebrow>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 600, margin: '0 0 40px', color: 'var(--sg-ink)', maxWidth: 520, lineHeight: 1.15 }}>
            Three steps. One of them is yours.
          </h2>
          <div className="sg-grid-3" style={{ gap: 20 }}>
            {STEPS.map((s) => (
              <div key={s.n} style={{ display: 'grid', gridTemplateColumns: '40px 1fr', gap: 16, alignItems: 'start' }}>
                <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 13, color: 'var(--sg-ink)', border: '1px solid var(--sg-line)', borderRadius: 99, width: 36, height: 36, display: 'grid', placeItems: 'center', background: 'var(--sg-card)' }}>
                  {s.n}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 8 }}>{s.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.6 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </Inner>
      </Section>

      {/* What's included */}
      <Section style={{ background: 'var(--sg-bg-2)' }}>
        <Inner>
          <div id="included" style={{ position: 'relative', top: -90 }} aria-hidden="true" />
          <Eyebrow>What $199 buys</Eyebrow>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 600, margin: '0 0 12px', color: 'var(--sg-ink)', maxWidth: 560, lineHeight: 1.15 }}>
            Everything an agency quotes thousands for. One flat price.
          </h2>
          <p style={{ fontSize: 15, color: 'var(--sg-muted)', maxWidth: 520, lineHeight: 1.6, margin: '0 0 36px' }}>
            AI does the heavy lifting on the rebuild; a human reviews every page before it ships.
            That&apos;s the whole trick — no offshore team, no $5,000 invoice.
          </p>
          <div style={{ border: '1px solid var(--sg-line)', borderRadius: 8, overflow: 'hidden', background: 'var(--sg-card)', maxWidth: 720 }}>
            {STACK.map((row, i) => (
              <div
                key={row.item}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 16,
                  padding: '14px 20px',
                  borderTop: i === 0 ? 'none' : '1px solid var(--sg-line)',
                  fontSize: 13,
                  alignItems: 'center',
                }}
              >
                <span style={{ color: 'var(--sg-ink)' }}>{row.item}</span>
                <span style={{ fontFamily: 'var(--sg-font-mono)', color: 'var(--sg-muted)' }}>{row.value}</span>
              </div>
            ))}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: 16,
                padding: '16px 20px',
                borderTop: '1px solid var(--sg-ink)',
                background: '#161616',
                color: '#f5f1e8',
                fontSize: 14,
                fontWeight: 600,
                alignItems: 'center',
              }}
            >
              <span>
                Typical agency quote: $3,000+ — your price:{' '}
                <span style={{ color: 'var(--sg-accent)' }}>$199 flat</span>
              </span>
              <Link
                href="#get-started"
                style={{
                  background: 'var(--sg-accent)',
                  border: '1px solid var(--sg-accent)',
                  color: 'var(--sg-ink)',
                  padding: '8px 14px',
                  borderRadius: 4,
                  fontSize: 13,
                  fontWeight: 500,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                Start free →
              </Link>
            </div>
          </div>
        </Inner>
      </Section>

      {/* Risk reversal */}
      <Section>
        <Inner>
          <Eyebrow>Zero-risk, spelled out</Eyebrow>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 600, margin: '0 0 40px', color: 'var(--sg-ink)', maxWidth: 520, lineHeight: 1.15 }}>
            The risk is on us. All of it.
          </h2>
          <div className="sg-grid-3" style={{ gap: 20 }}>
            {GUARANTEES.map((g) => (
              <div key={g.title} style={{ border: '1px solid var(--sg-line)', borderRadius: 8, padding: 24, background: 'var(--sg-card)' }}>
                <div style={{ fontSize: 18, marginBottom: 12 }}>✓</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 8 }}>{g.title}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.6 }}>{g.desc}</div>
              </div>
            ))}
          </div>

          {/* Damaging admission */}
          <div
            style={{
              marginTop: 32,
              border: '1px dashed var(--sg-line)',
              borderRadius: 8,
              padding: '20px 24px',
              fontSize: 13,
              color: 'var(--sg-muted)',
              lineHeight: 1.7,
              maxWidth: 720,
            }}
          >
            <strong style={{ color: 'var(--sg-ink)' }}>Who this is not for:</strong> online stores,
            web apps, or anything needing custom functionality like booking engines with payments or
            member portals. This is for businesses whose website exists to make the phone ring. If
            that&apos;s not you, we&apos;ll say so instead of taking your money.
          </div>
        </Inner>
      </Section>

      {/* FAQ */}
      <Section style={{ background: 'var(--sg-bg-2)' }}>
        <Inner>
          <Eyebrow>Questions, answered straight</Eyebrow>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 600, margin: '0 0 40px', color: 'var(--sg-ink)', maxWidth: 480, lineHeight: 1.15 }}>
            Everything people ask before saying yes.
          </h2>
          <div style={{ display: 'grid', gap: 0, maxWidth: 760, border: '1px solid var(--sg-line)', borderRadius: 8, background: 'var(--sg-card)', overflow: 'hidden' }}>
            {FAQS.map((f, i) => (
              <details key={f.q} style={{ borderTop: i === 0 ? 'none' : '1px solid var(--sg-line)' }}>
                <summary
                  style={{
                    padding: '18px 22px',
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'var(--sg-ink)',
                    cursor: 'pointer',
                    listStyle: 'none',
                  }}
                >
                  {f.q}
                </summary>
                <div style={{ padding: '0 22px 18px', fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.7 }}>
                  {f.a}
                </div>
              </details>
            ))}
          </div>
        </Inner>
      </Section>

      {/* Final CTA + lead form */}
      <Section style={{ background: '#161616' }}>
        <Inner>
          <div id="get-started" style={{ position: 'relative', top: -90 }} aria-hidden="true" />
          <div className="sg-cols-text-image" style={{ gap: 60, alignItems: 'start' }}>
            <div>
              <Eyebrow light>Free preview — no payment details</Eyebrow>
              <h2 style={{ fontSize: 'clamp(30px, 4vw, 46px)', fontWeight: 600, margin: '0 0 18px', color: '#f5f1e8', lineHeight: 1.12, maxWidth: 480 }}>
                See what your business looks like with a website that pulls its weight.
              </h2>
              <p style={{ fontSize: 15, color: '#bdb59d', lineHeight: 1.7, maxWidth: 440, margin: '0 0 24px' }}>
                Drop your web address. We&apos;ll send a private preview of your redesigned
                homepage — free, no call required. If you love it, the full site is live in
                24 hours for $199 flat. If you don&apos;t, you&apos;ve lost nothing.
              </p>
              <p style={{ fontSize: 13, color: '#8d877a', lineHeight: 1.7, maxWidth: 440 }}>
                P.S. You don&apos;t pay until you&apos;ve seen and approved the full redesign. Your
                current site stays exactly as it is until you say go.
              </p>
            </div>
            <RedesignLeadForm />
          </div>
        </Inner>
      </Section>

      <Footer />
    </>
  )
}
