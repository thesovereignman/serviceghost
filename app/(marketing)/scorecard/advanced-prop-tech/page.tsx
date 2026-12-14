import { notFound } from 'next/navigation'
import { pageMetadata } from '@/lib/seo/metadata'
import { runAdvancedPropTechScorecard } from '@/lib/scorecard/pipeline-real'

export const metadata = pageMetadata({
  title: 'Digital Presence Scorecard — Advanced Prop Tech',
  description: 'Complete measured analysis: AI visibility, Google Business Profile, competitors, reviews, and more',
  path: '/scorecard/advanced-prop-tech',
  noIndex: true,
})

// Compute ring arc parameters (12 o'clock start, clockwise)
function ringArc(score: number | null, max: number, radius: number) {
  if (score === null) return { dasharray: '0 999' }
  const circumference = 2 * Math.PI * radius
  const progress = score / max
  const arcLength = circumference * progress
  const gapLength = circumference - arcLength
  return { dasharray: `${arcLength.toFixed(3)} ${gapLength.toFixed(3)}` }
}

export default async function AdvancedPropTechUltimateScorecard() {
  // Sample page is local/dev only. Production builds (including Vercel) 404.
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production') {
    notFound()
  }

  // Run the real pipeline
  const result = await runAdvancedPropTechScorecard()
  const { findings, scores } = result

  // Extract competitor data
  const competitors = findings.competitors.slice(0, 3)

  // AI visibility competitors
  const aiCompetitors = findings.aiVisibility.value.mentions
    .filter(m => m.mentioned && m.competitors)
    .flatMap(m => m.competitors || [])
    .slice(0, 5)

  // Directory status
  const directories = findings.citations.value
  const hasDirectories = directories.found.length > 0

  // Total score
  const overallScore = scores.total
  const overallMax = 100
  const isClosed = overallScore === overallMax

  // Compute ring arcs
  const heroArc = ringArc(overallScore, overallMax, 134)

  // Category scores for satellite rings
  const categoryScores = [
    { label: 'AI Visibility', score: scores.aiVisibility, max: 18, key: 'aiVisibility' },
    { label: 'Job Capture', score: scores.jobCapture, max: 25, key: 'jobCapture' },
    { label: 'Google Business Profile', score: scores.googleBusinessProfile, max: 12, key: 'googleBusinessProfile' },
    { label: 'Website Quality', score: scores.websiteQuality, max: 13, key: 'websiteQuality' },
    { label: 'Reviews', score: scores.reviews, max: 10, key: 'reviews' },
    { label: 'Local Visibility', score: scores.localVisibility, max: 11, key: 'localVisibility' },
    { label: 'Online Footprint', score: scores.onlineFootprint, max: 7, key: 'onlineFootprint' },
    { label: 'Marketing', score: scores.marketingSignals, max: 4, key: 'marketingSignals' },
  ]

  // Primary leak based on worst category
  const worstCategory = categoryScores
    .filter(c => c.score !== null)
    .sort((a, b) => (a.score! / a.max) - (b.score! / b.max))[0]
  
  const primaryLeak = worstCategory?.key === 'aiVisibility' 
    ? "Not showing up when people ask ChatGPT or Google AI for shops like yours"
    : worstCategory?.key === 'jobCapture'
    ? "Website visitors leave without calling or booking"
    : worstCategory?.key === 'googleBusinessProfile'
    ? "Google Business Profile exists but nobody has claimed it"
    : "Jobs are getting away from this shop"

  return (
    <div className="scorecard-page grain">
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
          <span className="tag">Private scorecard</span>
        </header>
        
        <p className="lede">Advanced Prop Tech, LLC</p>

        {/* Status section with rings */}
        <section className="block-status" aria-label="Status">
          <span className="sec-label">Status</span>

          {/* Hero ring */}
          <div className="hero-wrap ring" role="img" aria-label={`Your score ${overallScore} out of ${overallMax}`}>
            <svg viewBox="0 0 280 280" width="280" height="280" aria-hidden="true">
              <circle className="track" cx="140" cy="140" r="134" strokeWidth="12" />
              <circle 
                className={`arc ${isClosed ? 'is-closed' : ''}`}
                cx="140" 
                cy="140" 
                r="134" 
                strokeWidth="12"
                strokeDasharray={heroArc.dasharray}
              />
            </svg>
            <div className="core">
              <span className="num">{overallScore}</span>
              <span className="denom">/{overallMax}</span>
              <span className="eyebrow">Your score</span>
            </div>
          </div>

          <p className="verdict">{primaryLeak}</p>
        </section>

        {/* AI Visibility Hero Section */}
        <section className="block-hero" aria-label="AI Visibility">
          <span className="sec-label">🚨 Primary Leak</span>
          <h2 className="hero-title">Not recommended by AI</h2>
          <p className="hero-explain">
            When potential customers ask ChatGPT or Google's AI for security companies in Atlanta, 
            they're shown your competitors instead. This is where jobs leak before people even search Google.
          </p>

          {aiCompetitors.length > 0 && (
            <div className="ai-recs">
              <p className="ai-label">Who AI recommends instead:</p>
              <ul className="ai-list">
                {aiCompetitors.map((comp, idx) => (
                  <li key={idx}>{comp}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Competitor side-by-side */}
        {competitors.length > 0 && (
          <section className="block-competitors" aria-label="Your competition">
            <span className="sec-label">Who holds the top 3 spots</span>
            <p className="comp-explain">
              These are the businesses that show up first when people search Google Maps for security services in your area. 
              They're capturing the jobs you could be getting.
            </p>

            <div className="comp-grid">
              {competitors.map((comp, idx) => (
                <div key={idx} className="comp-card">
                  <div className="comp-rank">#{idx + 1}</div>
                  <h3 className="comp-name">{comp.name}</h3>
                  <div className="comp-stats">
                    <div className="comp-stat">
                      <span className="stat-label">Rating</span>
                      <span className="stat-value">{comp.rating ? `⭐ ${comp.rating}` : 'No rating'}</span>
                    </div>
                    <div className="comp-stat">
                      <span className="stat-label">Reviews</span>
                      <span className="stat-value">{comp.reviewCount || 0} reviews</span>
                    </div>
                    <div className="comp-stat">
                      <span className="stat-label">New (90d)</span>
                      <span className="stat-value">{comp.reviewVelocity90d || 0}</span>
                    </div>
                    <div className="comp-stat">
                      <span className="stat-label">Reply rate</span>
                      <span className="stat-value">{comp.ownerResponseRate ? `${Math.round(comp.ownerResponseRate * 100)}%` : '0%'}</span>
                    </div>
                  </div>
                  {idx === 1 && comp.reviewCount === 1 && (
                    <p className="comp-note">⚠️ Holding this spot with just 1 review from 2021</p>
                  )}
                </div>
              ))}
            </div>

            <div className="comp-you">
              <p className="you-label">Your stats:</p>
              <p className="you-stats">0 reviews · 0% reply rate · Google Business Profile exists but nobody has claimed it</p>
            </div>
          </section>
        )}

        {/* Categories */}
        <section className="block-categories" aria-label="Score breakdown">
          <span className="sec-label">Where you stand</span>

          <div className="categories-grid">
            {/* Left column - even indices (0, 2, 4, 6) */}
            <div className="categories-col">
              {categoryScores.filter((_, idx) => idx % 2 === 0).map((cat) => {
                const details = scores.details[cat.key]
                const isUnmeasured = cat.score === null

                return (
                  <details key={cat.key} className="category">
                    <summary>
                      <span className="cat-label">{cat.label}</span>
                      <span className="cat-score">
                        {isUnmeasured ? 'Not checked yet' : `${cat.score}/${cat.max}`}
                      </span>
                      <span className="cat-chevron" aria-hidden="true">▼</span>
                    </summary>
                    <div className="cat-content">
                  <div className="cat-explain">
                    {cat.key === 'aiVisibility' && (
                      <p>Whether ChatGPT, Google's AI Overviews, and other AI tools recommend your business when people ask for services like yours. 
                      This is becoming the #1 way people discover businesses — before they even open Google Maps or a traditional search.</p>
                    )}
                    {cat.key === 'jobCapture' && (
                      <p>How well your website turns visitors into booked jobs. Includes tap-to-call buttons, booking forms, chat widgets, and clear offers. 
                      If people can't easily call or book when they land on your site, they'll call the next shop instead.</p>
                    )}
                    {cat.key === 'googleBusinessProfile' && (
                      <p>Your Google Business Profile (also called "GBP" or "Google My Business") is your listing on Google Maps and in Google search results. 
                      It shows your hours, photos, reviews, and services. If it's not claimed or set up correctly, you're invisible when neighbors search for help.</p>
                    )}
                    {cat.key === 'websiteQuality' && (
                      <p>How fast your site loads, whether it works on phones, and if it has basic security (HTTPS). 
                      Slow or broken sites make people hit the back button before they even see what you do.</p>
                    )}
                    {cat.key === 'reviews' && (
                      <p>How many Google reviews you have, your average star rating, how many new reviews you get each month, and whether you reply to reviewers. 
                      More recent reviews mean higher rankings and more trust from people searching for your services.</p>
                    )}
                    {cat.key === 'localVisibility' && (
                      <p>Whether you show up in the top 3 on Google Maps (the "map pack") when people nearby search for your services. 
                      Also checks if your Name, Address, and Phone number (NAP) match everywhere online, and if you have pages for each service and area you cover.</p>
                    )}
                    {cat.key === 'onlineFootprint' && (
                      <p>Your presence across online directories like Yelp, BBB, Angi, Nextdoor, Facebook, and Apple Maps. 
                      More listings mean more ways for people to find you, and they help Google trust that you're a real business.</p>
                    )}
                    {cat.key === 'marketingSignals' && (
                      <p>Technical marketing setup: email authentication (SPF, DKIM, DMARC) so your emails don't land in spam, 
                      analytics tracking (Google Analytics, Tag Manager) to measure what's working, and whether you're running paid ads.</p>
                    )}
                  </div>

                  {!isUnmeasured && details && (
                    <div className="checks">
                      {details.checks.map((check, idx) => (
                        <div key={idx} className={`check check-${check.status}`}>
                          <span className="check-mark" aria-hidden="true">
                            {check.status === 'pass' && '✓'}
                            {check.status === 'warn' && '⚠'}
                            {check.status === 'fail' && '✗'}
                            {check.status === 'n/a' && '—'}
                          </span>
                          <span className="check-name">{check.name}</span>
                          <span className="check-score">{check.points}/{check.max}</span>
                        </div>
                      ))}
                    </div>
                      )}
                    </div>
                  </details>
                )
              })}
            </div>

            {/* Right column - odd indices (1, 3, 5, 7) */}
            <div className="categories-col">
              {categoryScores.filter((_, idx) => idx % 2 === 1).map((cat) => {
                const details = scores.details[cat.key]
                const isUnmeasured = cat.score === null

                return (
                  <details key={cat.key} className="category">
                    <summary>
                      <span className="cat-label">{cat.label}</span>
                      <span className="cat-score">
                        {isUnmeasured ? 'Not checked yet' : `${cat.score}/${cat.max}`}
                      </span>
                      <span className="cat-chevron" aria-hidden="true">▼</span>
                    </summary>
                    <div className="cat-content">
                      <div className="cat-explain">
                        {cat.key === 'aiVisibility' && (
                          <p>Whether ChatGPT, Google's AI Overviews, and other AI tools recommend your business when people ask for services like yours. 
                          This is becoming the #1 way people discover businesses — before they even open Google Maps or a traditional search.</p>
                        )}
                        {cat.key === 'jobCapture' && (
                          <p>How well your website turns visitors into booked jobs. Includes tap-to-call buttons, booking forms, chat widgets, and clear offers. 
                          If people can't easily call or book when they land on your site, they'll call the next shop instead.</p>
                        )}
                        {cat.key === 'googleBusinessProfile' && (
                          <p>Your Google Business Profile (also called "GBP" or "Google My Business") is your listing on Google Maps and in Google search results. 
                          It shows your hours, photos, reviews, and services. If it's not claimed or set up correctly, you're invisible when neighbors search for help.</p>
                        )}
                        {cat.key === 'websiteQuality' && (
                          <p>How fast your site loads, whether it works on phones, and if it has basic security (HTTPS). 
                          Slow or broken sites make people hit the back button before they even see what you do.</p>
                        )}
                        {cat.key === 'reviews' && (
                          <p>How many Google reviews you have, your average star rating, how many new reviews you get each month, and whether you reply to reviewers. 
                          More recent reviews mean higher rankings and more trust from people searching for your services.</p>
                        )}
                        {cat.key === 'localVisibility' && (
                          <p>Whether you show up in the top 3 on Google Maps (the "map pack") when people nearby search for your services. 
                          Also checks if your Name, Address, and Phone number (NAP) match everywhere online, and if you have pages for each service and area you cover.</p>
                        )}
                        {cat.key === 'onlineFootprint' && (
                          <p>Your presence across online directories like Yelp, BBB, Angi, Nextdoor, Facebook, and Apple Maps. 
                          More listings mean more ways for people to find you, and they help Google trust that you're a real business.</p>
                        )}
                        {cat.key === 'marketingSignals' && (
                          <p>Technical marketing setup: email authentication (SPF, DKIM, DMARC) so your emails don't land in spam, 
                          analytics tracking (Google Analytics, Tag Manager) to measure what's working, and whether you're running paid ads.</p>
                        )}
                      </div>

                      {!isUnmeasured && details && (
                        <div className="checks">
                          {details.checks.map((check, idx) => (
                            <div key={idx} className={`check check-${check.status}`}>
                              <span className="check-mark" aria-hidden="true">
                                {check.status === 'pass' && '✓'}
                                {check.status === 'warn' && '⚠'}
                                {check.status === 'fail' && '✗'}
                                {check.status === 'n/a' && '—'}
                              </span>
                              <span className="check-name">{check.name}</span>
                              <span className="check-score">{check.points}/{check.max}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </details>
                )
              })}
            </div>
          </div>
        </section>

        {/* Directory Citations */}
        <section className="block-directories" aria-label="Directory listings">
          <span className="sec-label">Online directories</span>
          <details className="directory-details">
            <summary>
              <span className="dir-label">Found in {directories.found.length} of 6 major directories</span>
              <span className="dir-chevron" aria-hidden="true">▼</span>
            </summary>
            <div className="dir-content">
              <p className="dir-explain">
                Online directories like Yelp, BBB (Better Business Bureau), Angi (formerly Angie's List), Nextdoor, Facebook, and Apple Maps 
                are places where people look for local services. Being listed helps people find you and signals to Google that you're a real, established business.
              </p>
              <ul className="dir-list">
                <li className={directories.found.includes('Yelp') ? 'dir-found' : 'dir-missing'}>
                  <span className="dir-mark">{directories.found.includes('Yelp') ? '✓' : '✗'}</span>
                  <span>Yelp</span>
                </li>
                <li className={directories.found.includes('BBB') ? 'dir-found' : 'dir-missing'}>
                  <span className="dir-mark">{directories.found.includes('BBB') ? '✓' : '✗'}</span>
                  <span>BBB (Better Business Bureau)</span>
                </li>
                <li className={directories.found.includes('Angi') ? 'dir-found' : 'dir-missing'}>
                  <span className="dir-mark">{directories.found.includes('Angi') ? '✓' : '✗'}</span>
                  <span>Angi</span>
                </li>
                <li className={directories.found.includes('Nextdoor') ? 'dir-found' : 'dir-missing'}>
                  <span className="dir-mark">{directories.found.includes('Nextdoor') ? '✓' : '✗'}</span>
                  <span>Nextdoor</span>
                </li>
                <li className={directories.found.includes('Facebook') ? 'dir-found' : 'dir-missing'}>
                  <span className="dir-mark">{directories.found.includes('Facebook') ? '✓' : '✗'}</span>
                  <span>Facebook</span>
                </li>
                <li className={directories.found.includes('Apple Maps') ? 'dir-found' : 'dir-missing'}>
                  <span className="dir-mark">{directories.found.includes('Apple Maps') ? '✓' : '✗'}</span>
                  <span>Apple Maps</span>
                </li>
              </ul>
            </div>
          </details>
        </section>
      </div>

      {/* Sticky CTA - only show if not closed */}
      {!isClosed && (
        <div className="sticky-book" role="complementary" aria-label="Book a call">
          <a className="cta-bar" href="/book">Fix these leaks — book a call</a>
          <p className="quiet">We walk through your scorecard · 15–20 min</p>
          <p className="cta-now">
            Rather talk now? Call <a href="tel:+17275945690">(727) 594-5690</a> or{' '}
            <a href="sms:+17275945690">text Jason</a>
          </p>
        </div>
      )}
    </div>
  )
}

// Ultimate Scorecard CSS
const CSS = `
/* Service Ghost — Ultimate Scorecard v2
   Cream paper tokens. Radius 0. Expandable sections. Plain English. */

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
  --ink-hair: 1.5px solid var(--ink);
  --serif: var(--font-instrument-serif), "Instrument Serif", Georgia, serif;
  --ui: var(--font-geist-sans), "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: var(--font-ibm-plex-mono), "IBM Plex Mono", "SF Mono", Consolas, monospace;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border-radius: 0 !important;
}

.scorecard-page {
  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--ui);
  font-size: 14px;
  line-height: 1.45;
  font-weight: 400;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  padding-bottom: 156px;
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
  padding: 24px 22px 0;
}

/* ——— Mast ——— */
.mast {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 12px;
  border-bottom: 1.5px solid var(--ink);
  margin-bottom: 10px;
}
.mast .brand {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink);
}
.mast .tag {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}
.lede {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 28px;
}

/* ——— Status section with rings ——— */
.block-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 36px;
  border-bottom: var(--hair);
  margin-bottom: 28px;
}
.sec-label {
  align-self: flex-start;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 20px;
}

/* Ring components */
.ring {
  position: relative;
  display: grid;
  place-items: center;
  background: none;
  border: none;
  box-shadow: none;
}
.ring svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.ring .track {
  fill: none;
  stroke: var(--rule);
  stroke-linecap: butt;
}
.ring .arc {
  fill: none;
  stroke: var(--madder);
  stroke-linecap: butt;
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
}
.ring .arc.is-closed {
  stroke: var(--signal);
}
.ring .core {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  pointer-events: none;
}
.ring .num {
  font-family: var(--ui);
  font-weight: 600;
  color: var(--ink);
  line-height: 0.9;
  letter-spacing: -0.04em;
}
.ring .denom {
  font-family: var(--mono);
  font-weight: 400;
  color: var(--muted);
  letter-spacing: 0.02em;
}
.ring .eyebrow {
  font-family: var(--mono);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--muted);
}

.hero-wrap {
  width: 190px;
  height: 190px;
  margin-bottom: 28px;
  background: none;
  border: none;
  box-shadow: none;
}
.hero-wrap .num { font-size: 72px; }
.hero-wrap .denom { font-size: 15px; margin-top: 4px; }
.hero-wrap .eyebrow { font-size: 11px; margin-top: 10px; }

.verdict {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 26px;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--ink);
  text-align: center;
  max-width: 18ch;
}

/* ——— AI Visibility Hero ——— */
.block-hero {
  padding: 24px 0 28px;
  border-bottom: var(--hair);
  margin-bottom: 28px;
}
.hero-title {
  font-family: var(--serif);
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -0.015em;
  color: var(--madder);
  margin-bottom: 14px;
}
.hero-explain {
  font-size: 15px;
  line-height: 1.55;
  color: var(--ink);
  margin-bottom: 20px;
}
.ai-recs {
  background: var(--sunk);
  padding: 16px 18px;
  border: var(--hair);
}
.ai-label {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 10px;
}
.ai-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ai-list li {
  font-size: 14px;
  line-height: 1.4;
  color: var(--ink);
  padding-left: 14px;
  position: relative;
}
.ai-list li::before {
  content: "→";
  position: absolute;
  left: 0;
  color: var(--madder);
}

/* ——— Competitors ——— */
.block-competitors {
  padding: 24px 0 28px;
  border-bottom: var(--hair);
  margin-bottom: 28px;
}
.comp-explain {
  font-size: 14px;
  line-height: 1.55;
  color: var(--ink);
  margin-bottom: 20px;
}
.comp-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}
.comp-card {
  border: 1.5px solid var(--madder);
  background: var(--raised);
  padding: 14px 16px;
  position: relative;
}
.comp-rank {
  position: absolute;
  top: 14px;
  right: 16px;
  font-family: var(--mono);
  font-size: 18px;
  font-weight: 600;
  color: var(--madder);
}
.comp-name {
  font-family: var(--ui);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ink);
  margin-bottom: 12px;
  padding-right: 36px;
}
.comp-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 14px;
}
.comp-stat {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.stat-label {
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}
.stat-value {
  font-size: 14px;
  font-weight: 500;
  color: var(--ink);
}
.comp-note {
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.4;
  color: var(--madder);
  font-weight: 500;
}
.comp-you {
  padding: 14px 16px;
  background: var(--sunk);
  border: var(--hair);
}
.you-label {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 8px;
}
.you-stats {
  font-size: 14px;
  line-height: 1.5;
  color: var(--ink);
}

/* ——— Categories ——— */
.block-categories {
  padding: 24px 0 32px;
}
.categories-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.categories-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.category {
  border: 1.5px solid var(--ink);
  background: var(--paper);
}
.category summary {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  list-style: none;
  cursor: pointer;
  position: relative;
}
.category summary::-webkit-details-marker { display: none; }
.cat-label {
  flex: 1;
  font-family: var(--ui);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: -0.01em;
}
.cat-score {
  font-family: var(--mono);
  font-size: 14px;
  letter-spacing: 0.04em;
  color: var(--muted);
  flex-shrink: 0;
}
.cat-chevron {
  font-size: 10px;
  color: var(--muted);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}
.category[open] .cat-chevron {
  transform: rotate(180deg);
}
.cat-content {
  padding: 0 16px 16px;
  border-top: var(--hair);
  padding-top: 14px;
  margin: 0 16px 0;
}
.cat-explain {
  font-size: 14px;
  line-height: 1.6;
  color: var(--ink);
  margin-bottom: 16px;
}
.checks {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.check {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: var(--raised);
  border: var(--hair);
}
.check-pass { border-color: var(--signal); }
.check-warn { border-color: var(--madder); opacity: 0.7; }
.check-fail { border-color: var(--madder); }
.check-n\/a { opacity: 0.4; }
.check-mark {
  font-size: 14px;
  font-weight: 600;
  width: 16px;
  flex-shrink: 0;
  text-align: center;
}
.check-pass .check-mark { color: var(--signal); filter: brightness(0.5); }
.check-warn .check-mark { color: var(--madder); }
.check-fail .check-mark { color: var(--madder); }
.check-n\/a .check-mark { color: var(--muted); }
.check-name {
  flex: 1;
  font-size: 13px;
  line-height: 1.4;
  color: var(--ink);
}
.check-score {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--muted);
  flex-shrink: 0;
}

/* ——— Directories ——— */
.block-directories {
  padding: 24px 0 32px;
  border-top: var(--hair);
}
.directory-details {
  border: 1.5px solid var(--ink);
  background: var(--paper);
}
.directory-details summary {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  list-style: none;
  cursor: pointer;
  position: relative;
}
.directory-details summary::-webkit-details-marker { display: none; }
.dir-label {
  flex: 1;
  font-family: var(--ui);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: -0.01em;
}
.dir-chevron {
  font-size: 10px;
  color: var(--muted);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}
.directory-details[open] .dir-chevron {
  transform: rotate(180deg);
}
.dir-content {
  padding: 0 16px 16px;
  border-top: var(--hair);
  padding-top: 14px;
  margin: 0 16px 0;
}
.dir-explain {
  font-size: 14px;
  line-height: 1.6;
  color: var(--ink);
  margin-bottom: 16px;
}
.dir-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.dir-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: var(--raised);
  border: var(--hair);
  font-size: 14px;
  line-height: 1.4;
  color: var(--ink);
}
.dir-found {
  border-color: var(--signal);
  filter: brightness(0.9);
}
.dir-missing {
  border-color: var(--madder);
  opacity: 0.6;
}
.dir-mark {
  font-weight: 600;
  width: 16px;
  flex-shrink: 0;
  text-align: center;
}
.dir-found .dir-mark {
  color: var(--signal);
  filter: brightness(0.5);
}
.dir-missing .dir-mark {
  color: var(--madder);
}

/* ——— Sticky Book CTA ——— */
.sticky-book {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  width: 390px;
  max-width: 100%;
  margin: 0 auto;
  z-index: 60;
  background: var(--paper);
  border-top: 1.5px solid var(--ink);
  padding: 12px 16px calc(14px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 -4px 0 0 var(--sunk);
}
.sticky-book .cta-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  background: var(--madder);
  color: var(--paper);
  font-family: var(--mono);
  font-weight: 500;
  font-size: 14px;
  letter-spacing: 0.02em;
  text-transform: none;
  text-decoration: none;
  padding: 14px 12px;
  border: 0;
  text-align: center;
  line-height: 1.25;
  cursor: pointer;
}
.sticky-book .cta-bar:hover { filter: brightness(0.92); }
.sticky-book .quiet {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--muted);
  text-align: center;
  line-height: 1.4;
}
.sticky-book .cta-now {
  font-family: var(--ui);
  font-size: 12px;
  line-height: 1.4;
  color: var(--muted);
  text-align: center;
  margin: 0;
}
.sticky-book .cta-now a {
  color: var(--ink);
  text-decoration: underline;
  text-underline-offset: 2px;
}

/* ——— Desktop adaptation ——— */
@media (min-width: 960px) {
  .scorecard-page {
    padding-bottom: 0;
  }
  .page {
    max-width: 1160px;
    padding: 48px 56px 0;
  }
  .mast {
    padding-bottom: 16px;
  }
  .mast .brand {
    font-size: 14px;
    letter-spacing: 0.16em;
  }
  .block-status {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0 56px;
    align-items: start;
    padding: 48px 0 52px;
  }
  .block-status .sec-label {
    grid-column: 1;
    margin-bottom: 22px;
  }
  .block-status .hero-wrap {
    grid-column: 2;
    grid-row: 1 / 3;
    width: 280px;
    height: 280px;
    justify-self: end;
    margin-bottom: 0;
  }
  .block-status .hero-wrap .num { font-size: 100px; }
  .block-status .hero-wrap .denom { font-size: 17px; margin-top: 4px; }
  .block-status .hero-wrap .eyebrow { font-size: 11px; margin-top: 14px; }
  .block-status .verdict {
    grid-column: 1;
    align-self: start;
    text-align: left;
    font-size: 44px;
    line-height: 1.18;
    letter-spacing: -0.018em;
    max-width: 34ch;
  }
  .block-hero {
    padding: 36px 0 40px;
  }
  .hero-title {
    font-size: 48px;
  }
  .hero-explain {
    font-size: 16px;
    max-width: 68ch;
  }
  .comp-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  .block-categories {
    padding: 36px 0 48px;
  }
  .categories-grid {
    display: flex;
    flex-direction: row;
    gap: 16px;
    align-items: flex-start;
  }
  .categories-col {
    flex: 1;
    gap: 12px;
  }
  .category summary {
    padding: 18px 20px;
  }
  .cat-content {
    padding: 0 20px 20px;
    padding-top: 18px;
    margin: 0 20px 0;
  }
  .cat-explain {
    font-size: 15px;
  }
  .check {
    padding: 12px 14px;
  }
  .check-name {
    font-size: 14px;
  }
  .sticky-book {
    position: relative;
    width: 100%;
    max-width: none;
    margin: 0 -56px 0;
    padding: 56px 56px 64px;
    background: var(--sunk);
    border-top: var(--hair);
    gap: 16px;
    box-shadow: none;
  }
  .sticky-book .cta-bar {
    max-width: 520px;
    margin: 0 auto;
    font-size: 15px;
    padding: 20px 32px;
  }
  .sticky-book .quiet {
    font-size: 12px;
    letter-spacing: 0.06em;
  }
  .sticky-book .cta-now {
    font-size: 13px;
  }
}

@media (max-width: 960px) and (min-width: 391px) {
  .page {
    padding: 32px 40px 0;
  }
}
`
