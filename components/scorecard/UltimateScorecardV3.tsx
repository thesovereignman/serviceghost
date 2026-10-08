'use client'

/**
 * Scorecard 3.0 (designer markup). Behind ?v=3. Does not replace live v2 pages.
 */

import { useMemo, useState } from 'react'
import { LAUNCH_CALL_URL, SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_HREF, launchCallEmbedUrl } from '@/lib/marketing/urls'
import { V3_CATEGORIES, type V3CategoryKey } from '@/lib/scorecard/v3/catalog'
import type { V3CheckResult, V3ScorecardRecord } from '@/lib/scorecard/v3/types'
import { SCORECARD_V3_CSS } from '@/components/scorecard/v3/styles'

const CTA = 'Book 15 min'
const EMBED = launchCallEmbedUrl(LAUNCH_CALL_URL)

interface Props {
  record: V3ScorecardRecord
}

function pinClass(rank: number | null): string {
  if (rank == null || rank > 20) return 'g-red'
  if (rank <= 3) return 'g-green'
  if (rank <= 10) return 'g-amber'
  return 'g-orange'
}

function pinLabel(rank: number | null): string {
  if (rank == null || rank > 20) return '20+'
  return String(rank)
}

function badge(status: V3CheckResult['status']): string {
  if (status === 'pass') return 's-green'
  if (status === 'warn') return 's-amber'
  if (status === 'fail') return 's-red'
  return 's-gray'
}

function mark(status: V3CheckResult['status']): string {
  if (status === 'pass') return '✓'
  if (status === 'warn') return '!'
  if (status === 'fail') return '✗'
  return '–'
}

export function UltimateScorecardV3({ record }: Props) {
  const brand = {
    ['--brand' as string]: record.brand.primary,
    ['--brand-text' as string]: record.brand.primaryText,
  }
  const [kw, setKw] = useState(record.mapsGrid.keywords[0]?.keyword ?? '')
  const [sel, setSel] = useState<{ r: number; c: number } | null>({ r: 2, c: 2 })
  const [dirQ, setDirQ] = useState('')
  const [dirAll, setDirAll] = useState(false)

  const gridKw = record.mapsGrid.keywords.find(k => k.keyword === kw) ?? record.mapsGrid.keywords[0]
  const top = (record.mapsGrid.topByKeyword[kw] ?? []).slice(0, 3)

  const dirs = useMemo(() => {
    const q = dirQ.trim().toLowerCase()
    return record.directories.filter(d => !q || d.name.toLowerCase().includes(q))
  }, [dirQ, record.directories])
  const shownDirs = dirAll ? dirs : dirs.slice(0, 10)

  const captureChecks = record.checks.filter(c => c.key.startsWith('capture.') && c.points > 0)
  const byCat = (key: V3CategoryKey) => record.scores.categories[key]

  return (
    <div className="sc3" style={brand}>
      <style>{SCORECARD_V3_CSS}</style>

      <header className="topbar">
        <div className="tb-l">
          {record.brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="tb-logo" src={record.brand.logoUrl} alt="" />
          ) : null}
          <span className="tb-name">{record.business.name}</span>
        </div>
        <div className="tb-r">
          <span className="byline">Prepared by Jason · Service Ghost</span>
          <a className="btn" href="#book">{CTA}</a>
        </div>
      </header>

      <div className="page">
        <section className="cover" id="overview">
          <div className="cover-tint">
            {record.brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="cover-logo" src={record.brand.logoUrl} alt="" />
            ) : (
              <strong style={{ color: 'var(--brand-text)' }}>{record.business.name}</strong>
            )}
          </div>
          <div className="cover-grid">
            <h1>{record.cover.h1}</h1>
            <div className="cover-lede">
              <p className="cover-dek">{record.cover.dek}</p>
              {record.cover.datedFact ? <p className="cover-fact">{record.cover.datedFact}</p> : null}
            </div>
            <div className="cover-score" aria-label={`${record.scores.total} out of 100`}>
              <b>{record.scores.total}/100</b>
              {record.scores.earnedPoints} of {record.scores.measuredMax} pts measured
            </div>
            <div className="cover-proof">
              <CertFrame
                host={record.business.websiteLabel ?? 'this site'}
                expired={record.cover.datedFact}
                receipt={record.captures.find(c => c.key === 'cert-error')?.receipt}
              />
            </div>
          </div>
          <p className="signed">Prepared by Jason · Service Ghost · {longDate(record.capturedAt)}</p>
        </section>

        <section className="card" id="fix">
          <div className="chead"><h2>Fix these first</h2></div>
          <p className="cdesc">The leaks that cost jobs before anyone fills in a form.</p>
          <div className="cbody">
            <ol className="findings">
              {record.topFindings.map(f => (
                <li key={f.id} className="finding">
                  <div className="fimg">
                    {f.captureKey === 'cert-error' ? (
                      <MiniCert host={record.business.websiteLabel ?? ''} />
                    ) : (
                      <FindingVisual finding={f} record={record} />
                    )}
                  </div>
                  <div className="ftxt">
                    <h3>{f.id}. {f.title}</h3>
                    <p>{f.sentence}</p>
                    <p className="why">{f.consequence}</p>
                  </div>
                </li>
              ))}
            </ol>
            {record.working ? <p className="working">What’s working: {record.working}</p> : null}
          </div>
        </section>

        <section className="card" id="local">
          <div className="chead"><h2>Google Maps</h2></div>
          <p className="cdesc">
            5×5 grid centred on {record.mapsGrid.center}
            {record.mapsGrid.spacingMiles ? `, ${record.mapsGrid.spacingMiles} miles apart` : ''}.
            Rank at each point. Green is top 3.
          </p>
          <div className="cbody">
            {record.mapsGrid.keywords.length > 1 ? (
              <div className="tabs">
                {record.mapsGrid.keywords.map(k => (
                  <button key={k.keyword} className={`tab${k.keyword === kw ? ' on' : ''}`} type="button" onClick={() => { setKw(k.keyword); setSel({ r: 2, c: 2 }) }}>
                    {k.keyword}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="gmap" role="img" aria-label="Maps rank grid">
              <div className="chip-float">
                {gridKw ? `${gridKw.foundPoints} of ${gridKw.points} points in the top 20` : 'Grid'}
              </div>
              <div className="gpins">
                {gridKw?.grid.flatMap((row, r) => row.map((rank, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={`gpin ${pinClass(rank)}${sel?.r === r && sel?.c === c ? ' sel' : ''}`}
                    onClick={() => setSel({ r, c })}
                    aria-label={`Row ${r + 1} column ${c + 1}, rank ${pinLabel(rank)}`}
                  >
                    {pinLabel(rank)}
                  </button>
                )))}
              </div>
              {record.brand.logoMarkUrl ? (
                <span className="youpin">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={record.brand.logoMarkUrl} alt="" />
                </span>
              ) : null}
              <span className="mapattr">Ranks from Google Maps via DataForSEO · not a Google screenshot</span>
            </div>
            <p className="receipt">
              Google Maps pack · {kw || record.competitorSearch.keyword} · {record.competitorSearch.location} · {longDate(record.capturedAt)}
            </p>

            <div className="rtwrap" style={{ marginTop: 16 }}>
              <h3 style={{ fontSize: 16, marginBottom: 8 }}>
                Who shows up at this point
                {sel && sel.r === 2 && sel.c === 2 ? ' (centre)' : ''}
              </h3>
              <table>
                <thead>
                  <tr><th>Rank</th><th>Business</th><th>Rating</th><th>Reviews</th></tr>
                </thead>
                <tbody>
                  {top.map(row => (
                    <tr key={row.name}>
                      <td>{row.rank}</td>
                      <td>{row.name}</td>
                      <td>{row.rating ?? '—'}</td>
                      <td>{row.reviewCount ?? '—'}</td>
                    </tr>
                  ))}
                  <tr className="you-row">
                    <td>20+</td>
                    <td>{record.business.name} <span className="youtag">You</span></td>
                    <td>—</td>
                    <td>{record.reviews.googleCount}</td>
                  </tr>
                </tbody>
              </table>
              {sel && !(sel.r === 2 && sel.c === 2) ? (
                <p className="dim" style={{ fontSize: 14, marginTop: 8 }}>
                  This run stored the top list for the centre point. Other pins are rank-only (you were {pinLabel(gridKw?.grid[sel.r]?.[sel.c] ?? null)} here).
                </p>
              ) : null}
            </div>

            <div className="bizcard">
              {record.gbp.coverPhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="bc-photo" src={record.gbp.coverPhotoUrl} alt="" />
              ) : <div className="bc-photo" />}
              <div className="bc-in">
                <div className="bc-head">
                  {record.brand.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="bc-logo" src={record.brand.logoUrl} alt="" />
                  ) : null}
                  <div>
                    <h3>{record.business.name}</h3>
                    <p className="dim" style={{ margin: 0, fontSize: 14 }}>
                      {record.gbp.claimed ? 'Claimed' : 'Unclaimed'} · {record.reviews.googleCount} reviews
                    </p>
                  </div>
                </div>
                <ul className="bc-rows">
                  <li><span>Address</span> {record.gbp.address || '—'}</li>
                  <li><span>Phone</span> <span className="dmark">{record.gbp.phone || '—'}</span></li>
                  <li><span>Website</span> {record.business.websiteLabel}</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card" id="ai">
          <div className="chead"><h2>AI search</h2></div>
          <p className="cdesc">Whether assistants name you when a buyer asks who to hire.</p>
          <div className="cbody">
            <div className="tally">
              <span className="big">{record.ai.buyerNamed} <small>of {record.ai.buyerAsked}</small></span>
              <span>buyer questions named you</span>
            </div>
            <div className="ai-row">
              {record.ai.cards.map(card => (
                <article key={card.engine} className="ai5">
                  <div className="cap">{card.engine}{card.rendering ? ' · rendering' : ''}</div>
                  <div className="rtext">
                    <div className="rq">{card.prompt || 'Buyer question'}</div>
                    <HighlightText text={card.excerpt ?? ''} names={record.ai.namedInstead.map(n => n.name)} you={record.business.name} />
                  </div>
                </article>
              ))}
            </div>
            {record.ai.namedInstead.length ? (
              <>
                <h3 className="sub" style={{ fontSize: 16, margin: '20px 0 8px' }}>Named instead of you</h3>
                <div className="cchips">
                  {record.ai.namedInstead.slice(0, 8).map(n => (
                    <span key={n.name} className="cchip">{n.name} <b>×{n.answers}</b></span>
                  ))}
                </div>
              </>
            ) : null}
            {record.ai.quote ? (
              <blockquote className="pq">
                “{record.ai.quote.text}”
                <cite>{record.ai.quote.engine} · {record.ai.quote.prompt}</cite>
              </blockquote>
            ) : null}
            <div className="ctx-cta">
              <span>Walk this with Jason on a 15-minute call.</span>
              <a className="btn" href="#book">{CTA}</a>
            </div>
          </div>
        </section>

        <section className="card" id="capture">
          <div className="chead"><h2>Phone and website contact</h2></div>
          <p className="cdesc">What happens when someone tries to reach you from a phone.</p>
          <div className="cbody">
            <div className="checks">
              {captureChecks.map(c => (
                <article key={c.key} className="check">
                  <span className={`sbadge ${badge(c.status)}`} aria-hidden>{mark(c.status)}</span>
                  <div>
                    <h4>{c.name}</h4>
                    <p>{c.status === 'n/a' || c.status === 'blocked' ? `Not checked yet. ${c.note}` : c.note}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="card book" id="book">
          <div className="bk-l">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="face" src="/brand/jason-rashidnia.png" alt="Jason" />
            <div>
              <h2>Book 15 min with Jason</h2>
              <p className="reassure">15 minutes. We walk your screen. No pitch deck.</p>
              {SUPPORT_PHONE_HREF ? (
                <p><a className="btn-o" href={SUPPORT_PHONE_HREF}>Text me instead · {SUPPORT_PHONE_DISPLAY}</a></p>
              ) : null}
            </div>
          </div>
          <div className="cal">
            <iframe src={EMBED} title="Book 15 min" loading="lazy" />
          </div>
        </section>

        <section className="card appendix" id="full">
          <details>
            <summary><h2>Full report</h2></summary>
            <div className="full">
              <h3>Where you stand</h3>
              <div className="tiles">
                {V3_CATEGORIES.map(cat => {
                  const s = byCat(cat.key)
                  const pct = s.measuredMax > 0 && s.score != null ? s.score / s.measuredMax : 0
                  const fill = pct >= 0.7 ? 'f-green' : pct >= 0.4 ? 'f-amber' : 'f-red'
                  return (
                    <div key={cat.key} className="tile">
                      <div className="bar"><div className={`fill ${fill}`} style={{ width: `${Math.round(pct * 100)}%` }} /></div>
                      <div className="tname">{cat.label}</div>
                      <div className="dim" style={{ fontSize: 13 }}>
                        {s.score == null ? 'Not checked' : `${s.score}/${s.measuredMax}`}
                      </div>
                    </div>
                  )
                })}
              </div>

              <h3>Google Business Profile</h3>
              <div className="mchips">
                <Chip ok={record.gbp.claimed} label="Claimed" detail={record.gbp.claimed ? 'Owner verified' : 'Unclaimed'} />
                <Chip ok={record.gbp.active} label="Active" detail={record.gbp.active ? 'Listed' : 'Missing'} />
                <Chip ok={Boolean(record.gbp.address)} label="Address" detail={record.gbp.address ?? 'None'} />
                <Chip ok={record.nap.phonePct === 100} label="Phone" detail={record.gbp.phone ?? 'None'} />
                <Chip ok={Boolean(record.gbp.website)} label="Website" detail={record.business.websiteLabel ?? 'None'} />
                <Chip ok={record.gbp.photos >= 10} label="Photos" detail={`${record.gbp.photos}`} />
              </div>
              {record.checks.filter(c => c.category === 'googleBusinessProfile' && c.points > 0).map(c => (
                <p key={c.key} style={{ fontSize: 15 }}><strong>{c.name}.</strong> {c.note}</p>
              ))}

              <h3>Reviews</h3>
              <div className="stats9">
                <Stat lab="Google reviews" val={String(record.reviews.googleCount)} />
                <Stat lab="Rating" val={record.reviews.googleRating == null ? '—' : String(record.reviews.googleRating)} />
                <Stat lab="Last 90 days" val={String(record.reviews.last90)} />
                <Stat lab="Reply rate" val={record.reviews.replyRate == null ? 'Not checked' : `${Math.round(record.reviews.replyRate * 100)}%`} />
                <Stat lab="Avg reply time" val={record.reviews.replyTimeBand ?? 'Not checked yet'} />
                <Stat lab="Facebook" val="Not checked yet" />
                <Stat lab="Volume" val={record.reviews.volume} />
                <Stat lab="Positive / negative" val={`${record.reviews.positive} / ${record.reviews.negative}`} />
              </div>
              {record.reviews.competitorExamples.length ? (
                <div>
                  <h3 style={{ fontSize: 16 }}>Nearby reviews (initials only)</h3>
                  {record.reviews.competitorExamples.map((ex, i) => (
                    <blockquote key={i} className="pq" style={{ fontSize: 16 }}>
                      “{ex.text}”
                      <cite>{ex.initials} · {ex.sourceName} · {ex.stars} stars</cite>
                    </blockquote>
                  ))}
                </div>
              ) : null}

              <h3>Website</h3>
              {record.website.lighthouse.mobile ? (
                <div className="speed">
                  <p><strong>Mobile</strong> {record.website.lighthouse.mobile.performance}/100 · {ms(record.website.lighthouse.mobile.loadTimeMs)}</p>
                  {record.website.lighthouse.desktop ? (
                    <p><strong>Desktop</strong> {record.website.lighthouse.desktop.performance}/100 · {ms(record.website.lighthouse.desktop.loadTimeMs)}</p>
                  ) : null}
                  <div className="cwv"><span>LCP</span><span>{ms(record.website.lighthouse.mobile.lcpMs)}</span></div>
                  <div className="cwv"><span>CLS</span><span>{record.website.lighthouse.mobile.cls?.toFixed(3) ?? '—'}</span></div>
                  <p>SEO score {record.website.lighthouse.mobile.seo}/100{record.website.platform ? ` · ${record.website.platform}` : ''}{record.website.server ? ` · ${record.website.server}` : ''}</p>
                  <details className="health">
                    <summary>
                      Should fix {record.website.lighthouse.mobile.shouldFix.length} · consider {record.website.lighthouse.mobile.consider.length} · passed {record.website.lighthouse.mobile.passed.length}
                    </summary>
                    <div className="hl">
                      <ul>{record.website.lighthouse.mobile.shouldFix.map(t => <li key={t}><i className="dot d-red" />{t}</li>)}</ul>
                      <ul>{record.website.lighthouse.mobile.consider.map(t => <li key={t}><i className="dot d-amber" />{t}</li>)}</ul>
                    </div>
                  </details>
                </div>
              ) : null}

              <h3>Listings</h3>
              <div className="nap">
                <span>Name</span><div className="bar"><div className={`fill ${barFill(record.nap.namePct)}`} style={{ width: `${record.nap.namePct}%` }} /></div>
                <span>Address</span><div className="bar"><div className={`fill ${barFill(record.nap.addressPct)}`} style={{ width: `${record.nap.addressPct}%` }} /></div>
                <span>Phone</span><div className="bar"><div className={`fill ${barFill(record.nap.phonePct)}`} style={{ width: `${record.nap.phonePct}%` }} /></div>
              </div>
              <div className="diff">
                <div className="dcol">
                  <h4>Website says</h4>
                  <p>{record.nap.website.name}</p>
                  <p>{record.nap.website.address}</p>
                  <p>{record.nap.website.phone}</p>
                </div>
                <div className="dcol">
                  <h4>Google says</h4>
                  <p>{record.nap.google.name}</p>
                  <p>{record.nap.google.address}</p>
                  <p><span className="dmark">{record.nap.google.phone}</span></p>
                </div>
              </div>
              <div className="dirtools">
                <input value={dirQ} onChange={e => setDirQ(e.target.value)} placeholder="Search directories" aria-label="Search directories" />
                <span className="dim">{record.directories.length} directories</span>
              </div>
              <table className="dirs">
                <thead><tr><th>Directory</th><th>Status</th><th>Note</th></tr></thead>
                <tbody>
                  {shownDirs.map(d => (
                    <tr key={d.id}>
                      <td data-l="Directory">{d.name}{d.big ? ' · big' : ''}</td>
                      <td data-l="Status">{dirStatus(d.status)}</td>
                      <td data-l="Note">{d.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!dirAll && dirs.length > 10 ? (
                <button className="btn-o" type="button" onClick={() => setDirAll(true)}>Show all {dirs.length}</button>
              ) : null}

              <h3>Marketing tools</h3>
              <div className="mchips">
                <Chip ok={Boolean(record.website.tracking.ga4)} label="Analytics" detail={record.website.tracking.ga4 ?? 'Not detected'} />
                <Chip ok={Boolean(record.website.tracking.gtm)} label="Tag Manager" detail={record.website.tracking.gtm ?? 'Not detected'} />
                <Chip ok={record.website.tracking.metaPixel} label="Meta Pixel" detail={record.website.tracking.metaPixel ? 'Detected' : 'Not detected'} />
                <Chip ok={Boolean(record.website.tracking.adsConversion)} label="Ads conversion" detail={record.website.tracking.adsConversion ?? 'Not detected'} />
                <Chip ok={false} label="Ads running" detail="Not checked yet" />
                <Chip ok={false} label="Email auth" detail={checkNote(record, 'mkt.email_auth')} />
              </div>

              <h3>How we measured</h3>
              <p>Measured {longDate(record.capturedAt)}. “Not checked yet” is left out of the score. {record.scores.earnedPoints} of {record.scores.measuredMax} points we could measure.</p>
              {record.notChecked.length ? (
                <ul>
                  {record.notChecked.map(n => <li key={n.key}><strong>{n.name}.</strong> {n.reason}</li>)}
                </ul>
              ) : null}
              {record.blocked.length ? (
                <>
                  <h3>Can’t check yet</h3>
                  <ul>
                    {record.blocked.map(n => <li key={n.key}><strong>{n.name}.</strong> {n.reason}</li>)}
                  </ul>
                </>
              ) : null}
            </div>
          </details>
        </section>

        <p className="foot">
          Prepared by Jason · Service Ghost. Google and the Google logo are trademarks of Google LLC.
          Data from DataForSEO, Lighthouse, DNS, and a read-only crawl of {record.business.websiteLabel}.
        </p>
      </div>
    </div>
  )
}

function CertFrame({ host, expired, receipt }: { host: string; expired: string | null; receipt?: { source: string; fetchedAt: string } }) {
  return (
    <figure className="shot">
      <div className="bbar"><i /><i /><i /><span className="ns">Not secure</span><span className="url">https://{host}</span></div>
      <div className="imgwrap">
        <div className="cert">
          <svg className="cert-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="#d93025" d="M12 2 1 21h22L12 2zm0 6.5.9 6h-1.8l.9-6zM12 18a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2z" /></svg>
          <h3>Your connection is not private</h3>
          <p>Attackers might be trying to steal your information from <strong>{host}</strong> (for example, passwords, messages, or credit cards).</p>
          <div className="net">NET::ERR_CERT_DATE_INVALID</div>
          <div className="btns"><span className="ghost">Advanced</span><span className="back">Back to safety</span></div>
          <span className="co" style={{ left: 28, top: 28, width: '64%', height: '58%' }}>
            <b>1</b>
            <em>{expired ? expired.replace('Expired ', 'Certificate expired ') : 'Certificate expired'}</em>
          </span>
        </div>
      </div>
      {receipt ? (
        <figcaption className="receipt">
          What a visitor sees · reconstructed from the certificate we measured · {longDate(receipt.fetchedAt)}
        </figcaption>
      ) : null}
    </figure>
  )
}

function MiniCert({ host }: { host: string }) {
  return (
    <div style={{ padding: 16 }}>
      <p style={{ color: '#d93025', fontWeight: 600, margin: 0 }}>Your connection is not private</p>
      <p className="dim" style={{ fontSize: 13 }}>{host} · NET::ERR_CERT_DATE_INVALID</p>
    </div>
  )
}

function FindingVisual({ finding, record }: { finding: V3ScorecardRecord['topFindings'][0]; record: V3ScorecardRecord }) {
  if (/map/i.test(finding.title) && record.mapsGrid.keywords[0]) {
    const g = record.mapsGrid.keywords[0]
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, padding: 16 }}>
        {g.grid.flat().map((rank, i) => (
          <span key={i} className={`gpin ${pinClass(rank)}`} style={{ width: 22, height: 22, fontSize: 8, cursor: 'default' }}>{pinLabel(rank)}</span>
        ))}
      </div>
    )
  }
  return (
    <div style={{ padding: 20 }}>
      <p style={{ font: '500 18px var(--sans)', margin: 0 }}>{finding.title}</p>
    </div>
  )
}

function HighlightText({ text, names, you }: { text: string; names: string[]; you: string }) {
  if (!text) return <p className="dim">No stored answer text.</p>
  const needles = [...names, you].filter(Boolean).sort((a, b) => b.length - a.length)
  if (needles.length === 0) return <p>{text}</p>
  const re = new RegExp(`(${needles.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  const parts = text.split(re)
  return (
    <p>
      {parts.map((p, i) => names.some(n => n.toLowerCase() === p.toLowerCase()) ? <mark key={i} className="you">{p}</mark> : <span key={i}>{p}</span>)}
    </p>
  )
}

function Chip({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <div className="mchip">
      <b>{label}</b>
      <span>{detail}{ok ? '' : ''}</span>
    </div>
  )
}

function Stat({ lab, val }: { lab: string; val: string }) {
  return <div className="stat"><span className="lab">{lab}</span><strong>{val}</strong></div>
}

function barFill(pct: number): string {
  return pct >= 90 ? 'f-green' : pct >= 70 ? 'f-amber' : 'f-red'
}

function dirStatus(status: string): string {
  if (status === 'match') return 'Found'
  if (status === 'partial') return 'Partial'
  if (status === 'not_found' || status === 'no_match') return 'Not found in search'
  if (status === 'blocked') return 'Can’t check without a feed'
  return 'Not checked yet'
}

function checkNote(record: V3ScorecardRecord, key: string): string {
  return record.checks.find(c => c.key === key)?.note ?? '—'
}

function ms(n: number | null | undefined): string {
  if (n == null) return '—'
  return n >= 1000 ? `${(n / 1000).toFixed(1)} s` : `${Math.round(n)} ms`
}

function longDate(isoDay: string): string {
  const d = isoDay.length <= 10 ? `${isoDay}T12:00:00Z` : isoDay
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
