import { notFound } from 'next/navigation'
import { pageMetadata } from '@/lib/seo/metadata'
import { LAUNCH_CALL_URL } from '@/lib/marketing/urls'
import { runAdvancedPropTechScorecard } from '@/lib/scorecard/pipeline-real'
import { CATEGORY_LABELS, CATEGORY_ORDER, plural } from '@/lib/scorecard/scoring'
import type { CategoryKey, CategoryScore, CompetitorData, ScoredCheck } from '@/lib/scorecard/types'

export const metadata = pageMetadata({
  title: 'Digital Presence Scorecard — Advanced Prop Tech',
  description: 'Measured digital presence scorecard: AI answers, Google listing, competitors, reviews, and the rest of the checks.',
  path: '/scorecard/advanced-prop-tech',
  noIndex: true,
})

const CATEGORY_BLURB: Record<CategoryKey, string> = {
  aiVisibility: 'Whether ChatGPT or Google’s AI names this business when people ask for companies like yours.',
  jobCapture: 'How easily a visitor can tap to call, send a form, or open chat — without hunting.',
  googleBusinessProfile: 'The Google listing people see on Maps: claimed or not, hours, photos, category, and the basics filled in.',
  websiteQuality: 'How the site feels on a phone: speed, layout shift, a valid certificate, and readable text.',
  reviews: 'How this listing’s reviews compare with the three businesses that hold the Maps top spots.',
  localVisibility: 'Whether the business shows up in Google Maps and regular search, and whether the name, address and phone match.',
  onlineFootprint: 'Directory listings, social links, business details in the page code, and other sites linking in.',
  marketingSignals: 'Whether email is set up so it doesn’t land in spam, and whether the site can measure visits.',
}

function ringArc(score: number | null, max: number, radius: number) {
  if (score === null) return { dasharray: '0 999' }
  const circumference = 2 * Math.PI * radius
  const arcLength = circumference * (score / max)
  return { dasharray: `${arcLength.toFixed(3)} ${circumference - arcLength}` }
}

function promptLabel(query: string, source: string): string {
  if (source === 'openai' || source === 'perplexity') {
    const cut = query.indexOf('?')
    return cut >= 0 ? query.slice(0, cut + 1) : query
  }
  return query
}

function replyLabel(comp: CompetitorData): string {
  if (comp.ownerResponseRate === null) return 'No reviews'
  return `${Math.round(comp.ownerResponseRate * 100)}% (${comp.repliesFound} of ${comp.reviewsSampled})`
}

function competitorNote(comp: CompetitorData): string | null {
  if (comp.reviewCount > 1 || !comp.newestReview) return null
  const year = new Date(comp.newestReview).getUTCFullYear()
  return `Holds the #${comp.rank} spot with ${plural(comp.reviewCount, 'review')}, from ${year}`
}

export default function AdvancedPropTechUltimateScorecard() {
  if (process.env.NODE_ENV === 'production' && process.env.VERCEL_ENV === 'production') {
    notFound()
  }

  const result = runAdvancedPropTechScorecard()
  const { findings, scores } = result
  const competitors = result.competitors.slice(0, 3)
  const mentions = findings.aiVisibility.value.mentions
  const googleShown = mentions.filter(m => m.source === 'google_ai_overview' && m.aiOverviewShown !== false)
  const googleHidden = mentions.filter(m => m.source === 'google_ai_overview' && m.aiOverviewShown === false)
  const chatMentions = mentions.filter(m => m.source === 'openai' || m.source === 'perplexity')
  const citations = findings.citations.value
  const directoryRows: Array<{ name: string; state: 'found' | 'missing' | 'pending' }> = [
    ...citations.checked.map(name => ({ name, state: (citations.found.includes(name) ? 'found' : 'missing') as 'found' | 'missing' })),
    ...(citations.notChecked ?? []).map(name => ({ name, state: 'pending' as const })),
  ]

  const overallScore = scores.total
  const overallMax = 100
  const isClosed = overallScore === overallMax
  const heroArc = ringArc(overallScore, overallMax, 134)
  const ratio = scores.measuredMax > 0 ? (scores.earned / scores.measuredMax) * 100 : 0
  const unchecked = CATEGORY_ORDER.reduce((sum, key) => sum + scores.details[key].max, 0) - scores.measuredMax

  const you = {
    reviews: findings.reviewCount.value.count,
    rating: findings.starRating.value,
    photos: findings.gbpPhotos.value,
    claimed: findings.gbpExists.value,
    mapsDepth: findings.mapPackRank.value.checkedDepth,
  }

  return (
    <div className="scorecard-page grain">
      <style>{CSS}</style>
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
          <span className="tag">Private scorecard</span>
        </header>
        <p className="lede">{result.input.businessName}</p>

        <section className="block-status" aria-label="Status">
          <span className="sec-label">Status</span>
          <div className="hero-wrap score-ring" role="img" aria-label={`Your score ${overallScore} out of ${overallMax}, ${scores.grade}`}>
            <svg viewBox="0 0 280 280" width="280" height="280" aria-hidden="true">
              <circle className="track" cx="140" cy="140" r="134" strokeWidth="12" />
              <circle className={`arc ${isClosed ? 'is-closed' : ''}`} cx="140" cy="140" r="134" strokeWidth="12" strokeDasharray={heroArc.dasharray} />
            </svg>
            <div className="core">
              <span className="num">{overallScore}</span>
              <span className="denom">/{overallMax}</span>
              <span className="eyebrow">Your score · {scores.grade}</span>
            </div>
          </div>
          <p className="verdict">{result.primaryLeak}</p>
        </section>

        <section className="block-hero" aria-label="AI Visibility">
          <span className="sec-label">Primary leak</span>
          <h2 className="hero-title">Not named by AI</h2>
          <p className="hero-explain">
            When people ask ChatGPT or Google’s AI for companies like yours, these are the names that come back. Yours is not among them.
          </p>
          {[...googleShown, ...chatMentions].map((m, idx) => (
            <div className="ai-recs" key={`${m.source}-${idx}`}>
              <p className="ai-label">{m.source === 'google_ai_overview' ? 'Google AI' : 'ChatGPT'} · {promptLabel(m.query, m.source)}</p>
              {(m.businessesNamed ?? []).length > 0 ? (
                <ul className="ai-list">
                  {(m.businessesNamed ?? []).map(name => <li key={name}>{name}</li>)}
                </ul>
              ) : (
                <p className="ai-empty">No companies named.</p>
              )}
            </div>
          ))}
          {googleHidden.length > 0 && (
            <p className="ai-footnote">
              Google showed no AI answer for {googleHidden.map(m => `“${m.query}”`).join(', ')}.
            </p>
          )}
        </section>

        {competitors.length > 0 && (
          <section className="block-competitors" aria-label="Your competition">
            <span className="sec-label">Who holds the top 3 spots</span>
            <p className="comp-explain">
              These are the businesses in the Google Maps top 3 for “{result.competitorKeyword}” in {result.input.city}.
            </p>
            <div className="comp-grid">
              {competitors.map(comp => (
                <div key={comp.placeId ?? comp.name} className="comp-card">
                  <div className="comp-rank">#{comp.rank}</div>
                  <h3 className="comp-name">{comp.name}</h3>
                  <div className="comp-stats">
                    <div className="comp-stat">
                      <span className="stat-label">Rating</span>
                      <span className="stat-value">{comp.rating === null ? 'No rating' : `${comp.rating.toFixed(1)} ★`}</span>
                    </div>
                    <div className="comp-stat">
                      <span className="stat-label">Reviews</span>
                      <span className="stat-value">{plural(comp.reviewCount, 'review')}</span>
                    </div>
                    <div className="comp-stat">
                      <span className="stat-label">New reviews (90 days)</span>
                      <span className="stat-value">{comp.reviewVelocity90d ?? '—'}</span>
                    </div>
                    <div className="comp-stat">
                      <span className="stat-label">Reply rate</span>
                      <span className="stat-value">{replyLabel(comp)}</span>
                    </div>
                  </div>
                  {competitorNote(comp) && <p className="comp-note">{competitorNote(comp)}</p>}
                </div>
              ))}
            </div>
            <div className="comp-you">
              <p className="you-label">Your listing</p>
              <p className="you-stats">
                {plural(you.reviews, 'review')}
                {' · '}
                {you.rating === null ? 'no rating yet' : `${you.rating.toFixed(1)} ★`}
                {' · '}
                not in the Maps top {you.mapsDepth}
                {' · '}
                {plural(you.photos, 'photo')}
                {' · '}
                {you.claimed === 'claimed' ? 'listing claimed' : you.claimed === 'unclaimed' ? 'listing not claimed' : 'no Google listing'}
              </p>
            </div>
          </section>
        )}

        <section className="block-breakdown" aria-label="How the score adds up">
          <span className="sec-label">How the score adds up</span>
          <table className="addup">
            <thead>
              <tr>
                <th>Category</th>
                <th>Earned</th>
                <th>Checked</th>
                <th>Weight</th>
              </tr>
            </thead>
            <tbody>
              {CATEGORY_ORDER.map(key => {
                const row = scores.details[key]
                return (
                  <tr key={key}>
                    <td>{CATEGORY_LABELS[key]}</td>
                    <td>{row.score === null ? '—' : row.score}</td>
                    <td>{row.measuredMax}</td>
                    <td>{row.max}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td>{scores.earned}</td>
                <td>{scores.measuredMax}</td>
                <td>{CATEGORY_ORDER.reduce((sum, key) => sum + scores.details[key].max, 0)}</td>
              </tr>
            </tfoot>
          </table>
          <p className="formula">
            {scores.earned} ÷ {scores.measuredMax} × 100 = {ratio.toFixed(1)} → {scores.total}
            {unchecked > 0 ? ` · ${unchecked} points not checked yet, left out of the total` : ''}
          </p>
        </section>

        <section className="block-categories" aria-label="Score breakdown">
          <span className="sec-label">Where you stand</span>
          <div className="categories-grid">
            <div className="categories-col">
              {CATEGORY_ORDER.filter((_, idx) => idx % 2 === 0).map(key => (
                <CategoryPanel key={key} categoryKey={key} details={scores.details[key]} />
              ))}
            </div>
            <div className="categories-col">
              {CATEGORY_ORDER.filter((_, idx) => idx % 2 === 1).map(key => (
                <CategoryPanel key={key} categoryKey={key} details={scores.details[key]} />
              ))}
            </div>
          </div>
        </section>

        <section className="block-directories" aria-label="Directory listings">
          <span className="sec-label">Online directories</span>
          <details className="directory-details">
            <summary>
              <span className="dir-label">
                Found on {citations.found.length} of {citations.checked.length} directories checked
              </span>
              <span className="dir-chevron" aria-hidden="true">▼</span>
            </summary>
            <div className="dir-content">
              <p className="dir-explain">
                Directories are extra places people look for a local company. We searched the ones below; a miss here is not the same as a search we have not run yet.
              </p>
              <ul className="dir-list">
                {directoryRows.map(row => (
                  <li key={row.name} className={row.state === 'found' ? 'dir-found' : row.state === 'pending' ? 'dir-pending' : 'dir-missing'}>
                    <span className="dir-mark">{row.state === 'found' ? '✓' : row.state === 'pending' ? '—' : '✗'}</span>
                    <span>{row.name}{row.state === 'pending' ? ' · not checked yet' : ''}</span>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </section>
      </div>

      {!isClosed && (
        <div className="sticky-book" role="complementary" aria-label="Book a call">
          <a className="cta-bar" href={LAUNCH_CALL_URL}>Fix these leaks — book a call</a>
          <p className="quiet">We walk through your scorecard · 15–20 min</p>
        </div>
      )}
    </div>
  )
}

function CategoryPanel({ categoryKey, details }: { categoryKey: CategoryKey; details: CategoryScore }) {
  const unmeasured = details.score === null
  return (
    <details className="category">
      <summary>
        <span className="cat-label">{CATEGORY_LABELS[categoryKey]}</span>
        <span className="cat-score">
          {unmeasured ? 'Not checked yet' : `${details.score}/${details.measuredMax}`}
        </span>
        <span className="cat-chevron" aria-hidden="true">▼</span>
      </summary>
      <div className="cat-content">
        <p className="cat-explain">{CATEGORY_BLURB[categoryKey]}</p>
        <p className="cat-meta">{details.measuredMax} of {details.max} points checked</p>
        <div className="checks">
          {details.checks.map((check: ScoredCheck) => (
            <div key={check.id} className={`check check-${check.status === 'n/a' ? 'na' : check.status}`}>
              <span className="check-mark" aria-hidden="true">
                {check.status === 'pass' && '✓'}
                {check.status === 'warn' && '!'}
                {check.status === 'fail' && '✗'}
                {check.status === 'n/a' && '—'}
              </span>
              <span className="check-body">
                <span className="check-name">{check.name}</span>
                <span className="check-detail">{check.detail}</span>
              </span>
              <span className="check-score">{check.points}/{check.max}</span>
            </div>
          ))}
        </div>
      </div>
    </details>
  )
}

const CSS = `
:root {
  --paper: #F5F0E3;
  --raised: #FAF7EE;
  --sunk: #E8E2D4;
  --ink: #1A162E;
  --muted: #5C5668;
  --rule: #C9C1B0;
  --madder: #9A2929;
  --signal: #C6F230;
  --hair: 1px solid var(--rule);
  --serif: var(--font-instrument-serif), "Instrument Serif", Georgia, serif;
  --ui: var(--font-geist-sans), "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: var(--font-ibm-plex-mono), "IBM Plex Mono", "SF Mono", Consolas, monospace;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; border-radius: 0 !important; }

.scorecard-page {
  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--ui);
  font-size: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
  padding-bottom: 120px;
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
.wool { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 40; mix-blend-mode: multiply; }
.page { max-width: 390px; margin: 0 auto; padding: 24px 22px 0; }

.mast { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 12px; border-bottom: 1.5px solid var(--ink); margin-bottom: 10px; }
.mast .brand { font-family: var(--mono); font-size: 13px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; }
.mast .tag { font-family: var(--mono); font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
.lede { font-family: var(--mono); font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); margin-bottom: 28px; }

.block-status { display: flex; flex-direction: column; align-items: center; padding-bottom: 36px; border-bottom: var(--hair); margin-bottom: 28px; }
.sec-label { align-self: flex-start; font-family: var(--mono); font-size: 12px; font-weight: 500; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); margin-bottom: 20px; }

.score-ring { position: relative; display: grid; place-items: center; background: none; border: none; outline: none; box-shadow: none; overflow: visible; }
.score-ring svg { display: block; width: 100%; height: 100%; overflow: visible; background: none; border: none; outline: none; box-shadow: none; }
.score-ring .track { fill: none; stroke: var(--rule); }
.score-ring .arc { fill: none; stroke: var(--madder); transform: rotate(-90deg); transform-origin: 50% 50%; }
.score-ring .arc.is-closed { stroke: var(--signal); }
.score-ring .core { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; pointer-events: none; }
.score-ring .num { font-weight: 600; color: var(--ink); line-height: 0.9; letter-spacing: -0.04em; }
.score-ring .denom { font-family: var(--mono); color: var(--muted); }
.score-ring .eyebrow { font-family: var(--mono); font-weight: 500; text-transform: uppercase; letter-spacing: 0.14em; color: var(--muted); }
.hero-wrap { width: 190px; height: 190px; margin-bottom: 28px; background: none; border: none; outline: none; box-shadow: none; overflow: visible; }
.hero-wrap .num { font-size: 72px; }
.hero-wrap .denom { font-size: 15px; margin-top: 4px; }
.hero-wrap .eyebrow { font-size: 11px; margin-top: 10px; }
.verdict { font-family: var(--serif); font-size: 26px; line-height: 1.3; color: var(--ink); text-align: center; max-width: 18ch; }

.block-hero { padding: 24px 0 28px; border-bottom: var(--hair); margin-bottom: 28px; }
.hero-title { font-family: var(--serif); font-size: 32px; line-height: 1.2; letter-spacing: -0.015em; color: var(--madder); margin-bottom: 14px; }
.hero-explain { font-size: 15px; line-height: 1.55; margin-bottom: 20px; }
.ai-recs { background: var(--sunk); padding: 16px 18px; border: var(--hair); margin-bottom: 10px; }
.ai-label { font-family: var(--mono); font-size: 11px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 10px; }
.ai-list { list-style: none; display: flex; flex-direction: column; gap: 6px; }
.ai-list li { font-size: 14px; padding-left: 14px; position: relative; }
.ai-list li::before { content: "→"; position: absolute; left: 0; color: var(--madder); }
.ai-empty, .ai-footnote { font-size: 13px; color: var(--muted); line-height: 1.5; }
.ai-footnote { margin-top: 8px; }

.block-competitors { padding: 24px 0 28px; border-bottom: var(--hair); margin-bottom: 28px; }
.comp-explain { font-size: 14px; line-height: 1.55; margin-bottom: 20px; }
.comp-grid { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
.comp-card { border: 1.5px solid var(--madder); background: var(--raised); padding: 14px 16px; position: relative; }
.comp-rank { position: absolute; top: 14px; right: 16px; font-family: var(--mono); font-size: 18px; font-weight: 600; color: var(--madder); }
.comp-name { font-size: 16px; font-weight: 600; line-height: 1.3; margin-bottom: 12px; padding-right: 36px; }
.comp-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; }
.comp-stat { display: flex; flex-direction: column; gap: 3px; }
.stat-label { font-family: var(--mono); font-size: 10px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
.stat-value { font-size: 14px; font-weight: 500; }
.comp-note { margin-top: 12px; font-size: 13px; line-height: 1.4; color: var(--madder); font-weight: 500; }
.comp-you { padding: 14px 16px; background: var(--sunk); border: var(--hair); }
.you-label { font-family: var(--mono); font-size: 11px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
.you-stats { font-size: 14px; line-height: 1.5; }

.block-breakdown { padding: 24px 0 28px; border-bottom: var(--hair); margin-bottom: 8px; }
.addup { width: 100%; border-collapse: collapse; font-size: 13px; }
.addup th, .addup td { text-align: left; padding: 8px 6px; border-bottom: var(--hair); }
.addup th { font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); font-weight: 500; }
.addup td:nth-child(2), .addup td:nth-child(3), .addup td:nth-child(4),
.addup th:nth-child(2), .addup th:nth-child(3), .addup th:nth-child(4) { text-align: right; font-family: var(--mono); }
.addup tfoot td { font-weight: 600; border-bottom: 0; padding-top: 10px; }
.formula { margin-top: 12px; font-size: 13px; color: var(--muted); line-height: 1.5; }

.block-categories { padding: 24px 0 32px; }
.categories-grid, .categories-col { display: flex; flex-direction: column; gap: 10px; }
.category { border: 1.5px solid var(--ink); background: var(--paper); }
.category summary { display: flex; align-items: center; gap: 12px; padding: 14px 16px; list-style: none; cursor: pointer; }
.category summary::-webkit-details-marker { display: none; }
.cat-label { flex: 1; font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
.cat-score { font-family: var(--mono); font-size: 14px; color: var(--muted); flex-shrink: 0; }
.cat-chevron { font-size: 10px; color: var(--muted); flex-shrink: 0; transition: transform 0.2s ease; }
.category[open] .cat-chevron { transform: rotate(180deg); }
.cat-content { padding: 14px 16px 16px; border-top: var(--hair); margin: 0 16px 0; }
.cat-explain { font-size: 14px; line-height: 1.6; margin-bottom: 8px; }
.cat-meta { font-family: var(--mono); font-size: 11px; color: var(--muted); margin-bottom: 14px; }
.checks { display: flex; flex-direction: column; gap: 8px; }
.check { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; background: var(--raised); border: var(--hair); }
.check-pass { border-color: var(--signal); }
.check-warn { border-color: var(--madder); }
.check-fail { border-color: var(--madder); }
.check-na { opacity: 0.55; }
.check-mark { font-size: 14px; font-weight: 600; width: 16px; flex-shrink: 0; text-align: center; margin-top: 1px; }
.check-pass .check-mark { color: var(--signal); filter: brightness(0.5); }
.check-warn .check-mark, .check-fail .check-mark { color: var(--madder); }
.check-na .check-mark { color: var(--muted); }
.check-body { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.check-name { font-size: 13px; line-height: 1.4; }
.check-detail { font-size: 12px; line-height: 1.45; color: var(--muted); }
.check-score { font-family: var(--mono); font-size: 12px; color: var(--muted); flex-shrink: 0; }

.block-directories { padding: 24px 0 32px; border-top: var(--hair); }
.directory-details { border: 1.5px solid var(--ink); background: var(--paper); }
.directory-details summary { display: flex; align-items: center; gap: 12px; padding: 14px 16px; list-style: none; cursor: pointer; }
.directory-details summary::-webkit-details-marker { display: none; }
.dir-label { flex: 1; font-size: 15px; font-weight: 600; }
.dir-chevron { font-size: 10px; color: var(--muted); transition: transform 0.2s ease; }
.directory-details[open] .dir-chevron { transform: rotate(180deg); }
.dir-content { padding: 14px 16px 16px; border-top: var(--hair); margin: 0 16px 0; }
.dir-explain { font-size: 14px; line-height: 1.6; margin-bottom: 16px; }
.dir-list { list-style: none; display: flex; flex-direction: column; gap: 8px; }
.dir-list li { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--raised); border: var(--hair); font-size: 14px; }
.dir-found { border-color: var(--signal); }
.dir-missing { border-color: var(--madder); }
.dir-pending { opacity: 0.7; }
.dir-mark { font-weight: 600; width: 16px; text-align: center; }
.dir-found .dir-mark { color: var(--signal); filter: brightness(0.5); }
.dir-missing .dir-mark { color: var(--madder); }
.dir-pending .dir-mark { color: var(--muted); }

.sticky-book {
  position: fixed; left: 0; right: 0; bottom: 0; width: 390px; max-width: 100%; margin: 0 auto; z-index: 60;
  background: var(--paper); border-top: 1.5px solid var(--ink);
  padding: 12px 16px calc(14px + env(safe-area-inset-bottom, 0px));
  display: flex; flex-direction: column; gap: 8px; box-shadow: 0 -4px 0 0 var(--sunk);
}
.sticky-book .cta-bar {
  display: flex; align-items: center; justify-content: center; width: 100%;
  background: var(--madder); color: var(--paper); font-family: var(--mono); font-weight: 500; font-size: 14px;
  text-decoration: none; padding: 14px 12px; text-align: center; line-height: 1.25;
}
.sticky-book .cta-bar:hover { filter: brightness(0.92); }
.sticky-book .quiet { font-family: var(--mono); font-size: 11px; letter-spacing: 0.04em; color: var(--muted); text-align: center; line-height: 1.4; }

@media (min-width: 960px) {
  .scorecard-page { padding-bottom: 0; }
  .page { max-width: 1160px; padding: 48px 56px 0; }
  .block-status { display: grid; grid-template-columns: 1fr auto; gap: 0 56px; align-items: start; padding: 48px 0 52px; }
  .block-status .sec-label { grid-column: 1; margin-bottom: 22px; }
  .block-status .hero-wrap { grid-column: 2; grid-row: 1 / 3; width: 280px; height: 280px; justify-self: end; margin-bottom: 0; }
  .block-status .hero-wrap .num { font-size: 100px; }
  .block-status .hero-wrap .denom { font-size: 17px; margin-top: 4px; }
  .block-status .hero-wrap .eyebrow { font-size: 11px; margin-top: 14px; }
  .block-status .verdict { grid-column: 1; text-align: left; font-size: 44px; line-height: 1.18; max-width: 34ch; }
  .block-hero { padding: 36px 0 40px; }
  .hero-title { font-size: 48px; }
  .hero-explain { font-size: 16px; max-width: 68ch; }
  .comp-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .block-categories { padding: 36px 0 48px; }
  .categories-grid { flex-direction: row; gap: 16px; align-items: flex-start; }
  .categories-col { flex: 1; gap: 12px; }
  .category summary { padding: 18px 20px; }
  .cat-content { padding: 18px 20px 20px; margin: 0 20px 0; }
  .sticky-book {
    position: relative; width: 100%; max-width: none; margin: 48px 0 0; padding: 56px 56px 64px;
    background: var(--sunk); border-top: var(--hair); gap: 16px; box-shadow: none;
  }
  .sticky-book .cta-bar { max-width: 520px; margin: 0 auto; font-size: 15px; padding: 20px 32px; }
  .sticky-book .quiet { font-size: 12px; letter-spacing: 0.06em; }
}

@media (max-width: 960px) and (min-width: 391px) {
  .page { padding: 32px 40px 0; }
}
`
