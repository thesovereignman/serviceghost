import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Btn } from '@/components/Btn';

export const metadata = { title: 'Pricing — Service Ghost' };

const TIERS = [
  {
    name: 'Solo',
    desc: 'For owner-operators getting their first 1,000 customers.',
    price: '$1,490', per: '/mo',
    cta: 'Start free audit',
    ctaHref: '/contact',
    features: ['2 channels (you pick)', 'Up to $5k/mo ad spend managed', 'Weekly async review', 'Email + SMS support', 'GA4 + UTM cleanup', '30 creatives / mo'],
    hi: false,
    ribbon: null,
  },
  {
    name: 'Growth',
    desc: 'For SMBs spending $5–25k/mo and ready to compound.',
    price: '$3,490', per: '/mo',
    cta: 'Get a demo',
    ctaHref: '/contact',
    features: ['All 6 products', 'Up to $25k/mo ad spend managed', 'Weekly live review w/ PM', 'Slack channel + on-call', 'Programmatic SEO (100 pages/mo)', '120 creatives / mo', 'Lifecycle: email + SMS', 'Attribution dashboards'],
    hi: true,
    ribbon: 'Most popular',
  },
  {
    name: 'Outcomes',
    desc: 'For SMBs spending $25k+/mo. We share the upside.',
    price: 'Custom', per: '+ % of lift',
    cta: 'Talk to founders',
    ctaHref: '/contact',
    features: ['Everything in Growth', 'Unlimited ad spend', 'Custom Agents (build your own)', 'Dedicated PM + strategist', 'SOC 2 audit pack', 'Outcome-based billing', 'Monthly strategy on-site'],
    hi: false,
    ribbon: null,
  },
];

const COMPARE = [
  ['Ad Campaigns AI', '2 channels', 'All channels', 'All + custom'],
  ['Content Engine', '—', '100 pages/mo', 'Unlimited'],
  ['Lifecycle Loops', 'Basic', 'Full suite', 'Full + custom agents'],
  ['Creative Studio', '30 / mo', '120 / mo', 'Unlimited'],
  ['Attribution Lens', '—', '✓', '✓ + offline'],
  ['Dedicated PM', '—', 'Shared', 'Dedicated'],
  ['Slack channel', '—', '✓', '✓'],
  ['Outcome-based billing', '—', '—', '✓'],
];

const FAQS = [
  'How is this different from hiring an agency?',
  'What does outcome-based billing actually mean?',
  'Do you replace my in-house marketer?',
  'How fast does it actually go live?',
  "What if it doesn't work?",
  'Who owns the data and accounts?',
];

export default function PricingPage() {
  return (
    <div className="wf">
      <Nav />

      <section className="sec">
        <div className="wf-inner" style={{ textAlign: 'center' }}>
          <div className="eyebrow">Pricing</div>
          <h1 className="h1" style={{ marginTop: 10, maxWidth: 760, margin: '10px auto 0' }}>Priced like an operator, not an agency. We refund the swing months.</h1>
          <p className="lead" style={{ margin: '20px auto 0' }}>One contract. Cancel any month. We earn renewal in the work, not the paperwork.</p>
          <div style={{ display: 'inline-flex', marginTop: 28, background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 100, padding: 4 }}>
            <span style={{ padding: '6px 14px', borderRadius: 100, background: 'var(--ink)', color: 'var(--bg)', fontSize: 13 }}>Monthly</span>
            <span style={{ padding: '6px 14px', fontSize: 13, color: 'var(--muted)' }}>Quarterly (save 10%)</span>
          </div>
        </div>
      </section>

      <section style={{ padding: '0 0 80px' }}>
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
          {TIERS.map((t) => (
            <div key={t.name} style={{
              background: t.hi ? 'var(--ink)' : '#fbf8ee',
              color: t.hi ? '#e8e3d6' : 'var(--ink)',
              border: '1px solid ' + (t.hi ? 'var(--ink)' : 'var(--line)'),
              borderRadius: 12, padding: 28, position: 'relative',
            }}>
              {t.ribbon && (
                <div style={{ position: 'absolute', top: -12, left: 28, background: 'var(--accent)', color: 'var(--ink)', padding: '4px 10px', borderRadius: 4, fontSize: 11, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.08em' }}>{t.ribbon}</div>
              )}
              <div className="h3" style={{ color: t.hi ? '#fff' : 'var(--ink)' }}>{t.name}</div>
              <div className="body" style={{ color: t.hi ? '#bdb59d' : 'var(--muted)', marginTop: 6, minHeight: 40 }}>{t.desc}</div>
              <div style={{ marginTop: 22, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 44, fontWeight: 600, letterSpacing: '-.02em', color: t.hi ? '#fff' : 'var(--ink)' }}>{t.price}</span>
                <span className="mono" style={{ fontSize: 13, color: t.hi ? '#bdb59d' : 'var(--muted)' }}>{t.per}</span>
              </div>
              <div style={{ marginTop: 18 }}>
                <Btn variant={t.hi ? 'accent' : 'primary'} size="lg" href={t.ctaHref} arrow>{t.cta}</Btn>
              </div>
              <div style={{ marginTop: 24, paddingTop: 22, borderTop: '1px solid ' + (t.hi ? '#2a2a2a' : 'var(--line)') }}>
                {t.features.map((f) => (
                  <div key={f} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '7px 0', fontSize: 13, color: t.hi ? '#e8e3d6' : 'var(--ink-2)' }}>
                    <span style={{ color: t.hi ? 'var(--accent)' : 'var(--mint)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>✓</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="sec" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
            <h2 className="h2">Compare plans</h2>
            <span className="mono muted" style={{ fontSize: 12 }}>scroll for more →</span>
          </div>
          <div className="compare-scroll" style={{ background: '#fbf8ee', border: '1px solid var(--line)', borderRadius: 8, overflow: 'auto' }}>
            <div className="compare-row" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', padding: '14px 22px', background: 'var(--bg-2)', borderBottom: '1px solid var(--line)', fontSize: 12, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', minWidth: 560 }}>
              <div>Feature</div><div>Solo</div><div>Growth</div><div>Outcomes</div>
            </div>
            {COMPARE.map((row, i) => (
              <div key={i} className="compare-row" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', padding: '14px 22px', borderBottom: i < 7 ? '1px solid var(--line)' : 'none', fontSize: 13, minWidth: 560 }}>
                <div style={{ fontWeight: 500 }}>{row[0]}</div>
                <div className="muted">{row[1]}</div>
                <div className="muted">{row[2]}</div>
                <div className="muted">{row[3]}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ borderBottom: 'none' }}>
        <div className="wf-inner">
          <div className="eyebrow">FAQ</div>
          <h2 className="h2" style={{ marginTop: 8 }}>The objections we hear most.</h2>
          <div style={{ marginTop: 32 }}>
            {FAQS.map((q, i) => (
              <div key={i} style={{ borderBottom: '1px solid var(--line)', padding: '20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="h4">{q}</div>
                <span className="mono" style={{ fontSize: 20, color: 'var(--muted)' }}>+</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
