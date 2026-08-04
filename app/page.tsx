import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';
import { PRODUCTS } from '@/components/data';

const HOW_IT_WORKS = [
  ['01', 'Connect', 'Hook up your ad accounts, CRM, site and inbox. 12-minute setup, one call.'],
  ['02', 'Calibrate', 'We train agents on your offer, ICP, pricing and tone. You approve before anything goes live.'],
  ['03', 'Compound', 'Campaigns, content and flows ship weekly. You see what changed and why, every Friday.'],
];

export default function Home() {
  return (
    <div className="wf">
      <Nav />

      {/* Hero */}
      <section className="sec" style={{ paddingTop: 60, paddingBottom: 60 }}>
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 56, alignItems: 'center' }}>
          <div>
            <Chip tone="ghost">v4 · now with Custom Agents</Chip>
            <h1 className="h1" style={{ marginTop: 16 }}>
              The marketing stack that{' '}
              <em style={{ fontStyle: 'normal', color: 'var(--coral)', fontVariationSettings: "'wdth' 75, 'opsz' 72" }}>runs itself</em>
              {' '}— and tells you what it did.
            </h1>
            <p className="lead">
              Ads, content, lifecycle, creative and attribution on one runtime. Outcomes shipped weekly. A human on Slack whenever the numbers do something interesting.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
              <Btn variant="accent" size="lg" href="/contact" arrow>Get a demo</Btn>
              <Btn variant="default" size="lg" href="/about">Watch 2-min tour</Btn>
            </div>
            <div style={{ display: 'flex', gap: 24, marginTop: 32, alignItems: 'center' }}>
              <Box w={44} h={44} label="" diag={false} style={{ borderRadius: '50%' }} />
              <div className="body muted" style={{ fontSize: 13 }}>
                <strong style={{ color: 'var(--ink)' }}>★ 4.9</strong> from 240+ G2 reviews · SOC 2 Type II · GDPR
              </div>
            </div>
          </div>
          <div>
            <div style={{ background: '#fbf8ee', border: '1px solid var(--line-2)', borderRadius: 8, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--mint)', flexShrink: 0 }} />
                campaign · running · auto-bidding
              </div>
              <div style={{ background: 'var(--bg-2)', padding: 10, borderRadius: 4, fontSize: 12 }}>
                <div className="mono" style={{ color: 'var(--muted)', fontSize: 10, marginBottom: 4 }}>BUDGET → ROAS</div>
                <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 60 }}>
                  {[20, 32, 28, 45, 38, 56, 48, 62, 70, 65, 78, 82].map((h, i) => (
                    <div key={i} style={{ flex: 1, background: i > 6 ? 'var(--ink)' : 'var(--muted-2)', height: `${h}%`, borderRadius: '1px 1px 0 0' }} />
                  ))}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div style={{ background: 'var(--bg-2)', padding: 10, borderRadius: 4 }}>
                  <div className="mono" style={{ fontSize: 10, color: 'var(--muted)' }}>SPEND TODAY</div>
                  <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>$412.80</div>
                </div>
                <div style={{ background: 'var(--bg-2)', padding: 10, borderRadius: 4 }}>
                  <div className="mono" style={{ fontSize: 10, color: 'var(--muted)' }}>BOOKED JOBS</div>
                  <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>17 <span style={{ fontSize: 11, color: 'var(--ok)', fontFamily: 'var(--font-mono)' }}>+24%</span></div>
                </div>
              </div>
              <div style={{ background: 'var(--ink)', color: '#e8e3d6', padding: 10, borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 11, lineHeight: 1.5 }}>
                <span style={{ color: 'var(--accent)' }}>ghost</span> &gt; CPL dropped 38%. Reallocating $40/day from Set #4 → Set #2. <span style={{ color: 'var(--mint)' }}>✓ applied</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logo wall */}
      <section className="sec tight" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 40, alignItems: 'center' }}>
            <div className="mono" style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.1em', maxWidth: 140 }}>Powering growth for</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 24 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Box key={i} h={26} label="logo" diag={false} style={{ background: 'transparent', border: 'none', color: 'var(--muted-2)' }} />
              ))}
            </div>
            <Link href="/customers" className="mono" style={{ fontSize: 12 }}>see all →</Link>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="sec">
        <div className="wf-inner">
          <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto 56px' }}>
            <div className="eyebrow">The full stack</div>
            <h2 className="h2" style={{ marginTop: 8 }}>Start with a free assessment — or buy the stack that runs itself.</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
            {PRODUCTS.map((p, i) => (
              <Link key={p.name} href={p.href ?? `/products/${p.slug}`} style={{ position: 'relative', display: 'block', textDecoration: 'none' }} className="card">
                <div className="ribbon">0{i + 1}</div>
                <Box ratio="16/10" label="" style={{ marginBottom: 16 }} />
                <Chip tone={p.tone as 'yellow' | 'mint' | 'coral' | 'ghost' | ''}>{p.tag}</Chip>
                <div className="h3" style={{ marginTop: 10, marginBottom: 6 }}>{p.name}</div>
                <div className="body muted">{p.desc}</div>
                <div className="mono" style={{ fontSize: 12, display: 'inline-block', marginTop: 14 }}>{p.href ? 'Open →' : 'Explore →'}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="sec" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner">
          <div className="eyebrow" style={{ textAlign: 'center' }}>How it works</div>
          <h2 className="h2" style={{ textAlign: 'center', maxWidth: 640, margin: '8px auto 56px' }}>Hook it up once. Compound on autopilot.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {HOW_IT_WORKS.map(([n, t, d]) => (
              <div key={n} style={{ background: '#fbf8ee', border: '1px solid var(--line)', borderRadius: 8, padding: 28 }}>
                <div className="mono" style={{ fontSize: 32, fontWeight: 500, color: 'var(--coral)' }}>{n}</div>
                <div className="h3" style={{ marginTop: 8, marginBottom: 8 }}>{t}</div>
                <div className="body muted">{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customers */}
      <section className="sec">
        <div className="wf-inner">
          <div className="eyebrow">Customers</div>
          <h2 className="h2" style={{ marginTop: 8, marginBottom: 40 }}>SMBs that compounded.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            {[
              ['Pinecrest Plumbing', '3.4× booked jobs in 90 days', '"We were spending $4k/mo on a freelancer who\'d ghost us. Now Service Ghost ghosts itself into our funnel."'],
              ['Maple & Bone Café', '+186 weekly orders, -42% CAC', '"I fired our agency the day after the demo. Three years of half-hearted retainers gone in 15 minutes."'],
            ].map(([name, metric, quote]) => (
              <div key={name} style={{ background: '#fbf8ee', border: '1px solid var(--line)', borderRadius: 8, padding: 28, display: 'grid', gridTemplateColumns: '1fr 180px', gap: 24 }}>
                <div>
                  <div className="eyebrow">Home services</div>
                  <div className="h2" style={{ fontSize: 28, marginTop: 8, marginBottom: 14 }}>{name}</div>
                  <div className="h3" style={{ color: 'var(--coral)' }}>{metric}</div>
                  <p className="body muted" style={{ marginTop: 14 }}>{quote}</p>
                  <Link href="/customers" className="mono" style={{ fontSize: 12, display: 'inline-block', marginTop: 16 }}>Read story →</Link>
                </div>
                <Box ratio="3/4" label="portrait" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="sec" style={{ background: 'var(--ink)', color: '#e8e3d6', borderBottom: 'none' }}>
        <div className="wf-inner" style={{ textAlign: 'center' }}>
          <h2 className="h2" style={{ color: '#fff', maxWidth: 700, margin: '0 auto' }}>The agency you wish you&apos;d found three retainers ago.</h2>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 28 }}>
            <Btn variant="accent" size="lg" href="/contact" arrow>Get a demo</Btn>
            <Btn variant="default" size="lg" href="/pricing" style={{ borderColor: '#fff', color: '#fff' }}>Pricing</Btn>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
