import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/db'
import { prospects, prospectScorecards } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { pageMetadata } from '@/lib/seo/metadata'
import { LAUNCH_CALL_URL } from '@/lib/marketing/urls'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ prospectId: string }>
}) {
  const { prospectId } = await params
  const [prospect] = await db
    .select()
    .from(prospects)
    .where(eq(prospects.id, prospectId))
    .limit(1)

  if (!prospect) {
    return pageMetadata({
      title: 'Job Leak Scorecard',
      description: 'Scorecard not found',
      path: `/scorecard/${prospectId}`,
      noIndex: true,
    })
  }

  return pageMetadata({
    title: `Job Leak Scorecard — ${prospect.name}`,
    description: `Where are your jobs leaking? Free scorecard for ${prospect.name}.`,
    path: `/scorecard/${prospectId}`,
    noIndex: true,
  })
}

export default async function ScorecardSharePage({
  params,
}: {
  params: Promise<{ prospectId: string }>
}) {
  const { prospectId } = await params

  const [prospect] = await db
    .select()
    .from(prospects)
    .where(eq(prospects.id, prospectId))
    .limit(1)

  if (!prospect) notFound()

  const [scorecard] = await db
    .select()
    .from(prospectScorecards)
    .where(eq(prospectScorecards.prospectId, prospectId))
    .limit(1)

  if (!scorecard) {
    return (
      <div className="story-page">
        <style>{CSS}</style>
        <div className="page">
          <header className="mast">
            <Link href="/" className="brand">
              Service Ghost
            </Link>
            <span className="tag">Private</span>
          </header>
          <section style={{ paddingTop: 120, paddingBottom: 120, textAlign: 'center' }}>
            <h1 style={{ fontSize: 'clamp(28px, 4vw, 38px)', marginBottom: 16, fontFamily: 'var(--serif)' }}>
              Scorecard not ready yet
            </h1>
            <p style={{ color: 'var(--muted)', marginBottom: 28, maxWidth: 480, marginLeft: 'auto', marginRight: 'auto' }}>
              Your Job Leak Scorecard is being prepared. We'll send you the link when it's ready — typically within 24 hours.
            </p>
            <Link 
              className="stamp" 
              href="/book"
              style={{ 
                display: 'inline-flex',
                width: 'auto',
                minWidth: 240,
                marginTop: 12
              }}
            >
              Book a Launch Call anyway
            </Link>
          </section>
        </div>
      </div>
    )
  }

  // Story-only leaks (Path A) — no scoring on prospect page
  const leaks = [
    {
      num: '01',
      door: scorecard.storyLeak1Door || 'Ghost',
      title: scorecard.storyLeak1Title || '',
      observation: scorecard.storyLeak1Observation || '',
      jobCost: scorecard.storyLeak1JobCost || '',
    },
    {
      num: '02',
      door: scorecard.storyLeak2Door || 'Site',
      title: scorecard.storyLeak2Title || '',
      observation: scorecard.storyLeak2Observation || '',
      jobCost: scorecard.storyLeak2JobCost || '',
    },
    {
      num: '03',
      door: scorecard.storyLeak3Door || 'Both',
      title: scorecard.storyLeak3Title || '',
      observation: scorecard.storyLeak3Observation || '',
      jobCost: scorecard.storyLeak3JobCost || '',
    },
  ].filter(leak => leak.title && leak.observation)

  return (
    <div className="story-page grain">
      <style>{CSS}</style>

      {/* Grain texture overlay */}
      <svg className="wool" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <filter id="n">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" stitchTiles="stitch"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.09  0 0 0 0 0.18  0 0 0 0.028 0"/>
        </filter>
        <rect width="100%" height="100%" filter="url(#n)"/>
      </svg>

      <div className="page">
        <header className="mast">
          <span className="brand">Service Ghost</span>
          <span className="tag">Private</span>
        </header>
        <p className="lede">Job Leak Scorecard</p>

        {/* 1. Status — quiet meta only */}
        <section className="block-status" aria-label="Shop status">
          <span className="sec-label">Status</span>
          <h2 className="shop-name">{prospect.name}</h2>
          <div className="meta-grid">
            <div className="meta-row">
              <span className="k">Niche</span>
              <span className="v">{prospect.niche}</span>
            </div>
            <div className="meta-row">
              <span className="k">City</span>
              <span className="v">{prospect.city}</span>
            </div>
            {prospect.websiteUrl && (
              <div className="meta-row">
                <span className="k">Site</span>
                <span className="v">
                  <a href={prospect.websiteUrl} target="_blank" rel="noopener noreferrer">
                    {prospect.websiteUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                  </a>
                </span>
              </div>
            )}
          </div>
        </section>

        {/* 2. primaryLeak as H1 */}
        <section className="block-headline" aria-label="Primary leak">
          <span className="sec-label">The leak</span>
          <h1 className="headline">{scorecard.primaryLeak || 'Where are your jobs leaking?'}</h1>
        </section>

        {/* 3. Exactly 3 leaks */}
        {leaks.length > 0 && (
          <section className="block-leaks" aria-label="Three job-cost leaks">
            <span className="sec-label">Jobs walking out</span>

            {leaks.map((leak) => (
              <article key={leak.num} className="leak">
                <div className="leak-top">
                  <span className="chip">{leak.door}</span>
                  <span className="leak-num">Leak {leak.num}</span>
                </div>
                <h3 className="leak-title">{leak.title}</h3>
                <p className="leak-obs">{leak.observation}</p>
                <div className="job-cost">
                  <span className="jc-label">Job cost</span>
                  <div className="jc-body" dangerouslySetInnerHTML={{
                    __html: leak.jobCost
                      .replace(/\b(five-figure|₱80,000|₱80–200k|\$800–\$4k)\b/gi, '<em>$&</em>')
                      .replace(/\b(Perma-Liner|Pipe Lining Supply|317 Plumber|Mr\. Plumber|October 1-of-1 seats)\b/g, '<em>$&</em>')
                  }} />
                </div>
              </article>
            ))}
          </section>
        )}

        {/* 4. What we fix */}
        <section className="block-fix" aria-label="What we fix on the call">
          <span className="sec-label">What we fix on the call</span>
          <p className="fix-line">
            {scorecard.fixOnCall || scorecard.primaryLeak || 'Make the door work so the jobs land with you.'}
          </p>
        </section>

        {/* 5. Ticket (no price) */}
        <section className="block-ticket" aria-label="Walkthrough ticket">
          <span className="sec-label">Walkthrough</span>
          <div className="ticket" role="img" aria-label="Book a walkthrough ticket, 15 to 20 minutes, no price">
            <div className="body">
              <div className="brand-row">
                <span className="t-brand">Service Ghost</span>
                <span className="serial">SG · {prospect.name.slice(0, 3).toUpperCase()} · 001</span>
              </div>
              <a className="stamp" href={LAUNCH_CALL_URL}>Book a walkthrough</a>
              <p className="path">Scorecard <span>→</span> Launch Call</p>
            </div>
            <div className="perf" aria-hidden="true"></div>
            <div className="stub">
              <div className="stub-label">Tear stub</div>
              <div className="duration">15–20 MIN</div>
              <div className="duration-sub">On the call</div>
              <div className="admit">Admit one</div>
            </div>
          </div>
          <p className="ticket-note">The story is drawn. Tear the stub.</p>
        </section>

        <footer className="foot">Private · not indexed</footer>
      </div>

      {/* Sticky under thumb */}
      <div className="sticky" id="book">
        <a className="cta" href={LAUNCH_CALL_URL}>Book a walkthrough</a>
        <p className="hint">15–20 min · Scorecard → Launch Call</p>
      </div>
    </div>
  )
}

// Story-only CSS — cream paper newspaper
const CSS = `
/* Service Ghost — Story-only scorecard (Path A)
   Cream paper tokens. Radius 0. No ring geometry. Madder = leak accent. */

:root {
  --paper: #F5F0E3;
  --raised: #FAF7EE;
  --sunk: #E8E2D4;
  --ink: #1A162E;
  --muted: #5C5668;
  --rule: #C9C1B0;
  --madder: #9A2929;
  --hair: 1px solid var(--rule);
  --ink-hair: 1.5px solid var(--ink);
  --serif: "Instrument Serif", Georgia, serif;
  --ui: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: "IBM Plex Mono", "SF Mono", Consolas, monospace;
}

* {
  box-sizing: border-box;
  border-radius: 0 !important;
}

.story-page {
  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--ui);
  font-size: 14px;
  line-height: 1.45;
  font-weight: 400;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  padding-bottom: 88px;
  position: relative;
}

.grain::before {
  content: "";
  pointer-events: none;
  position: fixed;
  inset: 0;
  z-index: 50;
  opacity: 0.035;
  background-image: radial-gradient(circle, var(--ink) 0.55px, transparent 0.6px);
  background-size: 3px 3px;
  mix-blend-mode: multiply;
}

.wool {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 40;
  mix-blend-mode: multiply;
}

.page {
  max-width: 390px;
  margin: 0 auto;
  padding: 22px 20px 28px;
}

/* ——— Mast ——— */
.mast {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 12px;
  border-bottom: 1.5px solid var(--ink);
  margin-bottom: 8px;
}
.mast .brand {
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink);
}
.mast .tag {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}
.lede {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 22px;
}

/* ——— Status (quiet meta — no rings) ——— */
.block-status {
  padding-bottom: 22px;
  border-bottom: var(--hair);
  margin-bottom: 24px;
}
.sec-label {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 14px;
  display: block;
}
.shop-name {
  font-family: var(--ui);
  font-weight: 600;
  font-size: 18px;
  letter-spacing: -0.02em;
  color: var(--ink);
  line-height: 1.2;
  margin-bottom: 10px;
}
.meta-grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.meta-row {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 10px;
  align-items: baseline;
}
.meta-row .k {
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
}
.meta-row .v {
  font-family: var(--ui);
  font-size: 13px;
  color: var(--ink);
  line-height: 1.35;
  word-break: break-word;
}
.meta-row .v a {
  color: var(--ink);
  text-decoration: none;
  border-bottom: 1px solid var(--rule);
}

/* ——— Headline ——— */
.block-headline {
  padding-bottom: 24px;
  border-bottom: 1.5px solid var(--ink);
  margin-bottom: 26px;
}
.block-headline .sec-label {
  color: var(--madder);
  margin-bottom: 12px;
}
.headline {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 30px;
  line-height: 1.18;
  letter-spacing: -0.015em;
  color: var(--ink);
}

/* ——— Leaks ——— */
.block-leaks {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-bottom: 8px;
}
.block-leaks > .sec-label {
  margin-bottom: 16px;
}

.leak {
  background: var(--raised);
  border: var(--hair);
  border-bottom: 0;
  padding: 18px 16px 20px;
}
.leak:last-of-type {
  border-bottom: var(--hair);
  margin-bottom: 28px;
}
.leak-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.chip {
  display: inline-flex;
  align-items: center;
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--paper);
  background: var(--madder);
  border: 1.5px solid var(--ink);
  padding: 4px 8px;
}
.leak-num {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
}
.leak-title {
  font-family: var(--ui);
  font-weight: 600;
  font-size: 16px;
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--ink);
  margin-bottom: 10px;
}
.leak-obs {
  font-family: var(--ui);
  font-size: 14px;
  line-height: 1.5;
  color: var(--ink);
  margin-bottom: 14px;
}
.job-cost {
  border-top: var(--hair);
  padding-top: 12px;
}
.job-cost .jc-label {
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--madder);
  margin-bottom: 6px;
  display: block;
}
.job-cost .jc-body {
  font-family: var(--ui);
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--ink);
}
.job-cost .jc-body em {
  font-style: normal;
  font-weight: 600;
  color: var(--madder);
}

/* ——— Fix on call ——— */
.block-fix {
  padding: 20px 16px 22px;
  background: var(--sunk);
  border: var(--ink-hair);
  margin-bottom: 28px;
}
.block-fix .sec-label {
  color: var(--ink);
  margin-bottom: 10px;
}
.fix-line {
  font-family: var(--serif);
  font-size: 22px;
  line-height: 1.28;
  letter-spacing: -0.01em;
  color: var(--ink);
}

/* ——— Inline ticket (scroll end) ——— */
.block-ticket {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-bottom: 20px;
  border-bottom: var(--hair);
  margin-bottom: 20px;
}
.ticket {
  display: flex;
  flex-direction: column;
  width: 100%;
  background: var(--paper);
  border: 2px solid var(--ink);
  box-shadow:
    5px 5px 0 0 var(--sunk),
    0 0 0 1px var(--rule);
}
.ticket .body {
  padding: 20px 18px 16px;
  display: flex;
  flex-direction: column;
}
.ticket .brand-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 16px;
}
.ticket .t-brand {
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink);
}
.ticket .serial {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--muted);
}
.stamp {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  background: var(--madder);
  color: var(--paper);
  font-family: var(--mono);
  font-weight: 500;
  font-size: 15px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  padding: 16px 12px;
  margin-bottom: 14px;
  border: 2px solid var(--ink);
  text-align: center;
  line-height: 1.35;
  text-decoration: none;
}
.stamp:hover {
  color: var(--paper);
  background: color-mix(in srgb, var(--madder) 90%, #000);
}
.path {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink);
}
.path span { color: var(--muted); margin: 0 6px; }
.perf {
  height: 0;
  position: relative;
  border-top: 2px dashed var(--ink);
  margin: 0 12px;
}
.perf::before,
.perf::after {
  content: "";
  position: absolute;
  top: -9px;
  width: 16px;
  height: 16px;
  background: var(--paper);
  border: 2px solid var(--ink);
  border-radius: 50% !important;
}
.perf::before { left: -20px; }
.perf::after { right: -20px; }
.stub {
  padding: 16px 18px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: var(--raised);
}
.stub .stub-label {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 10px;
}
.duration {
  font-family: var(--ui);
  font-weight: 600;
  font-size: 24px;
  letter-spacing: -0.03em;
  color: var(--ink);
  line-height: 1;
  margin-bottom: 4px;
}
.duration-sub {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 10px;
}
.admit {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--madder);
}
.ticket-note {
  font-family: var(--serif);
  font-size: 20px;
  letter-spacing: -0.01em;
  color: var(--ink);
  text-align: center;
  line-height: 1.3;
}

/* ——— Footer ——— */
.foot {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  text-align: center;
  padding: 8px 0 12px;
}

/* ——— Sticky Book ——— */
.sticky {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  background: var(--paper);
  border-top: 1.5px solid var(--ink);
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px));
  box-shadow: 0 -4px 0 0 var(--sunk);
  max-width: 390px;
  margin: 0 auto;
}
.sticky .cta {
  width: 100%;
  padding: 15px 18px;
  font-size: 13px;
  letter-spacing: 0.14em;
  border: 2px solid var(--ink);
  display: block;
  text-align: center;
  background: var(--madder);
  color: var(--paper);
  font-family: var(--mono);
  font-weight: 500;
  text-transform: uppercase;
  text-decoration: none;
}
.sticky .cta:hover {
  color: var(--paper);
  background: color-mix(in srgb, var(--madder) 90%, #000);
}
.sticky .hint {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  text-align: center;
  margin-top: 8px;
}

@media (min-width: 391px) {
  .page {
    max-width: 100%;
    padding: 32px 40px 40px;
  }
  .headline {
    font-size: 36px;
  }
  .leak-title {
    font-size: 18px;
  }
  .sticky {
    max-width: 100%;
  }
}
`
