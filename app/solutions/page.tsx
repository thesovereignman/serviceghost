import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';
import { SOLUTIONS } from '@/components/data';

export const metadata = { title: 'Solutions — Service Ghost' };

export default function SolutionsPage() {
  return (
    <div className="wf">
      <Nav />

      <section className="sec">
        <div className="wf-inner">
          <div className="eyebrow">Solutions</div>
          <h1 className="h1" style={{ marginTop: 10, maxWidth: 760 }}>Playbooks for the businesses we already know inside out.</h1>
          <p className="lead">Pre-built campaigns, landing pages and lifecycle flows for the SMBs we work with most. Each one is live in under a week.</p>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
            {SOLUTIONS.map((s) => (
              <Link key={s.name} href={`/solutions/${s.slug}`} className="card" style={{ padding: 0, overflow: 'hidden', display: 'block', textDecoration: 'none' }}>
                <Box ratio="4/3" label="" style={{ borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }} />
                <div style={{ padding: 22 }}>
                  <Chip tone={s.tone as 'yellow' | 'mint' | 'coral' | 'ghost' | ''}>Playbook</Chip>
                  <div className="h3" style={{ marginTop: 10, marginBottom: 6 }}>{s.name}</div>
                  <div className="body muted">{s.desc}</div>
                  <div className="mono" style={{ fontSize: 12, display: 'inline-block', marginTop: 14 }}>Explore →</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: 'var(--bg-2)', borderBottom: 'none' }}>
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }}>
          <div>
            <div className="eyebrow">Not sure which fits?</div>
            <h2 className="h2" style={{ marginTop: 8 }}>Tell us your business. We&apos;ll route the playbook.</h2>
            <p className="body muted" style={{ marginTop: 12, maxWidth: 460 }}>15-min call with a strategist. No deck. We&apos;ll open your ad account live.</p>
            <div style={{ marginTop: 20 }}>
              <Btn variant="accent" size="lg" href="/contact" arrow>Book a strategist</Btn>
            </div>
          </div>
          <Box ratio="4/3" label="strategist on a call" />
        </div>
      </section>

      <Footer />
    </div>
  );
}
