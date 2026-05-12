import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';
import { CASES } from '@/components/data';

export const metadata = { title: 'Customers — Service Ghost' };

const FILTERS = ['All industries', 'Home services', 'Restaurants', 'eCommerce', 'Local services', 'Franchises'];

export default function CustomersPage() {
  return (
    <div className="wf">
      <Nav />

      <section className="sec">
        <div className="wf-inner">
          <div className="eyebrow">Customer stories</div>
          <h1 className="h1" style={{ marginTop: 10, maxWidth: 760 }}>SMBs that stopped guessing and started compounding.</h1>
          <p className="lead">Real funnels, real numbers, real screenshots from ad accounts we&apos;d normally never share. Pick an industry — the playbook is already written.</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 26, flexWrap: 'wrap' }}>
            {FILTERS.map((t, i) => <Chip key={t} tone={i === 0 ? 'yellow' : ''}>{t}</Chip>)}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section style={{ padding: '0 0 56px' }}>
        <div className="wf-inner">
          <div className="card" style={{ padding: 0, display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 0, overflow: 'hidden', background: 'var(--ink)', color: '#e8e3d6', border: 'none' }}>
            <div style={{ padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Chip tone="yellow">Featured · Home services</Chip>
              <div className="h2" style={{ color: '#fff', marginTop: 16 }}>Pinecrest Plumbing 3.4×&apos;d booked jobs in 90 days.</div>
              <p className="body" style={{ color: '#bdb59d', marginTop: 16, maxWidth: 460 }}>From a one-truck operation to a hire-or-bust pipeline — all running on $42/day of ad spend and one Friday email.</p>
              <div style={{ display: 'flex', gap: 24, marginTop: 28 }}>
                {[['3.4×', 'Booked jobs'], ['$14', 'Cost/lead'], ['12 wks', 'To break-even']].map(([n, l]) => (
                  <div key={l}>
                    <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--accent)' }}>{n}</div>
                    <div className="mono" style={{ fontSize: 11, color: '#8a8579', textTransform: 'uppercase', letterSpacing: '.08em', marginTop: 4 }}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 32 }}>
                <Btn variant="accent" href="#" arrow>Read the full story</Btn>
              </div>
            </div>
            <Box ratio="4/3" label="customer at work" style={{ borderRadius: 0, border: 'none', background: '#2a2a2a', color: '#8a8579' }} />
          </div>
        </div>
      </section>

      {/* Grid */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
            {CASES.map((c) => (
              <div key={c.name} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <Box ratio="4/3" label="" style={{ borderRadius: 0, border: 'none' }} />
                <div style={{ padding: 22 }}>
                  <Chip>{c.cat}</Chip>
                  <div className="h3" style={{ fontSize: 19, marginTop: 10 }}>{c.name}</div>
                  <div className="body" style={{ color: 'var(--coral)', marginTop: 4, fontWeight: 600 }}>{c.metric}</div>
                  <div className="body muted" style={{ marginTop: 10, fontSize: 13 }}>{c.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
