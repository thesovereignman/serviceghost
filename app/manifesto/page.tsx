import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';

export const metadata = { title: 'The SaaS Intentionality Manifesto — Service Ghost' };

const SECTIONS = [
  {
    n: 'I',
    t: 'The Cognitive Layer',
    sub: 'Friction reduction',
    tone: 'yellow' as const,
    items: [
      ['Progressive disclosure', 'Components default to Simple View. Advanced settings stay hidden until the user asks for them. No analysis paralysis.'],
      ['Contextual scaffolding', 'Empty states act as mini-tutorials. We ship "Action Starters," never "No Data" screens.'],
      ['Undo > Confirm', 'Optimistic UI with an undo stack — not blocking modals. Respect the flow.'],
    ],
  },
  {
    n: 'II',
    t: 'The Emotional Layer',
    sub: 'Micro-delight',
    tone: 'coral' as const,
    items: [
      ['Micro-animations', 'Spring physics on button presses and list transitions. Motion should feel physical, not digital.'],
      ['Skeleton states', 'Layout-shimmer effects during fetches reduce wait-anxiety and show the user what\'s coming.'],
      ['Human-centric copy', 'No system-speak. A messages.ts file where errors are empathetic and successes are celebrated.'],
    ],
  },
  {
    n: 'III',
    t: 'The Temporal & Circadian Layer',
    sub: 'Time-aware experience',
    tone: 'ghost' as const,
    items: [
      ['Time-aware UI', 'Softer contrast in the evening. Crisper edges in the morning. The interface adapts to the user\'s local time.'],
      ['Perceived performance', 'If a process takes <200ms, make it instant. If >1s, narrate the work being done.'],
      ['The "Workday" End', 'A Soft-Close state summarizes progress so the user can disconnect with a sense of completion.'],
    ],
  },
  {
    n: 'IV',
    t: 'The Philosophical Layer',
    sub: 'Opinionated design',
    tone: 'mint' as const,
    items: [
      ['Point of view', 'Never a blank slate. Suggest the best-practice workflow through defaults.'],
      ['Benevolent friction', 'Intentional pauses for destructive actions. Force a stop-and-think moment.'],
      ['Radical transparency', 'Proactively communicate system status and data usage in plain English.'],
    ],
  },
];

const MATRIX = [
  ['Error', 'Invalid Input (Code 404)', 'Oops, that link wandered off.'],
  ['Loading', 'Generic spinning circle', 'Skeleton screen + progress tip'],
  ['Onboarding', '10-step forced tour', 'Conversation-led discovery'],
  ['Updates', 'Bug fixes and improvements', 'Narrative release notes on why'],
];

const CHECKLIST = [
  ['Read the tone', 'Does the UI copy sound like a human or a terminal?'],
  ['Audit friction', 'Can the user reach the "Aha!" moment in <3 clicks?'],
  ['Check physics', 'Do elements teleport (bad) or move (good)?'],
  ['Evaluate silence', 'Is the app being too loud with notifications?'],
];

const SIGNATURES = ['M. Davies', 'S. Okafor', 'W. Halevi', 'D. Ramos', 'I. Chen', 'Y. Patel', 'A. Kowalski', 'L. Cho', 'N. Reyes', 'T. Bauer', 'K. Adeyemi', 'J. Tran', 'R. Goldfarb', 'E. Park', 'S. Idrisov', '+ you', 'M. Wallace', 'C. Iyer', 'B. Petrov', 'O. Nakamura', 'F. Aslan', 'H. Kapoor', 'P. Mehri', 'D. Otieno'];

export default function ManifestoPage() {
  return (
    <div className="wf">
      <Nav />

      {/* Hero */}
      <section className="sec lg" style={{ background: 'var(--ink)', color: '#e8e3d6', borderBottom: 'none', position: 'relative', overflow: 'hidden' }}>
        <div className="wf-inner" style={{ position: 'relative' }}>
          <div className="mono" style={{ fontSize: 12, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '.16em' }}>The SaaS Intentionality Manifesto</div>
          <div className="mono" style={{ fontSize: 12, color: '#8a8579', marginTop: 6 }}>Version 2024.Q2.0 · published from Austin</div>
          <h1 className="h1 xl" style={{ color: '#fff', marginTop: 36, maxWidth: 920, lineHeight: 1.02 }}>
            Move beyond clinical utility.{' '}
            <em style={{ fontStyle: 'normal', fontVariationSettings: "'wdth' 75", color: 'var(--accent)', fontWeight: 400 }}>Encode soul</em>{' '}
            into the SaaS development lifecycle.
          </h1>
          <p className="lead" style={{ color: '#bdb59d', maxWidth: 720, marginTop: 28, fontSize: 20 }}>
            Most SaaS feels like a terminal in a tab. Useful. Cold. Forgettable. We think software should feel like it was made by someone who has met a human before. This is how we build it — and how every Service Ghost agent ships work.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 36, alignItems: 'center' }}>
            <Btn variant="accent" size="lg" href="/contact" arrow>Apply this to my product</Btn>
            <span className="mono" style={{ fontSize: 12, color: '#8a8579' }}>
              or <a href="#" style={{ color: '#e8e3d6', borderBottom: '1px dashed #8a8579' }}>read the PDF →</a>
            </span>
          </div>
          <div style={{ position: 'absolute', right: 0, top: -20, opacity: 0.08, fontSize: 280, fontStyle: 'normal', fontVariationSettings: "'wdth' 75", color: 'var(--accent)', lineHeight: 1, pointerEvents: 'none', userSelect: 'none' }}>§</div>
        </div>
      </section>

      {/* Table of contents */}
      <section className="sec tight" style={{ background: 'var(--bg-2)' }}>
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 40, alignItems: 'center' }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.1em' }}>Table of contents</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
            {[...SECTIONS.map(s => `${s.n}. ${s.t}`), 'V. Soul Matrix', 'VI. Checklist'].map((t, i) => (
              <a key={t} href={`#section-${i + 1}`} style={{ fontSize: 13, color: 'var(--ink-2)', borderBottom: '1px solid var(--line)', paddingBottom: 8, textDecoration: 'none' }}>
                <span className="mono muted" style={{ fontSize: 10 }}>0{i + 1}</span><br />{t.split('. ')[1]}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Four layers */}
      {SECTIONS.map((s, idx) => (
        <section key={s.n} id={`section-${idx + 1}`} className="sec" style={{ background: idx % 2 === 0 ? 'var(--bg)' : '#fbf8ee' }}>
          <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 80, alignItems: 'start' }}>
            <div style={{ position: 'sticky', top: 32 }}>
              <div className="mono" style={{ fontSize: 96, fontWeight: 500, color: 'var(--line-2)', lineHeight: 1, fontStyle: 'normal', fontVariationSettings: "'wdth' 75" }}>{s.n}</div>
              <Chip tone={s.tone}>{s.sub}</Chip>
              <h2 className="h2" style={{ marginTop: 14, fontSize: 38 }}>{s.t}</h2>
            </div>
            <div>
              {s.items.map(([t, d], i) => (
                <div key={t} style={{ paddingBottom: 28, marginBottom: 28, borderBottom: i < s.items.length - 1 ? '1px solid var(--line)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                    <span className="mono" style={{ fontSize: 12, color: 'var(--coral)', fontWeight: 600, letterSpacing: '.08em' }}>0{i + 1}</span>
                    <div className="h3" style={{ fontSize: 22 }}>{t}</div>
                  </div>
                  <p style={{ marginTop: 10, marginLeft: 36, fontSize: 17, lineHeight: 1.6, color: 'var(--ink-2)' }}>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Soul matrix */}
      <section id="section-5" className="sec" style={{ background: 'var(--ink)', color: '#e8e3d6' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 80, alignItems: 'start' }}>
            <div>
              <div className="mono" style={{ fontSize: 96, fontWeight: 500, color: '#2a2a2a', lineHeight: 1, fontStyle: 'normal', fontVariationSettings: "'wdth' 75" }}>V</div>
              <Chip tone="yellow">Master matrix</Chip>
              <h2 className="h2" style={{ color: '#fff', marginTop: 14, fontSize: 38 }}>The &ldquo;Soul&rdquo; matrix.</h2>
              <p className="body" style={{ color: '#bdb59d', marginTop: 14 }}>Four moments where a soulless SaaS reveals itself — and what we ship instead.</p>
            </div>
            <div style={{ background: '#0e0e0e', border: '1px solid #2a2a2a', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1.4fr', padding: '16px 22px', background: '#161616', borderBottom: '1px solid #2a2a2a', fontFamily: 'var(--font-mono)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.1em', color: '#8a8579' }}>
                <div>Element</div>
                <div>Soulless (utility)</div>
                <div>Soulful (intentional)</div>
              </div>
              {MATRIX.map((r, i) => (
                <div key={r[0]} style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr 1.4fr', padding: '20px 22px', borderBottom: i < 3 ? '1px solid #2a2a2a' : 'none', alignItems: 'start', gap: 14 }}>
                  <div style={{ color: '#fff', fontWeight: 600, fontSize: 15 }}>{r[0]}</div>
                  <div style={{ color: '#8a8579', fontSize: 14, fontFamily: 'var(--font-mono)', fontStyle: 'italic' }}>&ldquo;{r[1]}&rdquo;</div>
                  <div style={{ color: 'var(--accent)', fontSize: 14, fontStyle: 'normal', fontVariationSettings: "'wdth' 75" }}>&ldquo;{r[2]}&rdquo;</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Checklist */}
      <section id="section-6" className="sec" style={{ background: 'var(--accent)', borderBottom: 'none' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 80, alignItems: 'start' }}>
            <div>
              <div className="mono" style={{ fontSize: 96, fontWeight: 500, color: 'rgba(0,0,0,.18)', lineHeight: 1, fontStyle: 'normal', fontVariationSettings: "'wdth' 75" }}>VI</div>
              <span className="chip" style={{ background: 'var(--ink)', color: 'var(--accent)', borderColor: 'var(--ink)' }}>For every agent we ship</span>
              <h2 className="h2" style={{ marginTop: 14, fontSize: 38 }}>The Agent Implementation Checklist.</h2>
              <p className="body" style={{ color: 'var(--ink-2)', marginTop: 14 }}>Every PR closes against these four questions. If we can&apos;t answer all four, the work doesn&apos;t ship.</p>
            </div>
            <div style={{ display: 'grid', gap: 14 }}>
              {CHECKLIST.map((c, i) => (
                <div key={c[0]} style={{ background: 'var(--bg)', border: '1px solid var(--ink)', borderRadius: 8, padding: 24, display: 'grid', gridTemplateColumns: '64px 1fr auto', gap: 22, alignItems: 'center' }}>
                  <div className="mono" style={{ fontSize: 36, fontWeight: 600, color: 'var(--ink)' }}>0{i + 1}</div>
                  <div>
                    <div className="h3" style={{ fontSize: 20 }}>{c[0]}</div>
                    <div className="body muted" style={{ marginTop: 4 }}>{c[1]}</div>
                  </div>
                  <div style={{ width: 28, height: 28, border: '1.5px solid var(--ink)', borderRadius: 4, background: 'var(--bg)', flexShrink: 0 }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Signatures */}
      <section className="sec" style={{ background: 'var(--bg-2)', borderBottom: 'none' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, alignItems: 'start' }}>
            <div>
              <div className="eyebrow">Sign &amp; share</div>
              <h2 className="h2" style={{ marginTop: 8, fontSize: 32 }}>Co-signed by 412 builders so far.</h2>
              <p className="body muted" style={{ marginTop: 12 }}>If this is how you want your team to build, add your name. We&apos;ll send the framed print to your office.</p>
              <div style={{ marginTop: 20 }}>
                <Btn variant="primary" href="/contact" arrow>Add your signature</Btn>
              </div>
            </div>
            <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
              {SIGNATURES.map((name, i) => (
                <div key={i} style={{ background: '#fbf8ee', border: '1px solid var(--line)', borderRadius: 4, padding: '12px 10px', fontStyle: 'normal', fontVariationSettings: "'wdth' 75", fontSize: 14, color: 'var(--ink-2)', textAlign: 'center' }}>
                  {name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
