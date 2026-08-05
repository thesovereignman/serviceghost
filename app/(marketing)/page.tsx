import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Chip, ImageBox, LogoWall, Stat, Section, Inner } from '@/components/marketing/primitives'
import { PRODUCTS, BLOG_POSTS } from '@/components/marketing/data'

export const metadata = { title: 'Service Ghost — Marketing on autopilot' }

export default function HomePage() {
  return (
    <>
      <Nav />

      {/* Hero */}
      <Section style={{ padding: '72px 0 44px', borderBottom: '1px solid var(--sg-line)' }}>
        <Inner>
          <div className="sg-hero-grid">
            <div>
              <Eyebrow>Marketing, on autopilot</Eyebrow>
              <h1
                style={{
                  fontSize: 'clamp(40px, 5vw, 62px)',
                  fontWeight: 600,
                  lineHeight: 1.06,
                  maxWidth: 640,
                  margin: '0 0 22px',
                  color: 'var(--sg-ink)',
                  fontFamily: 'var(--sg-font-sans)',
                }}
              >
                Marketing that ships every Friday. Not pitched every quarter.
              </h1>
              <p style={{ fontSize: 17, color: 'var(--sg-muted)', maxWidth: 500, lineHeight: 1.55, margin: '0 0 28px' }}>
                We run your ads, content, email, and creative as a single compounding system, and you only pay when it works.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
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
                    fontFamily: 'var(--sg-font-sans)',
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
                    fontFamily: 'var(--sg-font-sans)',
                  }}
                >
                  See pricing
                </Link>
              </div>
            </div>
            <ImageBox ratio="5/4" label="Weekly growth command center" />
          </div>
        </Inner>
      </Section>

      {/* Logo wall */}
      <Section style={{ padding: '48px 0', borderBottom: '1px solid var(--sg-line)' }}>
        <Inner>
          <LogoWall count={7} label="Built for local service businesses" />
        </Inner>
      </Section>

      {/* Stats */}
      <Section style={{ padding: '72px 0' }}>
        <Inner>
          <div className="sg-grid-3" style={{ gap: 48 }}>
            <Stat num="72h" label="Typical site go-live target" accent />
            <Stat num="24/7" label="Missed-call & after-hours coverage" />
            <Stat num="1 system" label="Site + CRM + phones in GoHighLevel" />
          </div>
        </Inner>
      </Section>

      {/* Products grid */}
      <Section style={{ padding: '80px 0' }}>
        <Inner>
          <Eyebrow>Products</Eyebrow>
          <h2 style={{ fontSize: 36, fontWeight: 600, letterSpacing: 0, marginBottom: 48, color: 'var(--sg-ink)' }}>
            A growth team in your stack.
          </h2>
          <div className="sg-grid-2" style={{ gap: 20 }}>
            {PRODUCTS.map((p) => (
              <Link
                key={p.slug}
                href={`/products/${p.slug}`}
                style={{
                  background: 'var(--sg-card)',
                  border: '1px solid var(--sg-line)',
                  borderRadius: 8,
                  padding: 24,
                  textDecoration: 'none',
                  display: 'block',
                }}
              >
                <ImageBox ratio="3/1" style={{ marginBottom: 16, borderRadius: 4 }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Chip tone={p.tone}>{p.tag}</Chip>
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 4 }}>{p.name}</div>
                <div style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.5 }}>{p.desc}</div>
              </Link>
            ))}
          </div>
        </Inner>
      </Section>

      {/* Dark case study callout */}
      <section style={{ background: 'var(--sg-dark)', padding: '72px 0' }}>
        <Inner>
          <div className="sg-cols-text-image" style={{ gap: 56 }}>
            <div>
              <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-accent)', marginBottom: 14 }}>
                How it works
              </div>
              <h2 style={{ fontSize: 32, fontWeight: 600, color: '#fff', lineHeight: 1.2, marginBottom: 16 }}>
                Live site in 72 hours. Agent on the phones next.
              </h2>
              <p style={{ fontSize: 14, color: '#9c978a', lineHeight: 1.6, marginBottom: 24 }}>
                We clone a GoHighLevel lead-capture snapshot, brand it for the trade, then wire missed-call text-back and booking so jobs stop leaking after hours.
              </p>
              <div className="sg-grid-3" style={{ gap: 24, marginBottom: 28 }}>
                {[['72h', 'Site target'], ['24/7', 'Coverage'], ['GHL', 'One system']].map(([n, l]) => (
                  <div key={l}>
                    <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--sg-accent)', lineHeight: 1 }}>{n}</div>
                    <div style={{ fontSize: 11, color: '#6b6b67', fontFamily: 'var(--sg-font-mono)', textTransform: 'uppercase', letterSpacing: '.1em', marginTop: 6 }}>{l}</div>
                  </div>
                ))}
              </div>
              <Link
                href="/contact"
                style={{ fontSize: 13, color: '#fff', textDecoration: 'none', fontFamily: 'var(--sg-font-mono)', borderBottom: '1px solid var(--sg-accent)', paddingBottom: 2 }}
              >
                Book a Launch Call →
              </Link>
            </div>
            <ImageBox ratio="4/3" dark label="case study" />
          </div>
        </Inner>
      </section>

      {/* Blog preview */}
      <Section style={{ padding: '80px 0' }}>
        <Inner>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 40 }}>
            <div>
              <Eyebrow>From the blog</Eyebrow>
              <h2 style={{ fontSize: 28, fontWeight: 600, color: 'var(--sg-ink)' }}>Playbooks, teardowns, field notes.</h2>
            </div>
            <Link href="/blog" style={{ fontSize: 13, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)', textDecoration: 'none' }}>
              All posts →
            </Link>
          </div>
          <div className="sg-grid-3" style={{ gap: 24 }}>
            {BLOG_POSTS.slice(0, 3).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                style={{ textDecoration: 'none', display: 'block' }}
              >
                <ImageBox ratio="16/9" style={{ marginBottom: 16 }} />
                <Chip style={{ marginBottom: 10 }}>{post.cat}</Chip>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sg-ink)', lineHeight: 1.4, marginBottom: 6 }}>{post.title}</div>
                <div style={{ fontSize: 12, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)' }}>{post.author} · {post.time}</div>
              </Link>
            ))}
          </div>
        </Inner>
      </Section>

      {/* CTA banner */}
      <section style={{ background: 'var(--sg-accent)', borderTop: '1px solid var(--sg-ink)', borderBottom: '1px solid var(--sg-ink)', padding: '64px 0' }}>
        <Inner style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 16 }}>Ready to ship marketing every week?</h2>
          <p style={{ fontSize: 16, color: 'var(--sg-ink)', marginBottom: 28, opacity: 0.7 }}>We take 12 new clients per quarter. Most start seeing results in week 1.</p>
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
              fontFamily: 'var(--sg-font-sans)',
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
