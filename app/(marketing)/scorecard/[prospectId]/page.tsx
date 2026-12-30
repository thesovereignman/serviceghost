import { notFound } from 'next/navigation'
import { db } from '@/db'
import { prospects, prospectScorecards } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { pageMetadata } from '@/lib/seo/metadata'
import { loadV2ScorecardData } from '@/lib/scorecard/v2-data-loader'
import { loadV3ScorecardData, wantsScorecardV3 } from '@/lib/scorecard/v3/v3-data-loader'
import { UltimateScorecardV2 } from '@/components/scorecard/UltimateScorecardV2'
import { UltimateScorecardV3 } from '@/components/scorecard/UltimateScorecardV3'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ prospectId: string }>
}) {
  const { prospectId } = await params

  // v2 records are bundled JSON and may exist before any DB row does
  const v2 = loadV2ScorecardData(prospectId)
  if (v2) {
    return pageMetadata({
      title: `Digital Presence Scorecard — ${v2.business.name}`,
      description: `Measured scorecard for ${v2.business.name}: AI search, Google Maps, reviews, website and directories.`,
      path: `/scorecard/${prospectId}`,
      noIndex: true,
    })
  }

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

// Compute ring arc parameters (12 o'clock start, clockwise)
function ringArc(score: number, max: number, radius: number) {
  const circumference = 2 * Math.PI * radius
  const progress = score / max
  const arcLength = circumference * progress
  const gapLength = circumference - arcLength
  return { dasharray: `${arcLength.toFixed(3)} ${gapLength.toFixed(3)}` }
}

export default async function ScorecardSharePage({
  params,
  searchParams,
}: {
  params: Promise<{ prospectId: string }>
  searchParams: Promise<{ v?: string }>
}) {
  const { prospectId } = await params
  const sp = await searchParams

  // v3 is opt-in until Jason approves. Live /scorecard/[id] stays on v2.
  if (wantsScorecardV3(sp)) {
    const v3 = loadV3ScorecardData(prospectId)
    if (v3) return <UltimateScorecardV3 record={v3} />
  }

  const v2 = loadV2ScorecardData(prospectId)
  if (v2) return <UltimateScorecardV2 record={v2} />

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
            <span className="brand">Service Ghost</span>
            <span className="tag">Private scorecard</span>
          </header>
          <section style={{ paddingTop: 120, paddingBottom: 120, textAlign: 'center' }}>
            <h1 style={{ fontSize: 'clamp(28px, 4vw, 38px)', marginBottom: 16, fontFamily: 'var(--font-instrument-serif)' }}>
              Scorecard not ready yet
            </h1>
            <p style={{ color: 'var(--muted)', marginBottom: 28, maxWidth: 480, marginLeft: 'auto', marginRight: 'auto' }}>
              Your Job Leak Scorecard is being prepared. We'll send you the link when it's ready — typically within 24 hours.
            </p>
          </section>
        </div>
      </div>
    )
  }

  // Calculate scores from database fields
  const overallScore = scorecard.overallScore || 0
  const overallMax = 100

  // Phone & website: sum of 7 Job Leak dimensions (max 70)
  const phoneWebScore = (
    (scorecard.jlSpeedFirstImpression || 0) +
    (scorecard.jlPhoneTapToCall || 0) +
    (scorecard.jlBookingFormCapture || 0) +
    (scorecard.jlAfterHoursMissed || 0) +
    (scorecard.jlOfferCta || 0) +
    (scorecard.jlOnSiteTrust || 0) +
    (scorecard.jlFollowUpTracking || 0)
  )
  const phoneWebMax = 70

  // Being found nearby: sum of 5 Local Dominance dimensions (max 30)
  const localScore = (
    (scorecard.ldMapsGbp || 0) +
    (scorecard.ldLocalPackKeywords || 0) +
    (scorecard.ldNapConsistency || 0) +
    (scorecard.ldServiceGeoPages || 0) +
    (scorecard.ldReviewVolumeVsMarket || 0)
  )
  const localMax = 30

  // Check if scorecard is closed (all rings at max)
  const isClosed = overallScore === overallMax

  // Compute ring arcs
  const heroArc = ringArc(overallScore, overallMax, 134)
  const phoneWebArc = ringArc(phoneWebScore, phoneWebMax, 60)
  const localArc = ringArc(localScore, localMax, 60)

  // Verdict - use primaryLeak or default
  const verdict = scorecard.primaryLeak || 'Jobs are getting away from this shop.'

  // Timer chips - read from DB, hide row if any field is missing
  const hasTimerData = !!(
    scorecard.timer1Name && scorecard.timer1Num && scorecard.timer1Hint &&
    scorecard.timer2Name && scorecard.timer2Num && scorecard.timer2Hint &&
    scorecard.timer3Name && scorecard.timer3Num && scorecard.timer3Hint
  )

  // Job Leak rooms (Phone & website)
  const jobLeakRooms = [
    { 
      label: 'Speed & first impression', 
      score: scorecard.jlSpeedFirstImpression || 0, 
      max: 10,
      explanation: 'How fast your website loads and how clear it is what you do when someone lands on your page. Slow sites or confusing pages make people hit the back button before they even call you.'
    },
    { 
      label: 'Phone / tap-to-call', 
      score: scorecard.jlPhoneTapToCall || 0, 
      max: 10,
      explanation: 'How easy it is for someone on a phone to call you with one tap. If your number is hard to find or not clickable on mobile, you lose jobs to shops where calling is instant.'
    },
    { 
      label: 'Booking / form capture', 
      score: scorecard.jlBookingFormCapture || 0, 
      max: 10,
      explanation: 'How well your site captures contact info from people who want service but aren\'t ready to call yet. No form or a broken form means those leads go to your competitor instead.'
    },
    { 
      label: 'After-hours / missed', 
      score: scorecard.jlAfterHoursMissed || 0, 
      max: 10,
      explanation: 'What happens when someone calls outside business hours or you miss a call. No voicemail, no text-back, no way to book online means that urgent job goes to the shop that answers 24/7.'
    },
    { 
      label: 'Offer & CTA', 
      score: scorecard.jlOfferCta || 0, 
      max: 10,
      explanation: 'Call to Action: the button or message that tells people what to do next. A weak or missing offer means visitors leave without booking, even when they need your service right now.'
    },
    { 
      label: 'On-site trust', 
      score: scorecard.jlOnSiteTrust || 0, 
      max: 10,
      explanation: 'Whether your website shows you\'re licensed, insured, reviewed, and real. People won\'t hand over their credit card or let you into their home if your site looks sketchy or empty.'
    },
    { 
      label: 'Follow-up / tracking', 
      score: scorecard.jlFollowUpTracking || 0, 
      max: 10,
      explanation: 'How well you track and follow up with leads that don\'t book on the first call. No system means you forget half your leads, and they book with whoever calls them back first.'
    },
  ]

  // Local Dominance rooms (Being found nearby)
  const localRooms = [
    { 
      label: 'Maps / Google Business Profile', 
      score: scorecard.ldMapsGbp || 0, 
      max: 6,
      explanation: 'Your Google Business Profile is the listing that shows up on Google Maps and in the map pack when people search for services near them. If it\'s missing, wrong, or not verified, you don\'t show up when neighbors are looking for help.'
    },
    { 
      label: 'Local pack / keywords', 
      score: scorecard.ldLocalPackKeywords || 0, 
      max: 6,
      explanation: 'The local pack is the top 3 businesses Google shows on a map for searches like "roofer near me." If you\'re not in it for the words people actually search, those jobs go to the shops that are.'
    },
    { 
      label: 'Name, Address, Phone consistency', 
      score: scorecard.ldNapConsistency || 0, 
      max: 6,
      explanation: 'Your Name, Address, and Phone need to match exactly everywhere online: your website, Google, Yelp, Facebook, every directory. Mismatches confuse Google, so it won\'t show your business when people nearby are searching for what you do.'
    },
    { 
      label: 'Service & geo pages', 
      score: scorecard.ldServiceGeoPages || 0, 
      max: 6,
      explanation: 'Pages on your site for each service and each area you cover, like "roof repair in [your town]." Without them, Google doesn\'t know you serve that area or do that work, so you don\'t show up in search.'
    },
    { 
      label: 'Review volume', 
      score: scorecard.ldReviewVolumeVsMarket || 0, 
      max: 6,
      explanation: 'How many Google reviews you have compared to competitors in your market. More recent reviews mean you rank higher in search and more people trust you enough to call.'
    },
  ]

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
        
        <p className="lede">{prospect.name || 'Your shop'}</p>

        {/* Status section with rings */}
        <section className="block-status" aria-label="Status">
          <span className="sec-label">Status</span>

          {/* Hero ring */}
          <div className="hero-wrap score-ring" role="img" aria-label={`Your score ${overallScore} out of ${overallMax}`}>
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

          {/* Satellite rings */}
          <div className="sats">
            <div className="sat-block">
              <div className="score-ring" role="img" aria-label={`Phone and website ${phoneWebScore} out of ${phoneWebMax}`}>
                <svg viewBox="0 0 128 128" width="128" height="128" aria-hidden="true">
                  <circle className="track" cx="64" cy="64" r="60" strokeWidth="8" />
                  <circle 
                    className={`arc ${isClosed ? 'is-closed' : ''}`}
                    cx="64" 
                    cy="64" 
                    r="60" 
                    strokeWidth="8"
                    strokeDasharray={phoneWebArc.dasharray}
                  />
                </svg>
                <div className="core">
                  <span className="num">{phoneWebScore}</span>
                  <span className="denom">/{phoneWebMax}</span>
                </div>
              </div>
              <span className="label">Phone &amp; website</span>
            </div>

            <div className="sat-block">
              <div className="score-ring" role="img" aria-label={`Being found nearby ${localScore} out of ${localMax}`}>
                <svg viewBox="0 0 128 128" width="128" height="128" aria-hidden="true">
                  <circle className="track" cx="64" cy="64" r="60" strokeWidth="8" />
                  <circle 
                    className={`arc ${isClosed ? 'is-closed' : ''}`}
                    cx="64" 
                    cy="64" 
                    r="60" 
                    strokeWidth="8"
                    strokeDasharray={localArc.dasharray}
                  />
                </svg>
                <div className="core">
                  <span className="num">{localScore}</span>
                  <span className="denom">/{localMax}</span>
                </div>
              </div>
              <span className="label">Being found nearby</span>
            </div>
          </div>

          <p className="verdict">{verdict}</p>
        </section>

        {/* Where jobs leave */}
        <section className="block-map" aria-label="Where jobs leave">
          <span className="sec-label">Where jobs leave</span>

          {hasTimerData && (
            <div className="timers" role="group" aria-label="Leak timers">
              <details className="timer">
                <summary>
                  <span className="t-name">{scorecard.timer1Name}</span>
                  <span className="t-num">{scorecard.timer1Num}</span>
                  <span className="t-hint">{scorecard.timer1Hint}</span>
                  <span className="t-chevron" aria-hidden="true">▼</span>
                </summary>
                <div className="t-explain">
                  {scorecard.timer1Name === 'Maps' && 'Your Google Business Profile listing. When it\'s not set up or verified, you don\'t show up when people nearby search for your services on Google or Maps.'}
                  {scorecard.timer1Name === 'Phone' && 'How easy it is to call you from your website or listing. If your number isn\'t clickable on mobile or hard to find, people call the next shop instead.'}
                  {scorecard.timer1Name === 'Hours' && 'What happens when someone needs service outside business hours. No after-hours option means emergency jobs go to competitors who answer 24/7.'}
                </div>
              </details>
              <details className="timer">
                <summary>
                  <span className="t-name">{scorecard.timer2Name}</span>
                  <span className="t-num">{scorecard.timer2Num}</span>
                  <span className="t-hint">{scorecard.timer2Hint}</span>
                  <span className="t-chevron" aria-hidden="true">▼</span>
                </summary>
                <div className="t-explain">
                  {scorecard.timer2Name === 'Maps' && 'Your Google Business Profile listing. When it\'s not set up or verified, you don\'t show up when people nearby search for your services on Google or Maps.'}
                  {scorecard.timer2Name === 'Phone' && 'How easy it is to call you from your website or listing. If your number isn\'t clickable on mobile or hard to find, people call the next shop instead.'}
                  {scorecard.timer2Name === 'Hours' && 'What happens when someone needs service outside business hours. No after-hours option means emergency jobs go to competitors who answer 24/7.'}
                </div>
              </details>
              <details className="timer">
                <summary>
                  <span className="t-name">{scorecard.timer3Name}</span>
                  <span className="t-num">{scorecard.timer3Num}</span>
                  <span className="t-hint">{scorecard.timer3Hint}</span>
                  <span className="t-chevron" aria-hidden="true">▼</span>
                </summary>
                <div className="t-explain">
                  {scorecard.timer3Name === 'Maps' && 'Your Google Business Profile listing. When it\'s not set up or verified, you don\'t show up when people nearby search for your services on Google or Maps.'}
                  {scorecard.timer3Name === 'Phone' && 'How easy it is to call you from your website or listing. If your number isn\'t clickable on mobile or hard to find, people call the next shop instead.'}
                  {scorecard.timer3Name === 'Hours' && 'What happens when someone needs service outside business hours. No after-hours option means emergency jobs go to competitors who answer 24/7.'}
                </div>
              </details>
            </div>
          )}

          {/* Phone & website cluster */}
          <div className="cluster">
            <div className="cluster-head">
              <span className="title">Phone &amp; website · {jobLeakRooms.length} rooms</span>
              <span className="sum">{phoneWebScore} / {phoneWebMax}</span>
            </div>
            <div className="nodes-grid">
              <div className="nodes-col">
                {jobLeakRooms.filter((_, idx) => idx % 2 === 0).map((room, idx) => (
                  <details key={idx * 2} className="node">
                    <summary aria-label={`${room.label} ${room.score} of ${room.max}`}>
                      <span className="mark" aria-hidden="true"></span>
                      <div className="meta">
                        <span className="n-label">{room.label}</span>
                        <span className="n-score">{room.score} / {room.max}</span>
                      </div>
                      <span className="n-chevron" aria-hidden="true">▼</span>
                    </summary>
                    <div className="n-explain">{room.explanation}</div>
                  </details>
                ))}
              </div>
              <div className="nodes-col">
                {jobLeakRooms.filter((_, idx) => idx % 2 === 1).map((room, idx) => (
                  <details key={idx * 2 + 1} className="node">
                    <summary aria-label={`${room.label} ${room.score} of ${room.max}`}>
                      <span className="mark" aria-hidden="true"></span>
                      <div className="meta">
                        <span className="n-label">{room.label}</span>
                        <span className="n-score">{room.score} / {room.max}</span>
                      </div>
                      <span className="n-chevron" aria-hidden="true">▼</span>
                    </summary>
                    <div className="n-explain">{room.explanation}</div>
                  </details>
                ))}
              </div>
            </div>
          </div>

          {/* Being found nearby cluster */}
          <div className="cluster">
            <div className="cluster-head">
              <span className="title">Being found nearby · {localRooms.length}</span>
              <span className="sum">{localScore} / {localMax}</span>
            </div>
            <div className="nodes-grid">
              <div className="nodes-col">
                {localRooms.filter((_, idx) => idx % 2 === 0).map((room, idx) => (
                  <details key={idx * 2} className="node">
                    <summary aria-label={`${room.label} ${room.score} of ${room.max}`}>
                      <span className="mark" aria-hidden="true"></span>
                      <div className="meta">
                        <span className="n-label">{room.label}</span>
                        <span className="n-score">{room.score} / {room.max}</span>
                      </div>
                      <span className="n-chevron" aria-hidden="true">▼</span>
                    </summary>
                    <div className="n-explain">{room.explanation}</div>
                  </details>
                ))}
              </div>
              <div className="nodes-col">
                {localRooms.filter((_, idx) => idx % 2 === 1).map((room, idx) => (
                  <details key={idx * 2 + 1} className="node">
                    <summary aria-label={`${room.label} ${room.score} of ${room.max}`}>
                      <span className="mark" aria-hidden="true"></span>
                      <div className="meta">
                        <span className="n-label">{room.label}</span>
                        <span className="n-score">{room.score} / {room.max}</span>
                      </div>
                      <span className="n-chevron" aria-hidden="true">▼</span>
                    </summary>
                    <div className="n-explain">{room.explanation}</div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky CTA - only show if not closed */}
      {!isClosed && (
        <div className="sticky-book" role="complementary" aria-label="Book a call">
          <a className="cta-bar" href="/book">Fix my leaks — book a call</a>
          <p className="quiet">We walk through your leaks · 15–20 min</p>
          <p className="cta-now">
            Rather talk now? Call <a href="tel:+17275945690">(727) 594-5690</a> or{' '}
            <a href="sms:+17275945690">text Jason</a>
          </p>
        </div>
      )}
    </div>
  )
}

// Ring scorecard CSS — cream paper with circular progress rings
const CSS = `
/* Service Ghost — Ring scorecard (Path A)
   Cream paper tokens. Radius 0. Ring geometry. Madder = leak accent. */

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
.score-ring {
  position: relative;
  display: grid;
  place-items: center;
  background: none;
  border: none;
  outline: none;
  box-shadow: none;
  overflow: visible;
}
.score-ring svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  background: none;
  border: none;
  outline: none;
  box-shadow: none;
}
.score-ring .track {
  fill: none;
  stroke: var(--rule);
  stroke-linecap: butt;
}
.score-ring .arc {
  fill: none;
  stroke: var(--madder);
  stroke-linecap: butt;
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
}
.score-ring .arc.is-closed {
  stroke: var(--signal);
}
.score-ring .core {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  pointer-events: none;
}
.score-ring .num {
  font-family: var(--ui);
  font-weight: 600;
  color: var(--ink);
  line-height: 0.9;
  letter-spacing: -0.04em;
}
.score-ring .denom {
  font-family: var(--mono);
  font-weight: 400;
  color: var(--muted);
  letter-spacing: 0.02em;
}
.score-ring .eyebrow {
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
  outline: none;
  box-shadow: none;
  overflow: visible;
}
.hero-wrap .num { font-size: 72px; }
.hero-wrap .denom { font-size: 15px; margin-top: 4px; }
.hero-wrap .eyebrow { font-size: 11px; margin-top: 10px; }

.sats {
  display: flex;
  gap: 36px;
  align-items: flex-start;
  justify-content: center;
  margin-bottom: 28px;
  background: none;
  border: none;
  box-shadow: none;
}
.sat-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 110px;
  background: none;
  border: none;
  box-shadow: none;
}
.sat-block .score-ring {
  width: 88px;
  height: 88px;
}
.sat-block .num { font-size: 30px; }
.sat-block .denom { font-size: 12px; margin-top: 2px; }
.sat-block .label {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  text-align: center;
  line-height: 1.35;
}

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

/* ——— Where jobs leave section ——— */
.block-map {
  display: flex;
  flex-direction: column;
  padding-bottom: 32px;
}
.block-map > .sec-label { margin-bottom: 14px; }

.timers {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0;
  border: var(--hair);
  margin-bottom: 22px;
}
.timer {
  border-right: var(--hair);
  display: flex;
  flex-direction: column;
  text-align: center;
}
.timer:last-child { border-right: 0; }
.timer summary {
  padding: 12px 6px 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  list-style: none;
  cursor: pointer;
  position: relative;
}
.timer summary::-webkit-details-marker { display: none; }
.timer .t-name {
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--madder);
  line-height: 1.3;
  min-height: 2.6em;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.timer .t-num {
  font-family: var(--ui);
  font-weight: 600;
  font-size: 32px;
  line-height: 0.95;
  letter-spacing: -0.04em;
  color: var(--madder);
}
.timer .t-hint {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  margin-top: 2px;
}
.timer .t-chevron {
  font-size: 8px;
  color: var(--muted);
  margin-top: 4px;
  transition: transform 0.2s ease;
}
.timer[open] .t-chevron {
  transform: rotate(180deg);
}
.timer .t-explain {
  padding: 0 12px 14px;
  font-family: var(--ui);
  font-size: 12px;
  line-height: 1.5;
  color: var(--ink);
  text-align: left;
  border-top: var(--hair);
  padding-top: 12px;
  margin-top: 4px;
}

.cluster {
  display: flex;
  flex-direction: column;
  margin-bottom: 18px;
}
.cluster:last-child { margin-bottom: 0; }
.cluster-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 8px;
  border-bottom: var(--hair);
  margin-bottom: 8px;
  gap: 8px;
}
.cluster-head .title {
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink);
}
.cluster-head .sum {
  font-family: var(--mono);
  font-size: 13px;
  letter-spacing: 0.06em;
  color: var(--muted);
  flex-shrink: 0;
}
.nodes-grid {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.nodes-col {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.node {
  border: 1.5px solid var(--madder);
  background: var(--paper);
}
.node summary {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 12px;
  list-style: none;
  cursor: pointer;
  position: relative;
}
.node summary::-webkit-details-marker { display: none; }
.node .mark {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  background: var(--madder);
}
.node .meta {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.node .n-label {
  font-family: var(--ui);
  font-size: 15px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--ink);
  line-height: 1.2;
}
.node .n-score {
  font-family: var(--mono);
  font-size: 13px;
  letter-spacing: 0.04em;
  color: var(--muted);
  flex-shrink: 0;
}
.node .n-chevron {
  font-size: 10px;
  color: var(--muted);
  flex-shrink: 0;
  transition: transform 0.2s ease;
  margin-left: auto;
}
.node[open] .n-chevron {
  transform: rotate(180deg);
}
.node .n-explain {
  padding: 0 12px 14px 30px;
  font-family: var(--ui);
  font-size: 13px;
  line-height: 1.55;
  color: var(--ink);
  border-top: var(--hair);
  padding-top: 12px;
  margin: 0 12px;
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
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto 1fr;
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
  .block-status .sats {
    grid-column: 2;
    grid-row: 1 / 3;
    flex-direction: column;
    gap: 36px;
    justify-self: start;
    align-self: center;
    margin-bottom: 0;
    padding-top: 4px;
  }
  .sat-block {
    width: 140px;
    gap: 12px;
  }
  .sat-block .score-ring {
    width: 128px;
    height: 128px;
  }
  .sat-block .num { font-size: 36px; }
  .block-status .verdict {
    grid-column: 1;
    align-self: start;
    text-align: left;
    font-size: 44px;
    line-height: 1.18;
    letter-spacing: -0.018em;
    max-width: 34ch;
  }
  .block-map {
    padding-bottom: 48px;
  }
  .block-map > .sec-label {
    margin-bottom: 20px;
  }
  .timers {
    grid-template-columns: repeat(3, 1fr);
  }
  .timer summary {
    padding: 28px 24px 30px;
    background: var(--raised);
    gap: 6px;
  }
  .timer .t-name {
    font-size: 12px;
  }
  .timer .t-num {
    font-size: 52px;
  }
  .timer .t-hint {
    margin-top: 4px;
  }
  .timer .t-chevron {
    font-size: 10px;
    margin-top: 6px;
  }
  .timer .t-explain {
    padding: 0 24px 24px;
    font-size: 13px;
    padding-top: 16px;
    margin-top: 8px;
  }
  .cluster {
    margin-bottom: 40px;
  }
  .cluster-head {
    padding-bottom: 12px;
    margin-bottom: 14px;
    gap: 12px;
  }
  .cluster-head .title {
    font-size: 13px;
  }
  .nodes-grid {
    display: flex;
    flex-direction: row;
    gap: 10px;
    align-items: flex-start;
  }
  .nodes-col {
    flex: 1;
    gap: 10px;
  }
  .node summary {
    gap: 14px;
    padding: 16px 18px;
    min-height: 52px;
  }
  .node .meta {
    gap: 16px;
  }
  .node .n-chevron {
    font-size: 11px;
  }
  .node .n-explain {
    padding: 0 18px 18px 46px;
    font-size: 14px;
    padding-top: 14px;
    margin: 0 18px;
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
