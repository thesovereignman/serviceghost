import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'
import { Chip, ImageBox, Section, Inner } from '@/components/marketing/primitives'
import { BLOG_POSTS } from '@/components/marketing/data'

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  return { title: post?.title ?? 'Blog' }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = BLOG_POSTS.find((p) => p.slug === slug)
  if (!post) notFound()

  const related = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3)

  return (
    <>
      <Nav active="Blog" />

      {/* Article header */}
      <Section style={{ padding: '72px 0 48px' }}>
        <Inner>
          <div style={{ maxWidth: 680, margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <Link href="/blog" style={{ fontSize: 13, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)', textDecoration: 'none' }}>Blog</Link>
              <span style={{ color: 'var(--sg-line-2)' }}>›</span>
              <Chip>{post.cat}</Chip>
            </div>
            <h1 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 600, letterSpacing: 0, margin: '0 0 20px', lineHeight: 1.15, color: 'var(--sg-ink)' }}>
              {post.title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--sg-box)', border: '1px solid var(--sg-line)' }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--sg-ink)' }}>{post.author}</div>
                <div style={{ fontSize: 12, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)' }}>{post.time} read · May 2026</div>
              </div>
            </div>
          </div>
        </Inner>
      </Section>

      {/* Hero image */}
      <section style={{ padding: '0 0 56px' }}>
        <Inner>
          <div style={{ maxWidth: 840, margin: '0 auto' }}>
            <ImageBox ratio="16/7" label={post.title} />
          </div>
        </Inner>
      </section>

      {/* Article body */}
      <section style={{ padding: '0 0 80px' }}>
        <Inner>
          <div style={{ maxWidth: 680, margin: '0 auto' }}>
            <div style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--sg-ink)' }}>
              <p style={{ marginBottom: 24 }}>
                Most SMBs are optimizing for a number that doesn&apos;t mean what they think it does. ROAS — return on ad spend — has become the default success metric for paid media. But for local businesses and service companies, it&apos;s often measuring the wrong thing.
              </p>
              <p style={{ marginBottom: 24 }}>
                The problem isn&apos;t the math. It&apos;s attribution. When a customer sees your ad on Monday, Googles you on Wednesday, and books through your website on Friday — which channel gets credit? Most platforms claim the conversion. You&apos;re paying for the same customer twice, or more.
              </p>

              {/* Callout block */}
              <div style={{ background: 'var(--sg-accent)', border: '1px solid var(--sg-ink)', borderRadius: 6, padding: '20px 24px', margin: '32px 0', fontSize: 15, fontWeight: 500, color: 'var(--sg-ink)' }}>
                The real question isn&apos;t &ldquo;what&apos;s my ROAS?&rdquo; — it&apos;s &ldquo;what did it cost to acquire a customer who will buy again?&rdquo;
              </div>

              <h2 style={{ fontSize: 24, fontWeight: 600, margin: '40px 0 16px', letterSpacing: 0 }}>What to track instead</h2>
              <p style={{ marginBottom: 24 }}>
                Customer Acquisition Cost (CAC) and Customer Lifetime Value (LTV) are more honest metrics. They account for multi-touch journeys, include all your costs, and connect ad spend to actual business outcomes.
              </p>
              <p style={{ marginBottom: 24 }}>
                For a plumber, one booked job that refers two neighbors is worth 3× what it looks like in the spreadsheet. For a café, the regulars who come in three times a week are your actual business model — not the tourists who found you on Instagram.
              </p>

              <h2 style={{ fontSize: 24, fontWeight: 600, margin: '40px 0 16px', letterSpacing: 0 }}>A framework for SMB attribution</h2>
              <p style={{ marginBottom: 24 }}>
                Use a 30-day attribution window. Assign 40% credit to the first touch (the awareness), 40% to the converting touch, and split the remaining 20% across any middle touches. This is rough, but it&apos;s more honest than last-click.
              </p>
              <p style={{ marginBottom: 24 }}>
                More importantly: track revenue per customer in your CRM or POS, not just per conversion event. If you&apos;re running Shopify or Square, we can pull this automatically. Most platforms can&apos;t see past the click.
              </p>
            </div>
          </div>
        </Inner>
      </section>

      {/* Prev / Next nav */}
      <section style={{ borderTop: '1px solid var(--sg-line)', borderBottom: '1px solid var(--sg-line)', padding: '32px 0' }}>
        <Inner>
          <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', justifyContent: 'space-between' }}>
            <Link href="/blog" style={{ fontSize: 13, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)', textDecoration: 'none' }}>← All posts</Link>
            {related[0] && (
              <Link href={`/blog/${related[0].slug}`} style={{ fontSize: 13, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)', textDecoration: 'none', textAlign: 'right', maxWidth: 280 }}>
                Next: {related[0].title} →
              </Link>
            )}
          </div>
        </Inner>
      </section>

      {/* Keep reading */}
      <Section style={{ padding: '64px 0' }}>
        <Inner>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-muted)', marginBottom: 28 }}>Keep reading</div>
          <div className="sg-grid-3" style={{ gap: 24 }}>
            {related.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
                <ImageBox ratio="16/9" style={{ marginBottom: 14 }} />
                <Chip style={{ marginBottom: 8 }}>{p.cat}</Chip>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sg-ink)', lineHeight: 1.4, marginTop: 4 }}>{p.title}</div>
                <div style={{ fontSize: 12, color: 'var(--sg-muted)', fontFamily: 'var(--sg-font-mono)', marginTop: 6 }}>{p.author} · {p.time}</div>
              </Link>
            ))}
          </div>
        </Inner>
      </Section>

      <Footer />
    </>
  )
}
