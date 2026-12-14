/**
 * Digital Presence Scorecard (v2) for /scorecard/[prospectId].
 * Every number on the page comes from the bundled V2ScorecardRecord.
 */

import type { CompetitorData } from '@/lib/scorecard/types'
import {
  checkNoteKey,
  type V2AiAnswer,
  type V2ScorecardRecord,
} from '@/lib/scorecard/v2-data-loader'

type Status = 'pass' | 'warn' | 'fail' | 'n/a'

interface Props {
  record: V2ScorecardRecord
}

const CATEGORIES: Array<{ key: string; label: string; explain: string }> = [
  {
    key: 'aiVisibility',
    label: 'AI search visibility',
    explain:
      "Whether AI assistants such as ChatGPT and Google's AI answers (AI Overviews) name your business when buyers ask who to hire. More buyers now ask an AI first and only call the names it gives them.",
  },
  {
    key: 'jobCapture',
    label: 'Turning visitors into enquiries',
    explain:
      'How easy your website makes it to reach you: a phone number people can tap to call, a quote or booking form, a chat or text option, and a clear offer with a button near the top of the page.',
  },
  {
    key: 'googleBusinessProfile',
    label: 'Google Business Profile',
    explain:
      'Your Google Business Profile is the free listing that appears on Google Maps and beside Google search results, with your hours, photos and reviews. The owner has to claim it before they can edit it, post updates or reply to reviews.',
  },
  {
    key: 'websiteQuality',
    label: 'Website quality and speed',
    explain:
      "How quickly your site loads on a phone, whether it passes Google's page-experience measures (Core Web Vitals), whether its security certificate (SSL, the padlock in the address bar) is valid, and whether it fits a phone screen.",
  },
  {
    key: 'reviews',
    label: 'Google reviews',
    explain:
      'How many Google reviews you have compared with the top 3 businesses nearby, your star rating, how many new reviews come in, and whether you reply to them.',
  },
  {
    key: 'localVisibility',
    label: 'Showing up in local search',
    explain:
      'Where you appear on Google Maps and in regular Google results for the searches your buyers use, and whether your name, address and phone number (NAP) match everywhere they appear online.',
  },
  {
    key: 'onlineFootprint',
    label: 'Online footprint',
    explain:
      'Listings on directories such as Yelp, BBB (Better Business Bureau), Angi, Nextdoor and Bing Maps, active social media accounts, structured data (schema markup) that describes your business to Google, and other websites linking to yours.',
  },
  {
    key: 'marketingSignals',
    label: 'Marketing basics',
    explain:
      "Whether your domain's email is set up so it doesn't land in spam (SPF and DMARC), whether visitor tracking such as Google Analytics is installed, and whether you run paid ads.",
  },
]

const CHECK_LABELS: Record<string, string> = {
  'Google AI Overview mentions': "Named in Google's AI answers (AI Overviews)",
  'ChatGPT/Perplexity mentions': 'Named by ChatGPT or Perplexity',
  'Tap-to-call above the fold': 'Tap-to-call phone number near the top of the page',
  'Quote/booking form': 'Quote form or online booking',
  'Chat/text widget': 'Chat or text option',
  'Clear offer + CTA': 'Clear offer, with a button near the top of the page',
  'After-hours call test': 'Someone answers after hours',
  'Speed-to-lead form test': 'How fast you reply to a website enquiry',
  'GBP exists + claimed': 'Profile exists and is claimed by the owner',
  'Categories match trade': 'Business categories match your trade',
  'Hours set': 'Opening hours set',
  Photos: 'Photos',
  'Posts (last 30 days)': 'Posts in the last 30 days',
  'Description, website, services': 'Description, website link and services filled in',
  'Mobile performance score': 'Mobile speed score (Google Lighthouse)',
  'Core Web Vitals': "Core Web Vitals (Google's loading and stability measures)",
  'SSL valid + HTTPS redirect': 'Valid security certificate (SSL)',
  'Mobile-friendly': 'Fits a phone screen',
  'Tech basics (no broken links)': 'No broken links',
  'Review count vs market': 'Number of reviews vs the top 3 nearby',
  'Star rating': 'Star rating',
  'New reviews (90 days)': 'New reviews in the last 90 days',
  'Owner response rate': 'Replies to reviews',
  'Map pack rank (avg)': 'Position on Google Maps',
  'Organic rank': 'Position in regular Google results',
  'NAP consistency': 'Name, address and phone number (NAP) match',
  'Service + city pages': 'A page for each service and city you cover',
  'Directory citations': 'Listed on online directories',
  'Social accounts': 'Active social media accounts',
  'Schema markup': 'Structured data (schema markup) for Google',
  'Domain authority': 'Other websites linking to yours',
  'Email auth (SPF + DMARC)': 'Email set up to stay out of spam (SPF and DMARC)',
  'Tracking (GA4/GTM/pixel)': 'Visitor tracking (Google Analytics, Tag Manager, Meta pixel)',
  'Paid ads presence': 'Running paid ads',
}

const MARK: Record<Status, string> = { pass: '✓', warn: '!', fail: '✗', 'n/a': '–' }
const STATUS_CLASS: Record<Status, string> = { pass: 'pass', warn: 'warn', fail: 'fail', 'n/a': 'na' }
const STATUS_TEXT: Record<Status, string> = {
  pass: 'Pass',
  warn: 'Needs work',
  fail: 'Fail',
  'n/a': 'Not checked yet',
}

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`
}

function longDate(isoDay: string): string {
  return new Date(`${isoDay}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function ringDash(score: number, max: number, radius: number): string {
  const circumference = 2 * Math.PI * radius
  const arc = circumference * Math.max(0, Math.min(1, max > 0 ? score / max : 0))
  return `${arc.toFixed(3)} ${(circumference - arc).toFixed(3)}`
}

function listPhrase(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/** ["Google AI Overview", "ChatGPT", "Gemini"] → "ask ChatGPT or Gemini, or search Google" */
function askPhrase(engines: string[]): string {
  const assistants = engines.filter(e => e !== 'Google AI Overview')
  const ask = assistants.length
    ? `ask ${assistants.length === 1 ? assistants[0] : `${assistants.slice(0, -1).join(', ')} or ${assistants[assistants.length - 1]}`}`
    : ''
  const google = engines.includes('Google AI Overview') ? 'search Google' : ''
  return [ask, google].filter(Boolean).join(assistants.length > 1 ? ', or ' : ' or ')
}

function isPlainNotChecked(text: string | undefined): boolean {
  return !text || /^not checked yet\.?$/i.test(text.trim())
}

function stars(rating: number | null): string {
  return rating ? `★ ${rating.toFixed(1)}` : 'No rating yet'
}

function competitorReplyRate(c: CompetitorData): string {
  return c.reviewCount === 0 ? 'No reviews' : `${Math.round(c.ownerResponseRate * 100)}%`
}

function engineSummaries(answers: V2AiAnswer[]) {
  const engines: string[] = []
  for (const a of answers) if (!engines.includes(a.engine)) engines.push(a.engine)
  return engines.map(engine => {
    const buyer = answers.filter(a => a.engine === engine && a.kind === 'buyer')
    const brand = answers.find(a => a.engine === engine && a.kind === 'brand')
    return {
      engine,
      asked: buyer.length,
      answered: buyer.filter(a => a.answered).length,
      named: buyer.filter(a => a.mentioned).length,
      brandFound: brand ? brand.mentioned : null,
    }
  })
}

function promptRows(answers: V2AiAnswer[]) {
  const rows: Array<{ prompt: string; kind: V2AiAnswer['kind']; results: V2AiAnswer[] }> = []
  for (const a of answers) {
    const row = rows.find(r => r.prompt === a.prompt)
    if (row) row.results.push(a)
    else rows.push({ prompt: a.prompt, kind: a.kind, results: [a] })
  }
  return rows
}

function answerResult(a: V2AiAnswer): { text: string; tone: 'yes' | 'no' | 'none' } {
  if (!a.answered) return { text: 'No AI answer shown', tone: 'none' }
  return a.mentioned ? { text: 'Named you', tone: 'yes' } : { text: 'Not named', tone: 'no' }
}

export function UltimateScorecardV2({ record }: Props) {
  const { business, result, checkNotes, ai } = record
  const { scores, findings, competitors } = result
  const details = scores.details
  const captured = longDate(record.capturedAt)

  const earned = CATEGORIES.reduce((sum, c) => sum + (details[c.key]?.score ?? 0), 0)
  const measuredMax = CATEGORIES.reduce((sum, c) => sum + (details[c.key]?.measuredMax ?? 0), 0)
  const fullMax = CATEGORIES.reduce((sum, c) => sum + (details[c.key]?.max ?? 0), 0)
  const unmeasuredPoints = fullMax - measuredMax

  const buyerAnswers = ai.answers.filter(a => a.kind === 'buyer')
  const buyerNamed = buyerAnswers.filter(a => a.mentioned).length
  const engines = engineSummaries(ai.answers)
  const rows = promptRows(ai.answers)

  const myMapsRank =
    findings.mapPackRank.value.keywords.find(k => k.keyword === record.competitorSearch.keyword)?.rank ?? null
  const gbpState = findings.gbpExists.value
  const ownReviewCount = findings.reviewCount.value.count
  const ownRating = ownReviewCount > 0 ? findings.starRating.value : null
  const ownReplyRate =
    ownReviewCount === 0 ? 'No reviews yet' : `${Math.round(findings.ownerResponseRate.value * 100)}%`

  const checkedDirectories = record.directories.filter(d => d.status !== 'not_checked')
  const foundDirectories = record.directories.filter(d => d.status === 'found')

  return (
    <div className="sc2">
      <style>{CSS}</style>

      <div className="page">
        <header className="mast">
          <span className="brand">Service Ghost</span>
          <span className="tag">Private scorecard</span>
        </header>
        <p className="lede">
          {business.name} · {business.market} · Measured {captured}
        </p>

        <section className="block-status" aria-label="Your score">
          <span className="sec-label">Digital presence score</span>
          <div className="hero-ring" role="img" aria-label={`Your score: ${scores.total} out of 100, ${scores.grade}`}>
            <svg viewBox="0 0 280 280" aria-hidden="true">
              <circle className="track" cx="140" cy="140" r="134" strokeWidth="12" />
              <circle
                className="arc"
                cx="140"
                cy="140"
                r="134"
                strokeWidth="12"
                strokeDasharray={ringDash(scores.total, 100, 134)}
              />
            </svg>
            <div className="core">
              <span className="num">{scores.total}</span>
              <span className="denom">/100</span>
              <span className="grade">{scores.grade}</span>
            </div>
          </div>
          <p className="verdict">{record.verdict}</p>
          <p className="status-note">
            You earned {earned} of the {plural(measuredMax, 'point')} we could measure ({scores.total}%).
            {unmeasuredPoints === 1 && ' The other point is marked “Not checked yet” and doesn’t count for or against you.'}
            {unmeasuredPoints > 1 &&
              ` The other ${unmeasuredPoints} points are marked “Not checked yet” and don’t count for or against you.`}
          </p>
        </section>

        {record.topFindings.length > 0 && (
          <section className="block block-findings" aria-label="Top findings">
            <span className="sec-label">Top findings</span>
            <ol className="findings">
              {record.topFindings.map((text, i) => (
                <li key={text} className="finding">
                  <span className="finding-num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="block block-ai" aria-label="AI search">
          <span className="sec-label">Biggest leak · AI search</span>
          <h2 className="block-title is-alert">
            {buyerNamed === 0
              ? 'AI assistants aren’t recommending you'
              : `AI assistants named you in ${buyerNamed} of ${buyerAnswers.length} answers`}
          </h2>
          <p className="block-explain">
            When buyers {askPhrase(engines.map(e => e.engine))} for {business.buyerQuestion}, the AI answer hands them a
            short list of companies to call. We checked {buyerAnswers.length} buyer questions and searches, and{' '}
            {business.name} was named in {buyerNamed}.
          </p>

          <div className="engines">
            {engines.map(e => (
              <div key={e.engine} className="engine">
                <span className="engine-num">
                  {e.named}
                  <span className="of"> of {e.asked}</span>
                </span>
                <span className="engine-name">{e.engine}</span>
                <span className="engine-hint">
                  {e.engine === 'Google AI Overview'
                    ? `Searches that named you. Google showed an AI answer on ${e.answered} of ${e.asked}.`
                    : 'Buyer questions that named you'}
                </span>
                {e.brandFound !== null && (
                  <span className="engine-brand">
                    Asked about you by name: {e.brandFound ? 'found you' : 'did not find you'}
                  </span>
                )}
              </div>
            ))}
          </div>

          {ai.namedInstead.length > 0 && (
            <div className="named-instead">
              <p className="mini-label">Named instead of you</p>
              <ul className="chips">
                {ai.namedInstead.map(n => (
                  <li key={n.name}>
                    {n.name} <span className="of">· {plural(n.answers, 'answer')}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {ai.quote && (
            <figure className="ai-quote">
              <blockquote>“{ai.quote.text}”</blockquote>
              <figcaption>
                {ai.quote.engine}, asked “{ai.quote.prompt}”
              </figcaption>
            </figure>
          )}

          <div className="prompts">
            <p className="mini-label">What we asked</p>
            <ul>
              {rows.map(row => (
                <li key={row.prompt} className="prompt">
                  <span className="prompt-text">
                    “{row.prompt}”{row.kind === 'brand' && <span className="prompt-kind"> · your name</span>}
                  </span>
                  <span className="prompt-results">
                    {row.results.map(a => {
                      const r = answerResult(a)
                      return (
                        <span key={a.engine} className={`result is-${r.tone}`}>
                          {a.engine}: {r.text}
                        </span>
                      )
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {competitors.length > 0 && (
          <section className="block block-competitors" aria-label="Who Google Maps shows first">
            <span className="sec-label">Who Google Maps shows first</span>
            <h2 className="block-title">The top 3 for “{record.competitorSearch.keyword}”</h2>
            <p className="block-explain">
              These businesses come up first when buyers in {record.competitorSearch.location} search Google Maps for “
              {record.competitorSearch.keyword}”. {business.name}{' '}
              {myMapsRank ? `came up at #${myMapsRank}.` : 'was not in the top 20.'}
            </p>

            <div className="comp-grid">
              {competitors.slice(0, 3).map((comp, idx) => (
                <article key={comp.placeId || comp.name} className="comp-card">
                  <span className="comp-rank">#{idx + 1}</span>
                  <h3 className="comp-name">{comp.name}</h3>
                  <dl className="comp-stats">
                    <div>
                      <dt>Rating</dt>
                      <dd>{stars(comp.reviewCount > 0 ? comp.rating : null)}</dd>
                    </div>
                    <div>
                      <dt>Google reviews</dt>
                      <dd>{comp.reviewCount}</dd>
                    </div>
                    <div>
                      <dt>New in 90 days</dt>
                      <dd>{comp.reviewVelocity90d}</dd>
                    </div>
                    <div>
                      <dt>Replies to reviews</dt>
                      <dd>{competitorReplyRate(comp)}</dd>
                    </div>
                  </dl>
                </article>
              ))}
              <article className="comp-card is-you">
                <span className="comp-rank">{myMapsRank ? `#${myMapsRank}` : 'Not in top 20'}</span>
                <h3 className="comp-name">{business.name} (you)</h3>
                <dl className="comp-stats">
                  <div>
                    <dt>Rating</dt>
                    <dd>{stars(ownRating)}</dd>
                  </div>
                  <div>
                    <dt>Google reviews</dt>
                    <dd>{ownReviewCount}</dd>
                  </div>
                  <div>
                    <dt>New in 90 days</dt>
                    <dd>{findings.reviewVelocity.value.last90Days}</dd>
                  </div>
                  <div>
                    <dt>Replies to reviews</dt>
                    <dd>{ownReplyRate}</dd>
                  </div>
                </dl>
                <p className="comp-note">
                  {gbpState === 'claimed'
                    ? 'Google Business Profile: claimed.'
                    : gbpState === 'unclaimed'
                      ? 'Google Business Profile: exists, but nobody has claimed it.'
                      : 'Google Business Profile: none found.'}
                </p>
              </article>
            </div>
          </section>
        )}

        {record.mapsGrid.keywords.length > 0 && (
          <section className="block block-grid" aria-label="Google Maps coverage">
            <span className="sec-label">Your Google Maps coverage</span>
            <h2 className="block-title">
              {record.mapsGrid.keywords.every(k => k.foundPoints === 0)
                ? 'You don’t show up on the map, anywhere we looked'
                : 'Where you show up on the map'}
            </h2>
            <p className="block-explain">
              We searched Google Maps from 25 spots on a 5 × 5 grid
              {record.mapsGrid.spacingMiles ? `, about ${record.mapsGrid.spacingMiles} miles apart` : ''}, centred on{' '}
              {record.mapsGrid.center}. Each square shows where you ranked from that spot; a dash means you weren’t in the
              top 20.
            </p>
            <div className="grids">
              {record.mapsGrid.keywords.map(k => (
                <figure key={k.keyword} className="grid-card">
                  <figcaption className="grid-keyword">“{k.keyword}”</figcaption>
                  <div className="grid" role="img" aria-label={`Found at ${k.foundPoints} of ${k.points} spots for ${k.keyword}`}>
                    {k.grid.flatMap((row, r) =>
                      row.map((rank, c) => (
                        <span
                          key={`${r}-${c}`}
                          className={`cell ${rank === null ? 'is-miss' : rank <= 3 ? 'is-top' : 'is-found'}`}
                          aria-hidden="true"
                        >
                          {rank ?? '–'}
                        </span>
                      )),
                    )}
                  </div>
                  <p className="grid-stat">
                    You: <strong>{k.foundPoints} of {k.points}</strong> spots
                  </p>
                  {k.leader && (
                    <p className="grid-leader">
                      #1 most often: {k.leader} ({k.leaderPoints} of {k.points})
                    </p>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="block block-categories" aria-label="Score breakdown">
          <span className="sec-label">Where you stand</span>
          <h2 className="block-title">Eight areas, one check at a time</h2>
          <p className="block-explain">Open any area to see each check, what we found and how many points it earned.</p>
          <div className="cats">
            {CATEGORIES.map(cat => {
              const d = details[cat.key]
              if (!d) return null
              const unmeasured = d.score === null
              const unchecked = d.max - d.measuredMax
              return (
                <details key={cat.key} className="cat">
                  <summary>
                    <span className="cat-label">{cat.label}</span>
                    <span className="cat-score">
                      {unmeasured ? (
                        'Not checked yet'
                      ) : (
                        <>
                          {d.score}
                          <span className="of">/{d.measuredMax}</span>
                        </>
                      )}
                    </span>
                    <span className="chev" aria-hidden="true">
                      ▾
                    </span>
                    {!unmeasured && (
                      <span className="cat-bar" aria-hidden="true">
                        <span style={{ width: `${d.measuredMax > 0 ? ((d.score ?? 0) / d.measuredMax) * 100 : 0}%` }} />
                      </span>
                    )}
                  </summary>
                  <div className="cat-body">
                    <p className="cat-explain">{cat.explain}</p>
                    {unchecked > 0 && (
                      <p className="cat-meta">
                        Scored out of the {plural(d.measuredMax, 'point')} we could measure. {unchecked} of this area’s{' '}
                        {d.max} points {unchecked === 1 ? 'is' : 'are'} not checked yet.
                      </p>
                    )}
                    <ul className="checks">
                      {d.checks.map(check => {
                        const status = check.status as Status
                        const note = checkNotes[checkNoteKey(cat.key, check.name)]
                        return (
                          <li key={check.name} className={`check is-${STATUS_CLASS[status]}`}>
                            <span className="check-mark" aria-hidden="true">
                              {MARK[status]}
                            </span>
                            <div className="check-body">
                              <span className="check-name">
                                <span className="sr">{STATUS_TEXT[status]}: </span>
                                {CHECK_LABELS[check.name] ?? check.name}
                              </span>
                              {!(status === 'n/a' && isPlainNotChecked(note)) && note && (
                                <p className="check-note">{note}</p>
                              )}
                            </div>
                            <span className="check-score">
                              {status === 'n/a' ? 'Not checked yet' : `${check.points}/${check.max}`}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </details>
              )
            })}
          </div>
        </section>

        <section className="block block-dirs" aria-label="Online directories">
          <span className="sec-label">Online directories</span>
          <h2 className="block-title">
            Listed on {foundDirectories.length} of the {plural(checkedDirectories.length, 'directory', 'directories')} we
            checked
          </h2>
          <p className="block-explain">
            Directories such as Yelp, BBB (Better Business Bureau), Angi, Nextdoor and Bing Maps are where many buyers
            look for a local company, and every consistent listing helps Google trust that you’re a real, established
            business.
          </p>
          <ul className="dirs">
            {record.directories.map(d => (
              <li key={d.name} className={`dir is-${d.status.replace('_', '-')}`}>
                <span className="dir-mark" aria-hidden="true">
                  {d.status === 'found' ? '✓' : d.status === 'not_found' ? '✗' : '–'}
                </span>
                <span className="dir-name">{d.name}</span>
                <span className="dir-status">
                  {d.status === 'found' ? 'Listed' : d.status === 'not_found' ? 'Not listed' : 'Not checked yet'}
                </span>
                {!isPlainNotChecked(d.note) && <p className="dir-note">{d.note}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section className="block block-method" aria-label="How we measured">
          <span className="sec-label">How we measured</span>
          <p>
            Measured on {captured} from public sources: Google Maps and Google Search results, your Google Business
            Profile and reviews, answers from {listPhrase(engines.filter(e => e.engine !== 'Google AI Overview').map(e => e.engine))},
            your website{business.websiteLabel ? ` (${business.websiteLabel})` : ''} and your domain’s public DNS
            records. We didn’t submit any forms, start a chat or call you.
          </p>
          <p>
            Anything marked “Not checked yet” wasn’t measured, so it’s left out of your score instead of being counted
            against you.
          </p>
        </section>
      </div>

      <div className="sticky-book" role="complementary" aria-label="Book a call">
        <a className="cta-bar" href="/book">
          Fix these leaks — book a call
        </a>
        <p className="quiet">We walk through your scorecard · 15–20 min</p>
        <p className="cta-now">
          Rather talk now? Call <a href="tel:+17275945690">(727) 594-5690</a> or{' '}
          <a href="sms:+17275945690">text Jason</a>
        </p>
      </div>
    </div>
  )
}

const CSS = `
/* Service Ghost — Digital Presence Scorecard v2
   Cream paper tokens. Radius 0. Expandable sections. Plain English. */

.sc2 {
  --paper: #F5F0E3;
  --raised: #FAF7EE;
  --sunk: #E8E2D4;
  --ink: #1A162E;
  --muted: #5C5668;
  --rule: #C9C1B0;
  --madder: #9A2929;
  --madder-soft: #F1E1DA;
  --signal: #C6F230;
  --pass: #3F6B1F;
  --hair: 1px solid var(--rule);
  --serif: var(--font-instrument-serif), "Instrument Serif", Georgia, serif;
  --ui: var(--font-geist-sans), "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: var(--font-ibm-plex-mono), "IBM Plex Mono", "SF Mono", Consolas, monospace;

  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--ui);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  padding-bottom: 168px;
}
.sc2 *, .sc2 *::before, .sc2 *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border-radius: 0 !important;
}
.sc2 .sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.sc2 .page {
  max-width: 560px;
  margin: 0 auto;
  padding: 24px 22px 0;
}

/* ——— Mast ——— */
.sc2 .mast {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 12px;
  border-bottom: 1.5px solid var(--ink);
  margin-bottom: 10px;
}
.sc2 .mast .brand {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.sc2 .mast .tag,
.sc2 .lede {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}
.sc2 .lede { margin-bottom: 28px; line-height: 1.6; }

.sc2 .sec-label {
  display: block;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 14px;
}
.sc2 .mini-label {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 10px;
}
.sc2 .of { color: var(--muted); font-weight: 400; }

/* ——— Score ——— */
.sc2 .block-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 32px;
  border-bottom: var(--hair);
}
.sc2 .block-status .sec-label { align-self: flex-start; }
.sc2 .hero-ring {
  position: relative;
  width: 200px;
  height: 200px;
  margin: 6px 0 24px;
  background: none;
  border: none;
  outline: none;
  box-shadow: none;
  overflow: visible;
}
.sc2 .hero-ring svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  background: none;
  border: none;
  outline: none;
  box-shadow: none;
}
.sc2 .hero-ring .track { fill: none; stroke: var(--rule); }
.sc2 .hero-ring .arc {
  fill: none;
  stroke: var(--madder);
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
}
.sc2 .hero-ring .core {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.sc2 .hero-ring .num {
  font-weight: 600;
  font-size: 76px;
  line-height: 0.9;
  letter-spacing: -0.04em;
}
.sc2 .hero-ring .denom {
  font-family: var(--mono);
  font-size: 15px;
  color: var(--muted);
  margin-top: 4px;
}
.sc2 .hero-ring .grade {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--madder);
  margin-top: 10px;
}
.sc2 .verdict {
  font-family: var(--serif);
  font-size: 28px;
  line-height: 1.25;
  letter-spacing: -0.01em;
  text-align: center;
  max-width: 22ch;
}
.sc2 .status-note {
  margin-top: 16px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--muted);
  text-align: center;
  max-width: 46ch;
}

/* ——— Shared block ——— */
.sc2 .block {
  padding: 32px 0;
  border-bottom: var(--hair);
}
.sc2 .block-title {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 30px;
  line-height: 1.18;
  letter-spacing: -0.012em;
  margin-bottom: 12px;
}
.sc2 .block-title.is-alert { color: var(--madder); }
.sc2 .block-explain {
  font-size: 15px;
  line-height: 1.6;
  margin-bottom: 20px;
  max-width: 70ch;
}

/* ——— Top findings ——— */
.sc2 .findings { list-style: none; border-top: 1.5px solid var(--ink); }
.sc2 .finding {
  display: grid;
  grid-template-columns: 32px 1fr;
  gap: 10px;
  padding: 14px 0;
  border-bottom: var(--hair);
}
.sc2 .finding-num {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.7;
  color: var(--madder);
}
.sc2 .finding p { font-size: 15px; line-height: 1.55; max-width: 75ch; }

/* ——— AI search ——— */
.sc2 .engines {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  background: var(--rule);
  border: 1.5px solid var(--ink);
  margin-bottom: 20px;
}
.sc2 .engine {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 14px 16px;
  background: var(--raised);
}
.sc2 .engine-num {
  font-size: 34px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--madder);
}
.sc2 .engine-num .of { font-size: 15px; letter-spacing: 0; }
.sc2 .engine-name {
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.sc2 .engine-hint,
.sc2 .engine-brand { font-size: 12px; line-height: 1.45; color: var(--muted); }
.sc2 .named-instead { margin-bottom: 20px; }
.sc2 .chips { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
.sc2 .chips li {
  padding: 6px 10px;
  border: var(--hair);
  background: var(--raised);
  font-size: 13px;
  font-weight: 500;
}
.sc2 .chips .of { font-family: var(--mono); font-size: 11px; }
.sc2 .ai-quote {
  margin: 0 0 20px;
  padding: 16px 18px;
  border-left: 3px solid var(--madder);
  background: var(--raised);
}
.sc2 .ai-quote blockquote {
  font-family: var(--serif);
  font-size: 20px;
  line-height: 1.35;
}
.sc2 .ai-quote figcaption {
  margin-top: 8px;
  font-size: 12px;
  color: var(--muted);
}
.sc2 .prompts ul { list-style: none; display: flex; flex-direction: column; }
.sc2 .prompt {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 0;
  border-top: var(--hair);
}
.sc2 .prompt-text { font-size: 14px; line-height: 1.45; }
.sc2 .prompt-kind { color: var(--muted); font-size: 12px; }
.sc2 .prompt-results { display: flex; flex-wrap: wrap; gap: 6px; }
.sc2 .result {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.02em;
  padding: 3px 7px;
  border: 1px solid var(--rule);
  background: var(--raised);
}
.sc2 .result.is-no { border-color: var(--madder); color: var(--madder); }
.sc2 .result.is-yes { border-color: var(--pass); color: var(--pass); }
.sc2 .result.is-none { color: var(--muted); }

/* ——— Competitors ——— */
.sc2 .comp-grid { display: grid; gap: 12px; }
.sc2 .comp-card {
  position: relative;
  padding: 16px;
  border: 1.5px solid var(--ink);
  background: var(--raised);
}
.sc2 .comp-card.is-you {
  border-color: var(--madder);
  background: var(--madder-soft);
}
.sc2 .comp-rank {
  position: absolute;
  top: 14px;
  right: 16px;
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--madder);
}
.sc2 .comp-name {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  padding-right: 96px;
  margin-bottom: 12px;
}
.sc2 .comp-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 14px;
}
.sc2 .comp-stats dt {
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}
.sc2 .comp-stats dd { font-size: 15px; font-weight: 500; }
.sc2 .comp-note {
  margin-top: 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--madder);
}

/* ——— Maps grid ——— */
.sc2 .grids { display: grid; gap: 16px; }
.sc2 .grid-card {
  padding: 16px;
  border: var(--hair);
  background: var(--raised);
}
.sc2 .grid-keyword { font-weight: 600; font-size: 15px; margin-bottom: 12px; }
.sc2 .grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
  max-width: 260px;
  margin-bottom: 12px;
}
.sc2 .cell {
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 600;
}
.sc2 .cell.is-miss { background: var(--madder-soft); color: var(--madder); border: 1px solid var(--madder); }
.sc2 .cell.is-found { background: var(--sunk); color: var(--ink); border: var(--hair); }
.sc2 .cell.is-top { background: var(--signal); color: var(--ink); }
.sc2 .grid-stat { font-size: 14px; }
.sc2 .grid-leader { font-size: 13px; color: var(--muted); margin-top: 2px; }

/* ——— Categories ——— */
.sc2 .cats { display: grid; gap: 10px; align-items: start; }
.sc2 .cat { border: 1.5px solid var(--ink); background: var(--paper); }
.sc2 .cat summary {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 4px 12px;
  padding: 14px 16px;
  list-style: none;
  cursor: pointer;
}
.sc2 .cat summary::-webkit-details-marker { display: none; }
.sc2 .cat-label { font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
.sc2 .cat-score { font-family: var(--mono); font-size: 14px; font-weight: 600; }
.sc2 .chev { font-size: 12px; color: var(--muted); transition: transform 0.2s ease; }
.sc2 .cat[open] .chev { transform: rotate(180deg); }
.sc2 .cat-bar {
  grid-column: 1 / -1;
  height: 4px;
  background: var(--sunk);
  margin-top: 6px;
}
.sc2 .cat-bar span { display: block; height: 100%; background: var(--madder); }
.sc2 .cat-body { padding: 0 16px 16px; }
.sc2 .cat-explain {
  font-size: 14px;
  line-height: 1.6;
  padding-top: 14px;
  border-top: var(--hair);
  margin-bottom: 10px;
}
.sc2 .cat-meta { font-size: 12px; color: var(--muted); margin-bottom: 12px; }
.sc2 .checks { list-style: none; display: flex; flex-direction: column; gap: 8px; }
.sc2 .check {
  display: grid;
  grid-template-columns: 18px 1fr auto;
  gap: 10px;
  align-items: start;
  padding: 10px 12px;
  background: var(--raised);
  border: var(--hair);
  border-left-width: 3px;
}
.sc2 .check.is-pass { border-left-color: var(--pass); }
.sc2 .check.is-warn { border-left-color: #C27A1A; }
.sc2 .check.is-fail { border-left-color: var(--madder); }
.sc2 .check.is-na { background: transparent; border-style: dashed; }
.sc2 .check-mark { font-weight: 700; text-align: center; line-height: 1.4; }
.sc2 .check.is-pass .check-mark { color: var(--pass); }
.sc2 .check.is-warn .check-mark { color: #C27A1A; }
.sc2 .check.is-fail .check-mark { color: var(--madder); }
.sc2 .check.is-na .check-mark { color: var(--muted); }
.sc2 .check-name { font-size: 14px; font-weight: 500; line-height: 1.4; }
.sc2 .check-note { font-size: 13px; line-height: 1.55; color: var(--muted); margin-top: 4px; }
.sc2 .check-score {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
  line-height: 1.6;
}
.sc2 .check.is-na .check-score { font-size: 11px; }

/* ——— Directories ——— */
.sc2 .dirs { list-style: none; display: grid; gap: 8px; }
.sc2 .dir {
  display: grid;
  grid-template-columns: 18px 1fr auto;
  gap: 2px 10px;
  align-items: baseline;
  padding: 10px 12px;
  background: var(--raised);
  border: var(--hair);
}
.sc2 .dir-mark { font-weight: 700; text-align: center; }
.sc2 .dir.is-found .dir-mark { color: var(--pass); }
.sc2 .dir.is-not-found .dir-mark { color: var(--madder); }
.sc2 .dir.is-not-checked { background: transparent; border-style: dashed; }
.sc2 .dir.is-not-checked .dir-mark { color: var(--muted); }
.sc2 .dir-name { font-size: 14px; font-weight: 600; }
.sc2 .dir-status { font-family: var(--mono); font-size: 11px; color: var(--muted); }
.sc2 .dir.is-not-found .dir-status { color: var(--madder); }
.sc2 .dir-note { grid-column: 2 / -1; font-size: 13px; color: var(--muted); line-height: 1.5; }

/* ——— Method ——— */
.sc2 .block-method { border-bottom: 0; }
.sc2 .block-method p { font-size: 13px; line-height: 1.6; color: var(--muted); max-width: 72ch; }
.sc2 .block-method p + p { margin-top: 8px; }

/* ——— Sticky CTA ——— */
.sc2 .sticky-book {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  max-width: 560px;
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
.sc2 .cta-bar {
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
  text-decoration: none;
  padding: 14px 12px;
  text-align: center;
  line-height: 1.25;
}
.sc2 .cta-bar:hover { filter: brightness(0.92); }
.sc2 .quiet {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--muted);
  text-align: center;
}
.sc2 .cta-now {
  font-family: var(--ui);
  font-size: 12px;
  line-height: 1.4;
  color: var(--muted);
  text-align: center;
  margin: 0;
}
.sc2 .cta-now a {
  color: var(--ink);
  text-decoration: underline;
  text-underline-offset: 2px;
}

/* ——— Desktop ——— */
@media (min-width: 960px) {
  .sc2 { padding-bottom: 0; }
  .sc2 .page { max-width: 1160px; padding: 48px 56px 0; }
  .sc2 .mast .brand { font-size: 14px; letter-spacing: 0.16em; }
  .sc2 .block-status {
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-rows: auto auto 1fr;
    column-gap: 56px;
    align-items: start;
    padding: 36px 0 48px;
  }
  .sc2 .block-status .sec-label { grid-column: 1; }
  .sc2 .hero-ring {
    grid-column: 2;
    grid-row: 1 / 4;
    width: 280px;
    height: 280px;
    margin: 0;
    background: none;
    border: none;
    outline: none;
    box-shadow: none;
  }
  .sc2 .hero-ring .num { font-size: 104px; }
  .sc2 .hero-ring .denom { font-size: 17px; }
  .sc2 .hero-ring .grade { font-size: 12px; margin-top: 14px; }
  .sc2 .verdict {
    grid-column: 1;
    text-align: left;
    font-size: 46px;
    line-height: 1.14;
    letter-spacing: -0.018em;
    max-width: 22ch;
  }
  .sc2 .status-note { grid-column: 1; text-align: left; font-size: 14px; max-width: 60ch; }
  .sc2 .block { padding: 48px 0; }
  .sc2 .block-title { font-size: 40px; }
  .sc2 .block-explain { font-size: 16px; }
  .sc2 .finding { grid-template-columns: 48px 1fr; padding: 18px 0; }
  .sc2 .finding-num { font-size: 14px; line-height: 1.75; }
  .sc2 .finding p { font-size: 17px; }
  .sc2 .engines { grid-auto-flow: column; grid-auto-columns: 1fr; grid-template-columns: none; }
  .sc2 .engine { padding: 20px 20px 22px; }
  .sc2 .engine-num { font-size: 48px; }
  .sc2 .prompt { flex-direction: row; justify-content: space-between; align-items: baseline; gap: 24px; }
  .sc2 .prompt-text { flex: 1; }
  .sc2 .prompt-results { justify-content: flex-end; max-width: 55%; }
  .sc2 .comp-grid { grid-template-columns: repeat(4, 1fr); gap: 14px; }
  .sc2 .comp-name { padding-right: 0; margin-top: 22px; }
  .sc2 .comp-rank { top: 14px; left: 16px; right: auto; }
  .sc2 .grids { grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
  .sc2 .cats { grid-template-columns: 1fr 1fr; gap: 14px; }
  .sc2 .cat summary { padding: 18px 20px; }
  .sc2 .cat-body { padding: 0 20px 20px; }
  .sc2 .dirs { grid-template-columns: 1fr 1fr; }
  .sc2 .sticky-book {
    position: relative;
    max-width: none;
    padding: 56px 56px 64px;
    background: var(--sunk);
    border-top: var(--hair);
    gap: 16px;
    box-shadow: none;
  }
  .sc2 .cta-bar { max-width: 520px; margin: 0 auto; font-size: 15px; padding: 20px 32px; }
  .sc2 .quiet { font-size: 12px; letter-spacing: 0.06em; }
  .sc2 .cta-now { font-size: 13px; }
}
`
