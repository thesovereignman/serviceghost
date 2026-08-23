import Link from 'next/link'
import { LAUNCH_CALL_URL } from '@/lib/marketing/urls'
import { pageMetadata } from '@/lib/seo/metadata'
import {
  aptStatewideRanks,
  d1Doors,
  floridaCategory,
  floridaCollectedAt,
  floridaPacks,
  floridaSource,
  floridaTakeaway,
  floridaVolumes,
  soccer5Doors,
} from '@/lib/apt/florida-market'
import {
  business,
  collectedAt,
  competitors,
  jobLeakDims,
  jobLeakTotal,
  leaks,
  lighthouseMobile,
  localDims,
  localTotal,
  market,
  overall,
  positioning,
  sku,
} from '@/lib/apt/scorecard'

export const metadata = pageMetadata({
  title: 'APT Job Leak Scorecard + marketplace',
  description:
    'Parents type Soccer 5 1,600 times a month. They type aptspeed never. Scorecard 42 plus the Coconut Creek and Florida marketplace map.',
  path: '/aptspeed-assessment',
  noIndex: true,
})

function vol(n: number | null) {
  if (n === null) return '—'
  return n.toLocaleString()
}

function Bar({ value }: { value: number }) {
  return (
    <div className="apt-bar" aria-hidden="true">
      <i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

export default function AptSpeedAssessmentPage() {
  const metros = [...new Set(floridaPacks.map((p) => p.metro))]

  return (
    <div className="apt-a">
      <style>{CSS}</style>
      <header className="apt-top">
        <div className="apt-wrap apt-top-in">
          <div>
            <p className="apt-kicker">Service Ghost · Private assessment</p>
            <p className="apt-mark">aptspeed.com</p>
          </div>
          <a href={LAUNCH_CALL_URL} className="apt-btn">
            Book a walkthrough
          </a>
        </div>
      </header>

      <main className="apt-wrap">
        <p className="apt-kicker">
          Job Leak Scorecard · Coconut Creek marketplace · Florida map ·{' '}
          {new Date(collectedAt).toLocaleString('en-US', { timeZone: 'UTC' })} UTC
        </p>
        <div className="apt-hero">
          <div>
            <h1>
              Parents type Soccer 5 1,600 times a month. They type aptspeed never.
            </h1>
            <p className="apt-lede">
              {business.name} at {business.domain}. Google already picked a front
              door in this zip. The homepage still takes 15 seconds to paint.
            </p>
          </div>
          <div className="apt-actions">
            <a href={LAUNCH_CALL_URL} className="apt-btn">
              Book a walkthrough
            </a>
            <Link href="/aptspeed-scorecard" className="apt-btn apt-btn-ghost">
              Scorecard only
            </Link>
          </div>
        </div>

        <section className="apt-score">
          <div className="apt-ring">
            <strong>{overall}</strong>
            <span>/ 100</span>
            <em>Weighted overall</em>
          </div>
          <div className="apt-score-grid">
            <div>
              <p className="apt-muted">Job Leak (7 dims)</p>
              <p className="apt-num">
                {jobLeakTotal}/70
              </p>
              <Bar value={(jobLeakTotal / 70) * 100} />
            </div>
            <div>
              <p className="apt-muted">Local Dominance (5 dims)</p>
              <p className="apt-num">
                {localTotal}/30
              </p>
              <Bar value={(localTotal / 30) * 100} />
            </div>
            <div className="apt-sku">
              <p className="apt-strong">Recommended SKU</p>
              <p className="apt-num">
                {sku.recommended} · {sku.price}
              </p>
              <p className="apt-muted">{sku.reason}</p>
              <p className="apt-muted">
                Attach {sku.attach.name} ({sku.attach.price}) for after-hours
                parent calls.
              </p>
            </div>
          </div>
        </section>

        <section className="apt-cards3">
          <article>
            <p className="apt-muted">They type this</p>
            <p className="apt-display">1,600</p>
            <p className="apt-muted">
              Soccer 5 Coconut Creek, every month. Same 1,600 in Florida and the
              US. The cage two miles away is already the word.
            </p>
          </article>
          <article>
            <p className="apt-muted">They type this</p>
            <p className="apt-display apt-zero">0</p>
            <p className="apt-muted">
              aptspeed. Zero in Coconut Creek, Florida, and the US. The domain is
              not a word in anyone’s head.
            </p>
          </article>
          <article>
            <p className="apt-muted">Google ranks APT</p>
            <p className="apt-display">#14</p>
            <p className="apt-muted">
              Youth soccer training in Coconut Creek. Absent from soccer-academy
              top 20. Best statewide rank is #4 for soccer speed in Fort
              Lauderdale.
            </p>
          </article>
        </section>

        <section>
          <h2>Lighthouse mobile (real homepage)</h2>
          <p className="apt-muted">
            Lighthouse {lighthouseMobile.version}, form-factor mobile. Final URL{' '}
            {lighthouseMobile.finalUrl}. {lighthouseMobile.captchaNote}
          </p>
          <div className="apt-lh">
            {Object.entries(lighthouseMobile.scores).map(([k, v]) => (
              <article key={k}>
                <p className="apt-muted">{k.replace(/([A-Z])/g, ' $1')}</p>
                <p className="apt-num">{v}</p>
              </article>
            ))}
          </div>
          <div className="apt-vitals">
            {Object.entries(lighthouseMobile.vitals).map(([k, v]) => (
              <div key={k}>
                <p className="apt-kicker">{k}</p>
                <p className="apt-strong">{v}</p>
              </div>
            ))}
          </div>
          <p className="apt-muted">
            LCP element: {lighthouseMobile.lcpElement} Payload ~
            {Math.round(lighthouseMobile.payloadKiB / 1024)} MB.
          </p>
        </section>

        <section className="apt-two">
          <div>
            <h2>Job Leak dimensions</h2>
            <ul>
              {jobLeakDims.map((d) => (
                <li key={d.id}>
                  <div className="apt-row">
                    <p className="apt-strong">
                      {d.id} · {d.name}
                    </p>
                    <span>
                      {d.score}/{d.max}
                    </span>
                  </div>
                  <Bar value={(d.score / d.max) * 100} />
                  <p className="apt-muted">{d.evidence}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Local Dominance dimensions</h2>
            <ul>
              {localDims.map((d) => (
                <li key={d.id}>
                  <div className="apt-row">
                    <p className="apt-strong">
                      {d.id} · {d.name}
                    </p>
                    <span>
                      {d.score}/{d.max}
                    </span>
                  </div>
                  <Bar value={(d.score / d.max) * 100} />
                  <p className="apt-muted">{d.evidence}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h2>Three leaks. Coaching is not the problem.</h2>
          <div className="apt-cards3">
            {leaks.map((leak) => (
              <article key={leak.id}>
                <p className="apt-pill">{leak.fixClass}</p>
                <h3>{leak.title}</h3>
                <p className="apt-muted">{leak.jobCost}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <p className="apt-kicker">
            Coconut Creek marketplace · DataForSEO ·{' '}
            {new Date(market.collectedAt).toLocaleString('en-US', {
              timeZone: 'UTC',
            })}{' '}
            UTC
          </p>
          <h2>The zip already voted.</h2>
          <p className="apt-lede">
            {market.location}. Google Ads volume is US-wide. Local pack ranks are
            Maps results centered on Coconut Creek. Do not treat “athletes
            performance training” (880 / mo) as APT demand — that query is
            polluted by EXOS.
          </p>
          <div className="apt-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Keyword</th>
                  <th>Vol / mo</th>
                  <th>KD</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {market.brandedSearch.map((row) => (
                  <tr
                    key={row.keyword}
                    className={row.keyword === 'aptspeed' ? 'apt-hi' : undefined}
                  >
                    <td>{row.keyword}</td>
                    <td className={row.volume === 0 ? 'apt-zero' : undefined}>
                      {row.volume.toLocaleString()}
                    </td>
                    <td>{row.difficulty ?? '—'}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="apt-cards2">
            {market.localPacks.map((pack) => (
              <article key={pack.query}>
                <p className="apt-muted">{pack.location} · Maps</p>
                <h3>“{pack.query}”</h3>
                <p>
                  APT rank:{' '}
                  <strong>
                    {pack.aptRank ? `#${pack.aptRank}` : 'not in top 20'}
                  </strong>
                </p>
                <ol>
                  {pack.leaders.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2>The doors that already won</h2>
          <div className="apt-stack">
            {competitors.map((c) => (
              <article key={c.name}>
                <div className="apt-row">
                  <p className="apt-strong">{c.name}</p>
                  <p className="apt-muted">
                    {c.rating} / {c.reviews}
                    {c.monthlyBranded
                      ? ` · ${c.monthlyBranded.toLocaleString()} branded / mo`
                      : ''}
                  </p>
                </div>
                <p className="apt-muted">{c.address}</p>
                <p>{c.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="apt-panel">
          <p className="apt-kicker">Category to take</p>
          <h2>
            Own the word {positioning.wordToOwn}. Name the category{' '}
            {positioning.categoryName}.
          </h2>
          <p className="apt-lede">Enemy: {positioning.enemy}</p>
          <p className="apt-lede">Most important customer: {positioning.mic}</p>
          <p className="apt-quote">{positioning.aptHero.headline}</p>
          <p className="apt-lede">{positioning.aptHero.subhead}</p>
          <p className="apt-muted">{positioning.bigDomino}</p>
        </section>

        <section>
          <p className="apt-kicker">
            Florida statewide · DataForSEO ·{' '}
            {new Date(floridaCollectedAt).toLocaleString('en-US', {
              timeZone: 'UTC',
            })}{' '}
            UTC
          </p>
          <h2>{floridaTakeaway.headline}</h2>
          <p className="apt-lede">
            {floridaTakeaway.lede} {floridaSource}
          </p>
          <div className="apt-cards3">
            <article>
              <p className="apt-muted">Florida-state volume</p>
              <p className="apt-display">40,500</p>
              <p className="apt-muted">
                IMG Academy. The statewide named door. Not a competitor for
                after-practice U12.
              </p>
            </article>
            <article>
              <p className="apt-muted">Florida-state volume</p>
              <p className="apt-display">1,600</p>
              <p className="apt-muted">
                Soccer 5 — and Soccer 5 Coconut Creek is the same 1,600. APT sits
                next to the biggest cage query in Florida.
              </p>
            </article>
            <article>
              <p className="apt-muted">Florida-state volume</p>
              <p className="apt-display apt-zero">0</p>
              <p className="apt-muted">
                aptspeed. Same zero in the US pull. The domain is not a word in
                this state.
              </p>
            </article>
          </div>
          <div className="apt-panel">
            <p className="apt-kicker">What this means</p>
            <p className="apt-quote">{floridaTakeaway.doThis}</p>
            <p className="apt-lede">{floridaTakeaway.doNotDo}</p>
          </div>
          <h3>What Florida types</h3>
          <p className="apt-muted">
            US column is Google Ads location 2840. Florida column is
            location_name Florida,United States. A dash means Google Ads recorded
            no volume — not an invented zero. aptspeed is the one we treat as
            zero.
          </p>
          <div className="apt-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Keyword</th>
                  <th>US / mo</th>
                  <th>FL / mo</th>
                  <th>KD</th>
                  <th>Lane</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {floridaVolumes.map((row) => (
                  <tr
                    key={row.keyword}
                    className={row.keyword === 'aptspeed' ? 'apt-hi' : undefined}
                  >
                    <td>{row.keyword}</td>
                    <td>{vol(row.us)}</td>
                    <td className={row.florida === 0 ? 'apt-zero' : undefined}>
                      {vol(row.florida)}
                    </td>
                    <td>{row.difficulty ?? '—'}</td>
                    <td>{row.lane}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>Open category phrases</h3>
          <div className="apt-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Keyword</th>
                  <th>US / mo</th>
                  <th>FL / mo</th>
                  <th>KD</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {floridaCategory.map((row) => (
                  <tr key={row.keyword}>
                    <td>{row.keyword}</td>
                    <td>{vol(row.us)}</td>
                    <td>{vol(row.florida)}</td>
                    <td>{row.difficulty ?? '—'}</td>
                    <td>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>Where APT actually appears</h3>
          <p className="apt-muted">
            Title match on “APT – Athletes Performance Training” only. Apartment
            abbreviations were discarded. Best rank is Fort Lauderdale soccer
            speed at #4. APT is a Broward listing that leaks into Boca and Miami.
            It is not a Florida brand.
          </p>
          <div className="apt-cards2">
            {aptStatewideRanks.map((row) => (
              <article key={`${row.metro}-${row.query}`}>
                <p className="apt-muted">
                  {row.metro} · {row.query}
                </p>
                <p className="apt-num">
                  {row.rank ? `#${row.rank}` : 'not in top 20'}
                </p>
                {row.note ? <p className="apt-muted">{row.note}</p> : null}
              </article>
            ))}
          </div>
          <h3>Soccer 5 doors in Florida</h3>
          <div className="apt-stack">
            {soccer5Doors.map((c) => (
              <article key={c.name}>
                <div className="apt-row">
                  <p className="apt-strong">{c.name}</p>
                  <p className="apt-muted">
                    {c.rating}
                    {c.branded
                      ? ` · ${c.branded.toLocaleString()} branded / mo`
                      : ''}
                  </p>
                </div>
                <p className="apt-muted">{c.address}</p>
              </article>
            ))}
          </div>
          <h3>D1 Training doors in Florida</h3>
          <p className="apt-muted">
            Fifteen franchise gyms from the city Maps packs. Two of them sit on
            APT’s corridor. D1 Florida branded search is 4,400 / mo.
          </p>
          <div className="apt-cards2">
            {d1Doors.map((c) => (
              <article key={c.name}>
                <div className="apt-row">
                  <p className="apt-strong">{c.name}</p>
                  <p className="apt-muted">
                    {c.rating}
                    {c.branded ? ` · ${c.branded.toLocaleString()} / mo` : ''}
                  </p>
                </div>
                <p className="apt-muted">{c.address}</p>
              </article>
            ))}
          </div>
          <h3>Metro packs</h3>
          <p className="apt-muted">
            {metros.length} cities. Every one already has a named academy or a
            franchise speed door. The category collision in Coconut Creek is the
            Florida pattern, not a local accident.
          </p>
          <div className="apt-cards2">
            {floridaPacks.map((pack) => (
              <article key={`${pack.metro}-${pack.query}`}>
                <p className="apt-muted">{pack.metro} · Maps</p>
                <h3>“{pack.query}”</h3>
                <p>
                  APT rank:{' '}
                  <strong>
                    {pack.aptRank ? `#${pack.aptRank}` : 'not in top 20'}
                  </strong>
                </p>
                <ol>
                  {pack.leaders.map((row) => (
                    <li key={`${row.rank}-${row.title}`}>
                      {row.title}
                      {row.rating && row.rating !== '—' ? ` · ${row.rating}` : ''}
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section className="apt-panel apt-close">
          <h2>The zip already voted. We fix the door.</h2>
          <p className="apt-lede">
            Website Launch first — the page, one NAP, one booking path. Then Ghost
            so after-practice calls still book the $15 eval.
          </p>
          <div className="apt-actions">
            <a href={LAUNCH_CALL_URL} className="apt-btn">
              Book a walkthrough
            </a>
            <Link href="/book" className="apt-cal">
              Calendar
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}

const CSS = `
.apt-a {
  position: relative;
  z-index: 2;
  min-height: 100vh;
  background: #ffffff;
  color: #000000;
  color-scheme: light;
  font-family: inherit;
}
.apt-a, .apt-a * { box-sizing: border-box; }
.apt-wrap { width: min(100%, 1152px); margin: 0 auto; padding: 32px 16px 72px; }
.apt-top {
  position: sticky; top: 0; z-index: 40;
  background: #ffffff; border-bottom: 1px solid #e5e5e5;
}
.apt-top .apt-wrap { padding-top: 0; padding-bottom: 0; }
.apt-top-in {
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; padding: 12px 16px;
}
.apt-kicker {
  margin: 0;
  font-size: 11px; font-weight: 500; letter-spacing: 0.16em;
  text-transform: uppercase; color: #3d3d3d;
}
.apt-mark { margin: 2px 0 0; font-weight: 600; }
.apt-btn {
  display: inline-flex; align-items: center; justify-content: center;
  height: 32px; padding: 0 12px; border-radius: 8px;
  background: #000; color: #fff; text-decoration: none;
  font-size: 14px; font-weight: 500; border: 1px solid #000;
}
.apt-btn-ghost { background: #fff; color: #000; }
.apt-hero {
  display: flex; flex-wrap: wrap; gap: 16px;
  justify-content: space-between; align-items: flex-end;
  margin-top: 12px;
}
.apt-a h1 {
  margin: 0; max-width: 22ch;
  font-size: clamp(28px, 5vw, 48px); line-height: 1.1;
  letter-spacing: -0.03em; font-weight: 600;
}
.apt-a h2 {
  margin: 48px 0 12px;
  font-size: clamp(22px, 3vw, 30px); letter-spacing: -0.02em;
}
.apt-a h3 { margin: 28px 0 10px; font-size: 20px; }
.apt-lede { max-width: 42rem; color: #3d3d3d; line-height: 1.55; }
.apt-muted { color: #3d3d3d; font-size: 14px; line-height: 1.5; margin: 6px 0 0; }
.apt-strong { margin: 0; font-weight: 600; }
.apt-num { margin: 4px 0 8px; font-size: 28px; font-weight: 600; }
.apt-display { margin: 8px 0; font-size: 40px; font-weight: 600; font-variant-numeric: tabular-nums; }
.apt-zero { color: #9a2929; }
.apt-quote { margin: 12px 0 8px; font-size: 20px; font-weight: 600; }
.apt-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.apt-score {
  margin-top: 40px; display: grid; gap: 24px;
  grid-template-columns: auto 1fr;
  border: 1px solid #e5e5e5; border-radius: 16px; padding: 24px;
  background: #fff;
}
.apt-ring {
  width: 168px; height: 168px; border-radius: 999px;
  border: 10px solid #f4f4f4; display: grid; place-content: center;
  text-align: center;
}
.apt-ring strong { font-size: 40px; line-height: 1; }
.apt-ring span, .apt-ring em { display: block; color: #3d3d3d; font-style: normal; font-size: 12px; }
.apt-score-grid { display: grid; gap: 16px; grid-template-columns: 1fr 1fr; }
.apt-sku { grid-column: 1 / -1; background: #f4f4f4; border-radius: 12px; padding: 16px; }
.apt-bar {
  height: 8px; background: #f4f4f4; border-radius: 999px; overflow: hidden; margin: 8px 0;
}
.apt-bar i { display: block; height: 100%; background: #000; }
.apt-cards3, .apt-cards2, .apt-lh, .apt-vitals {
  display: grid; gap: 12px; margin-top: 16px;
}
.apt-cards3 { grid-template-columns: repeat(3, 1fr); }
.apt-cards2, .apt-lh { grid-template-columns: repeat(2, 1fr); }
.apt-vitals { grid-template-columns: repeat(4, 1fr); }
.apt-cards3 article, .apt-cards2 article, .apt-lh article, .apt-vitals > div, .apt-stack article, .apt-two li {
  border: 1px solid #e5e5e5; border-radius: 16px; padding: 16px; background: #fff;
}
.apt-two { display: grid; gap: 32px; grid-template-columns: 1fr 1fr; }
.apt-two ul, .apt-stack { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 12px; }
.apt-row { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
.apt-pill {
  display: inline-block; border: 1px solid #e5e5e5; border-radius: 999px;
  padding: 2px 8px; font-size: 12px; margin: 0 0 8px;
}
.apt-table-wrap { overflow-x: auto; border: 1px solid #e5e5e5; border-radius: 16px; margin-top: 16px; }
.apt-a table { width: 100%; border-collapse: collapse; font-size: 14px; min-width: 640px; }
.apt-a th {
  text-align: left; padding: 12px 16px; background: #f4f4f4;
  font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #3d3d3d;
}
.apt-a td { padding: 12px 16px; border-top: 1px solid #e5e5e5; vertical-align: top; }
.apt-hi { background: #f4f4f4; }
.apt-panel {
  margin-top: 32px; border: 1px solid #e5e5e5; border-radius: 16px;
  padding: 24px; background: #fff;
}
.apt-panel h2 { margin-top: 8px; }
.apt-close { margin-top: 64px; }
.apt-cal {
  color: #3d3d3d; font-size: 14px; align-self: center;
  text-underline-offset: 3px;
}
.apt-a ol { margin: 8px 0 0 18px; color: #3d3d3d; }
@media (max-width: 800px) {
  .apt-score, .apt-two, .apt-cards3, .apt-cards2, .apt-lh, .apt-vitals {
    grid-template-columns: 1fr;
  }
  .apt-top .apt-btn { display: none; }
  .apt-vitals { grid-template-columns: 1fr 1fr; }
}
`

