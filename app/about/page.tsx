import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';

export const metadata = { title: 'About — Service Ghost' };

const TEAM = [
  ['Mira Davies', 'Co-founder, CEO'],
  ['Sam Okafor', 'Co-founder, CTO'],
  ['Wren Halevi', 'Head of Growth'],
  ['Yusuf Patel', 'Head of Eng'],
  ['Iris Chen', 'Design'],
  ['Diego Ramos', 'Strategist'],
  ['Anya Kowalski', 'Strategist'],
  ["You?", "We're hiring →"],
];

const VALUES = [
  ['Ship every week', 'If nothing shipped, nothing happened. We send a Friday update or refund.'],
  ['Outcomes, not retainers', 'We bill on lift, not hours. The contract aligns.'],
  ['Boring software, ambitious work', 'Agents are the means. Bookings are the end.'],
];

export default function AboutPage() {
  return (
    <div className="wf">
      <Nav />

      <section className="sec">
        <div className="wf-inner">
          <div className="eyebrow">About</div>
          <h1 className="h1" style={{ marginTop: 10, maxWidth: 800 }}>We built the growth team SMBs hire when they&apos;re done hiring growth teams.</h1>
          <p className="lead">Two ex-agency operators got tired of writing reports nobody read. So we built one that writes itself — and ships work instead.</p>
        </div>
      </section>

      <section style={{ padding: '0 0 80px' }}>
        <div className="wf-inner">
          <Box ratio="21/9" label="team photo" />
        </div>
      </section>

      <section className="sec" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 60 }}>
          <div>
            <div className="eyebrow">Our story</div>
            <h2 className="h2" style={{ marginTop: 8 }}>Built by operators. For operators.</h2>
          </div>
          <div style={{ fontSize: 17, lineHeight: 1.65, color: 'var(--ink-2)' }}>
            <p style={{ marginTop: 0 }}>We ran growth in-house at three different SMBs before starting Service Ghost. We&apos;ve seen every reason a small business doesn&apos;t market well: not enough time, not enough budget, not enough trust.</p>
            <p>We built Service Ghost around those constraints. Our agents do the busywork. Our humans do the judgment calls. Our pricing assumes you&apos;ll fire us if we don&apos;t deliver.</p>
            <p>Today we work with 600+ SMBs across 14 countries. Half of them came from a referral. The other half came from reading the blog.</p>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wf-inner">
          <div className="eyebrow">Team</div>
          <h2 className="h2" style={{ marginTop: 8, maxWidth: 600 }}>Small team. High slope. Hiring.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginTop: 40 }}>
            {TEAM.map(([name, role]) => (
              <div key={name}>
                <Box ratio="1/1" label="" />
                <div className="h4" style={{ marginTop: 12 }}>{name}</div>
                <div className="body muted" style={{ fontSize: 13, marginTop: 2 }}>{role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner">
          <div className="eyebrow">Values</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginTop: 24 }}>
            {VALUES.map(([t, d]) => (
              <div key={t} className="card">
                <div className="h3">{t}</div>
                <div className="body muted" style={{ marginTop: 10 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec lg" style={{ background: 'var(--accent)', borderBottom: 'none' }}>
        <div className="wf-inner" style={{ textAlign: 'center' }}>
          <h2 className="h1" style={{ maxWidth: 720, margin: '0 auto', fontSize: 52 }}>Want to see if we&apos;re a fit?</h2>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 28 }}>
            <Btn variant="default" size="lg" href="/contact" arrow>Get a demo</Btn>
            <Btn variant="ghost" size="lg" href="/blog">Read the blog →</Btn>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
