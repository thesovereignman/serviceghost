import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';
import { redirect } from 'next/navigation';
import { CATALOG_PRODUCTS, PRODUCTS } from '@/components/data';

export async function generateStaticParams() {
  return CATALOG_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PRODUCTS.find((p) => p.slug === slug) ?? CATALOG_PRODUCTS[0];
  return { title: `${p.name} — Service Ghost` };
}

const FEATURES = [
  ['Audience research', 'Builds and refreshes lookalikes from your CRM, POS and form fills weekly.'],
  ['Creative rotation', 'Generates 30+ variants per campaign, kills underperformers nightly.'],
  ['Bid management', 'Reallocates spend across sets every 4 hours against your target ROAS.'],
  ['Landing pages', 'A/B tests offer copy and form layout — no dev needed.'],
  ['Pixel + attribution', 'GA4, server-side, UTM hygiene. We fix what your last agency broke.'],
  ['Weekly review', 'A human PM walks you through what shipped, what worked, what\'s next.'],
];

const STEPS = [
  ['Connect', 'Ad accounts, CRM, site. 12 min.'],
  ['Calibrate', 'Target CPL, audiences, offer.'],
  ['Launch', 'First campaigns live in 72 hrs.'],
  ['Compound', 'Weekly reviews, monthly bigger swings.'],
];

const INTEGRATIONS = ['Meta', 'Google Ads', 'GA4', 'HubSpot', 'Shopify', 'Square', 'HighLevel', 'Slack'];

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug) ?? CATALOG_PRODUCTS[0];
  if (product.href) redirect(product.href);

  return (
    <div className="wf">
      <Nav />

      <section className="sec" style={{ paddingTop: 60, paddingBottom: 60 }}>
        <div className="wf-inner">
          <div className="mono muted" style={{ fontSize: 12 }}>
            <Link href="/products">Products</Link> / <span style={{ color: 'var(--ink)' }}>{product.name}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, marginTop: 24, alignItems: 'center' }}>
            <div>
              <Chip tone={product.tone as 'yellow' | 'mint' | 'coral' | 'ghost' | ''}>{product.tag}</Chip>
              <h1 className="h1" style={{ marginTop: 14 }}>{product.name}</h1>
              <p className="lead">Plan, launch, monitor and rotate paid acquisition across Meta and Google. We hit your ROAS target or the management fee is on us.</p>
              <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
                <Btn variant="accent" size="lg" href="/contact" arrow>Get a demo</Btn>
                <Btn variant="default" size="lg" href="#">Read the docs</Btn>
              </div>
            </div>
            <Box ratio="4/3" label="product hero screenshot" />
          </div>
        </div>
      </section>

      <section className="sec tight" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40 }}>
            {[['3.4×', 'Avg. ROAS lift'], ['38%', 'Lower CPL'], ['72 hrs', 'From signup to live'], ['100%', 'Of clients renew']].map(([n, l]) => (
              <div key={l} className="stat">
                <div className="num" style={{ fontSize: 36 }}>{n}</div>
                <div className="lbl" style={{ marginTop: 6 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wf-inner">
          <div className="eyebrow">What it does</div>
          <h2 className="h2" style={{ marginTop: 8, maxWidth: 620 }}>Five things that used to be five jobs.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18, marginTop: 32 }}>
            {FEATURES.map(([t, d]) => (
              <div key={t} className="card" style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gap: 14 }}>
                <div style={{ width: 18, height: 18, background: 'var(--accent)', borderRadius: 4, flexShrink: 0 }} />
                <div>
                  <div className="h4">{t}</div>
                  <div className="body muted" style={{ marginTop: 4 }}>{d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner">
          <div className="eyebrow">How it works</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0, marginTop: 24, border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden', background: '#fbf8ee' }}>
            {STEPS.map(([t, d], i) => (
              <div key={t} style={{ padding: 22, borderRight: i < 3 ? '1px solid var(--line)' : 'none' }}>
                <div className="mono muted" style={{ fontSize: 11 }}>STEP 0{i + 1}</div>
                <div className="h4" style={{ marginTop: 6 }}>{t}</div>
                <div className="body muted" style={{ marginTop: 4 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 40 }}>
          <div>
            <div className="eyebrow">Integrates with</div>
            <h2 className="h2" style={{ marginTop: 8 }}>Plugs into the stack you already pay for.</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {INTEGRATIONS.map((n) => (
              <div key={n} className="card" style={{ padding: 14, textAlign: 'center', fontSize: 13 }}>{n}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec lg" style={{ background: 'var(--ink)', color: '#e8e3d6', borderBottom: 'none' }}>
        <div className="wf-inner" style={{ textAlign: 'center' }}>
          <h2 className="h2" style={{ color: '#fff', maxWidth: 600, margin: '0 auto' }}>Get a free funnel audit before you commit.</h2>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
            <Btn variant="accent" size="lg" href="/contact" arrow>Get a demo</Btn>
            <Btn variant="default" size="lg" href="/pricing" style={{ borderColor: '#fff', color: '#fff' }}>See pricing</Btn>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
