import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';
import { SOLUTIONS } from '@/components/data';

export async function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SOLUTIONS.find((s) => s.slug === slug) ?? SOLUTIONS[3];
  return { title: `${s.name} — Service Ghost` };
}

const TIMELINE = [
  ['Day 1', 'Audit your current Google + Meta accounts. Plug into your CRM.'],
  ['Day 2–3', 'Build local landing pages — one per service, one per neighborhood.'],
  ['Day 3–4', 'Launch Google Local Service Ads + Meta retargeting from your call logs.'],
  ['Day 5–7', 'Lifecycle: 5-step SMS for missed calls, review request, win-back.'],
  ['Week 2+', 'Weekly review. Roll up cost-per-job by source by neighborhood.'],
];

export default async function SolutionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const solution = SOLUTIONS.find((s) => s.slug === slug) ?? SOLUTIONS[3];

  return (
    <div className="wf">
      <Nav />

      <section className="sec" style={{ paddingTop: 60 }}>
        <div className="wf-inner">
          <div className="mono muted" style={{ fontSize: 12 }}>
            <Link href="/solutions">Solutions</Link> / <span style={{ color: 'var(--ink)' }}>{solution.name}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, marginTop: 24, alignItems: 'center' }}>
            <div>
              <Chip tone={solution.tone as 'yellow' | 'mint' | 'coral' | 'ghost' | ''}>Playbook · 7 day setup</Chip>
              <h1 className="h1" style={{ marginTop: 14 }}>Every ad dollar tied to a job ticket. Every job ticket tied to a zip code.</h1>
              <p className="lead">For plumbers, roofers, electricians, landscapers, HVAC and pest. Hyper-local campaigns that fill the schedule — and the schedule tells the campaigns what to do next.</p>
              <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
                <Btn variant="accent" size="lg" href="/contact" arrow>Get a demo</Btn>
                <Btn variant="default" size="lg" href="#">See a real campaign</Btn>
              </div>
            </div>
            <Box ratio="4/3" label="van on the road" />
          </div>
        </div>
      </section>

      <section className="sec tight" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40 }}>
            {[['$14', 'Avg. cost-per-job'], ['7 days', 'To first booked job'], ['62%', 'Of leads booked same week'], ['100+', 'Home-services customers']].map(([n, l]) => (
              <div key={l} className="stat">
                <div className="num" style={{ fontSize: 32 }}>{n}</div>
                <div className="lbl" style={{ marginTop: 6 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 60 }}>
          <div style={{ position: 'sticky', top: 24, alignSelf: 'start' }}>
            <div className="eyebrow">What ships in week one</div>
            <h2 className="h2" style={{ marginTop: 8 }}>From cold zip code to confirmed booking.</h2>
          </div>
          <div>
            {TIMELINE.map(([d, t], i) => (
              <div key={d} style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 18, padding: '18px 0', borderBottom: i < 4 ? '1px solid var(--line)' : 'none' }}>
                <div className="mono" style={{ fontSize: 12, color: 'var(--coral)', textTransform: 'uppercase', letterSpacing: '.08em' }}>{d}</div>
                <div className="body">{t}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ background: 'var(--ink)', color: '#e8e3d6', borderBottom: 'none' }}>
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }}>
          <Box ratio="4/5" label="customer portrait" style={{ background: '#2a2a2a', borderColor: '#2a2a2a' }} />
          <div>
            <div className="eyebrow" style={{ color: 'var(--accent)' }}>Customer · Home services</div>
            <h2 className="h2" style={{ color: '#fff', marginTop: 8 }}>&ldquo;It paid for itself in week two. The third week we paused hiring.&rdquo;</h2>
            <div style={{ marginTop: 20, fontSize: 13, color: '#bdb59d' }}>Diego R., Owner, Pinecrest Plumbing</div>
            <div style={{ marginTop: 24 }}>
              <Btn variant="accent" href="/customers" arrow>Read full story</Btn>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
