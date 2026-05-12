import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';
import { POSTS } from '@/components/data';

export async function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug) ?? POSTS[0];
  return { title: `${post.title} — Service Ghost` };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug) ?? POSTS[0];

  return (
    <div className="wf">
      <Nav />

      <article className="sec">
        <div className="wf-inner" style={{ maxWidth: 760 }}>
          <div className="mono muted" style={{ fontSize: 12 }}>
            <Link href="/blog">Blog</Link> / <span style={{ color: 'var(--ink)' }}>{post.cat}</span>
          </div>
          <h1 className="h1" style={{ fontSize: 52, marginTop: 18, lineHeight: 1.08 }}>{post.title}</h1>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 24, paddingBottom: 24, borderBottom: '1px solid var(--line)' }}>
            <Box w={44} h={44} diag={false} style={{ borderRadius: '50%' }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{post.author}</div>
              <div className="body muted" style={{ fontSize: 12 }}>May 4, 2026 · {post.time} read</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <Chip>Share</Chip>
              <Chip>Save</Chip>
            </div>
          </div>
        </div>
        <div className="wf-inner" style={{ maxWidth: 760, marginTop: 32 }}>
          <Box ratio="16/9" label="hero illustration" />
          <div style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--ink-2)', marginTop: 32 }}>
            <p style={{ marginTop: 0, fontSize: 19, fontWeight: 500, color: 'var(--ink)' }}>
              Every SMB I&apos;ve worked with thinks they have a ROAS problem. They don&apos;t. They have a measurement problem dressed up as a ROAS problem.
            </p>
            <p>The dashboard says 4.2× and the bank account says payroll is tight. How does that math work? It works because the dashboard is lying — not maliciously, just inevitably.</p>
            <h2 className="h2" style={{ fontSize: 28, marginTop: 40, marginBottom: 12 }}>1. What the platform calls revenue</h2>
            <p>Meta and Google count revenue the way casinos count chips — generously, and in their favor. The conversion they attribute to your ad is often a customer who would have bought anyway, in the second-touch column, in last-click universe.</p>
            <div style={{ background: 'var(--bg-2)', borderLeft: '3px solid var(--coral)', padding: '18px 22px', margin: '32px 0', fontSize: 17 }}>
              <em>Tip: pull last 90 days from your CRM, not the ad platform. The delta is your liar tax.</em>
            </div>
            <h2 className="h2" style={{ fontSize: 28, marginTop: 40, marginBottom: 12 }}>2. The four metrics that don&apos;t lie</h2>
            <p>We replaced ROAS with a stack of four. Each one is harder to game and easier to act on:</p>
            <ul style={{ paddingLeft: 22 }}>
              <li>Net new customer acquisition cost (NCAC)</li>
              <li>Booked-revenue payback period</li>
              <li>First-90-day LTV by source</li>
              <li>Cost per qualified lead — defined by sales, not marketing</li>
            </ul>
            <p style={{ color: 'var(--muted)', fontSize: 14, fontStyle: 'italic' }}>(continued — real post is ~2000 words)</p>
          </div>
          <div style={{ marginTop: 56, paddingTop: 32, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="body muted">Filed under <Chip>Playbook</Chip> <Chip>Measurement</Chip></div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Btn variant="default" size="sm">← Previous</Btn>
              <Btn variant="default" size="sm">Next →</Btn>
            </div>
          </div>
        </div>
      </article>

      <section className="sec" style={{ background: 'var(--bg-2)', borderBottom: 'none' }}>
        <div className="wf-inner">
          <div className="eyebrow">Keep reading</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22, marginTop: 20 }}>
            {POSTS.slice(0, 3).map((p) => (
              <article key={p.slug}>
                <Link href={`/blog/${p.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
                  <Box ratio="4/3" label="cover" />
                  <div className="mono muted" style={{ fontSize: 11, marginTop: 12, textTransform: 'uppercase', letterSpacing: '.08em' }}>{p.cat} · {p.time}</div>
                  <div className="h3" style={{ fontSize: 18, marginTop: 6 }}>{p.title}</div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
