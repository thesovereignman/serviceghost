import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Eyebrow, Chip, ImageBox, Section, Inner } from '@/components/marketing/primitives'
import { BLOG_POSTS } from '@/components/marketing/data'

export const metadata = { title: 'Blog' }

const FILTERS = ['All', 'Playbook', 'Field notes', 'Teardown', 'Opinion', 'Changelog'] as const

export default function BlogPage() {
  const [featured, ...rest] = BLOG_POSTS

  return (
    <>
      <Nav active="Blog" />

      {/* Hero */}
      <Section style={{ padding: '72px 0 48px' }}>
        <Inner>
          <Eyebrow>Blog</Eyebrow>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 600, letterSpacing: 0, margin: '0 0 24px', lineHeight: 1.1, color: 'var(--sg-ink)' }}>
            Playbooks, teardowns, field notes.
          </h1>
          {/* Filter chips */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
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

      {/* Featured post */}
      <section style={{ padding: '0 0 64px' }}>
        <Inner>
          <Link href={`/blog/${featured.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
            <div className="sg-cols-image-text" style={{ gap: 40, background: 'var(--sg-card)', border: '1px solid var(--sg-line)', borderRadius: 8, overflow: 'hidden' }}>
              <ImageBox ratio="4/3" label="featured" style={{ borderRadius: 0, border: 'none', borderRight: '1px solid var(--sg-line)' }} />
              <div style={{ padding: '40px 40px 40px 0', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Chip style={{ marginBottom: 16, alignSelf: 'flex-start' }}>{featured.cat}</Chip>
                <h2 style={{ fontSize: 24, fontWeight: 600, color: 'var(--sg-ink)', lineHeight: 1.3, marginBottom: 16 }}>{featured.title}</h2>
                <p style={{ fontSize: 14, color: 'var(--sg-muted)', lineHeight: 1.6, marginBottom: 20 }}>
                  Most SMBs are optimizing for a number that doesn&apos;t mean what they think it does. Here&apos;s what to track instead.
                </p>
                <div style={{ fontSize: 12, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)' }}>
                  {featured.author} · {featured.time} read
                </div>
              </div>
            </div>
          </Link>
        </Inner>
      </section>

      {/* Article grid */}
      <section style={{ padding: '0 0 80px' }}>
        <Inner>
          <div className="sg-grid-3" style={{ gap: 28 }}>
            {rest.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
                <ImageBox ratio="16/9" style={{ marginBottom: 16 }} label={post.cat} />
                <Chip style={{ marginBottom: 10 }}>{post.cat}</Chip>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--sg-ink)', lineHeight: 1.4, marginBottom: 8, marginTop: 4 }}>{post.title}</h3>
                <div style={{ fontSize: 12, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)' }}>
                  {post.author} · {post.time} read
                </div>
              </Link>
            ))}
          </div>
        </Inner>
      </section>

      {/* Newsletter signup */}
      <section style={{ background: 'var(--sg-dark)', padding: '72px 0' }}>
        <Inner>
          <div className="sg-cols-text-image" style={{ gap: 64 }}>
            <div>
              <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-accent)', marginBottom: 14 }}>
                Newsletter
              </div>
              <h2 style={{ fontSize: 32, fontWeight: 600, color: '#fff', lineHeight: 1.2, marginBottom: 12 }}>
                One playbook, every Friday.
              </h2>
              <p style={{ fontSize: 14, color: '#9c978a', lineHeight: 1.6 }}>
                Join 4,200+ SMB owners who get a practical growth tactic every week. No fluff, no agency pitches.
              </p>
            </div>
            <div>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  type="email"
                  placeholder="your@email.com"
                  style={{
                    flex: 1,
                    background: '#2a2a2a',
                    border: '1px solid #3a3a3a',
                    borderRadius: 4,
                    padding: '10px 14px',
                    fontSize: 13,
                    color: '#fff',
                    fontFamily: 'var(--sg-font-sans)',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  style={{
                    background: 'var(--sg-accent)',
                    border: '1px solid var(--sg-ink)',
                    color: 'var(--sg-ink)',
                    padding: '10px 18px',
                    borderRadius: 4,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    fontFamily: 'var(--sg-font-sans)',
                  }}
                >
                  Subscribe →
                </button>
              </div>
              <div style={{ fontSize: 11, color: '#6b6b67', fontFamily: 'var(--sg-font-mono)', marginTop: 10 }}>
                No spam. Unsubscribe anytime.
              </div>
            </div>
          </div>
        </Inner>
      </section>

      <Footer />
    </>
  )
}
