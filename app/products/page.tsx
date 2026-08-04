import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';
import { PRODUCTS } from '@/components/data';

export const metadata = { title: 'Products — Service Ghost' };

const FILTERS = ['All', 'Advisory', 'Acquisition', 'SEO', 'Retention', 'Brand', 'Analytics', 'Platform'];

export default function ProductsPage() {
  return (
    <div className="wf">
      <Nav />

      <section className="sec">
        <div className="wf-inner">
          <div className="eyebrow">Products</div>
          <h1 className="h1" style={{ marginTop: 10, maxWidth: 780 }}>A marketing team, unbundled into things you can actually buy.</h1>
          <p className="lead">Start with Consult Desk to find the leak — or pick the stack. Composable AI agents, one human PM, one Friday email that summarizes what shipped.</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 28, flexWrap: 'wrap' }}>
            {FILTERS.map((t, i) => (
              <Chip key={t} tone={i === 0 ? 'yellow' : ''}>{t}</Chip>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
            {PRODUCTS.map((p, i) => (
              <div key={p.name} className="card" style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 22, padding: 22 }}>
                <Box ratio="1/1" label="" />
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                    <Chip tone={p.tone as 'yellow' | 'mint' | 'coral' | 'ghost' | ''}>{p.tag}</Chip>
                    <span className="mono muted" style={{ fontSize: 11 }}>0{i + 1} of 0{PRODUCTS.length}</span>
                  </div>
                  <div className="h3">{p.name}</div>
                  <p className="body muted" style={{ marginTop: 6 }}>{p.desc}</p>
                  <div style={{ marginTop: 14, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(p.href ? ['Free assessment', 'From $20', 'Human review'] : ['ROI report', 'SOC 2', 'API']).map((t) => <Chip key={t}>{t}</Chip>)}
                  </div>
                  <Link href={p.href ?? `/products/${p.slug}`} className="mono" style={{ fontSize: 12, display: 'inline-block', marginTop: 14 }}>
                    {p.href ? `Open ${p.name} →` : `Explore ${p.name} →`}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: 'var(--ink)', color: '#e8e3d6', borderBottom: 'none' }}>
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 40, alignItems: 'center' }}>
          <div>
            <div className="h2" style={{ color: '#fff' }}>Bundled, it pays for itself in week three.</div>
            <p className="body" style={{ color: '#bdb59d', marginTop: 8 }}>Full stack. One contract. One human PM. One Friday email summarizing the lift. Or start free on Consult Desk.</p>
          </div>
          <Btn variant="accent" size="lg" href="/pricing" arrow>See bundle pricing</Btn>
        </div>
      </section>

      <Footer />
    </div>
  );
}
