import type { ScorecardScores } from '../types'
import { z } from 'zod'
import {
  BOOK_URL,
  BOOKING_IFRAME_SRC,
  CATEGORY_NAV,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  CTA_BUTTON,
  CTA_LABEL,
  PREPARED_BY,
} from './constants'
import { measuredLabel } from './copy'
import { V3_STYLES } from './styles'
import type { AiCard, DirectoryRow, MapsGridKeyword, V3ReportPayload } from './types'

export function renderV3Html(report: V3ReportPayload, options?: { locked?: boolean }): string {
  if (options?.locked) return renderLockedV3Html(report, report.leadId)

  const { result } = report
  const scores = result.scores
  const m = measuredLabel(scores)
  const brand = normalizeHex(report.brandColor)
  const pills = CATEGORY_NAV.map((c) => {
    const cat = scores.details[c.key]
    const earned = cat?.score ?? 0
    const max = cat?.measuredMax ?? 0
    return { ...c, earned, max, band: band(earned, max), nc: (cat?.max ?? 0) - max }
  })
  const overallBand = band(m.earned, m.max)
  const ring = ringDash(scores.total)


  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(report.businessName)} · Digital presence scorecard · Service Ghost</title>
<meta name="robots" content="noindex, nofollow">
<meta property="og:title" content="${esc(report.businessName)}: your digital presence scorecard">
<meta property="og:description" content="${esc(report.verdict)}">
<style>${V3_STYLES}
:root{--brand:${brand};--brand-text:${brand};}
</style>
${analyticsScript()}
</head>
<body class="va">
<header class="topbar" id="topbar">
  <div class="tb-l">${logoImg(report)}<span class="tb-name">${esc(report.businessName)}</span></div>
  <div class="tb-r"><span class="byline">${esc(PREPARED_BY)}</span><a class="btn" href="${BOOK_URL}" target="_blank" rel="noopener">${esc(CTA_LABEL)}</a></div>
</header>
<nav class="chipbar" aria-label="Sections">
  <a href="#overview" class="chip">${m.earned}/${m.max}</a>
  ${pills.map((p) => `<a href="#${p.id}" class="chip c-${p.band}">${esc(p.short)} ${p.earned}/${p.max}</a>`).join('')}
</nav>
<div class="layout">
<aside>
<nav class="side" aria-label="Sections">
  <a href="#overview" class="nv on"><span>Overview</span><span class="pill pill-${overallBand}">${m.earned}/${m.max}</span></a>
  <a href="#fix" class="nv"><span>Fix these first</span><span class="mono small">${report.findings.length}</span></a>
  ${pills.map((p) => `<a href="#${p.id}" class="nv"><span>${esc(p.label)}</span><span class="pill pill-${p.band}">${p.earned}/${p.max}</span></a>`).join('')}
  <a href="#plan" class="nv"><span>What we'd fix first</span></a>
  <a href="${BOOK_URL}" class="nv cta-nv" target="_blank" rel="noopener noreferrer">Fix My Leaks</a>
</nav>
</aside>
<main>
${overview(report, m, overallBand)}
${scoreSection(report, scores, m, pills, ring, overallBand)}
${fixSection(report)}
${aiSection(report, pills)}
${localSection(report, pills)}
${captureSection(report, pills)}
${gbpSection(report, pills)}
${reviewsSection(report, pills)}
${websiteSection(report, pills)}
${footprintSection(report, pills)}
${marketingSection(report, pills)}
${planSection(report)}
${bookSection()}
${appendix(report, m)}
</main>
</div>
<footer class="foot">
  <p>${esc(PREPARED_BY)} · Report ${esc(report.leadId.slice(0, 8))} · Measured ${esc(report.measuredAtLabel)}</p>
</footer>
<script>
(function(){
  var tabs=document.querySelectorAll('.tab');
  tabs.forEach(function(t){t.addEventListener('click',function(){
    var kw=t.getAttribute('data-kw');
    document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('on',x===t)});
    document.querySelectorAll('.gpane').forEach(function(p){p.classList.toggle('on',p.getAttribute('data-kw')===kw)});
  })});
})();
</script>
</body>
</html>`
}


function analyticsScript(): string {
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY || ''
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com'
  return posthogKey ? `<script>
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.async=!0,p.src=s.api_host+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
posthog.init('${posthogKey}',{api_host:'${posthogHost}',person_profiles:'identified_only',capture_pageview:false,disable_session_recording:true,enable_heatmaps:false})
</script>` : ''
}

// Only these fields may enter the unpaid HTML. Zod strips every other key,
// and slicing before validation prevents later findings from entering the DTO.
const previewSchema = z.object({
  version: z.literal('3.0'),
  businessName: z.string(),
  websiteLabel: z.string(),
  capturedAt: z.string(),
  verdict: z.string(),
  brandColor: z.string(),
  result: z.object({ scores: z.object({
    total: z.number().finite().min(0).max(100),
    details: z.record(z.object({
      score: z.number().finite().nonnegative().nullable(),
      measuredMax: z.number().finite().nonnegative(),
    })),
  }) }),
  findings: z.array(z.unknown()).transform(findings => findings.slice(0, 3)).pipe(z.array(z.object({
    title: z.string(), fact: z.string(), why: z.string(), receipt: z.string(),
  }))),
})

/** Render unpaid content from an allowlisted projection, never from stored full HTML. */
export function renderLockedV3Html(payload: unknown, scorecardId: string): string {
  const parsed = previewSchema.safeParse(payload)
  const preview = parsed.success ? parsed.data : null
  const businessName = preview?.businessName ?? 'Job Leak Scorecard'
  const brand = normalizeHex(preview?.brandColor ?? '#1F6A96')
  const categories = preview ? Object.values(preview.result.scores.details) : []
  const earned = categories.reduce((total, category) => total + (category.score ?? 0), 0)
  const measuredMax = categories.reduce((total, category) => total + category.measuredMax, 0)

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(businessName)} · Job Leak Scorecard · Service Ghost</title>
<meta name="robots" content="noindex, nofollow">
<style>${V3_STYLES}
:root{--brand:${brand};--brand-text:${brand};}
.preview-checkout{text-align:center;padding:32px 24px}.preview-checkout p{margin:16px 0}.preview-checkout .btn{white-space:normal;line-height:1.4}
</style>
${analyticsScript()}
</head>
<body class="va">
<header class="topbar" id="topbar">
  <div class="tb-l"><span class="tb-name">${esc(businessName)}</span></div>
  <div class="tb-r"><span class="byline">${esc(PREPARED_BY)}</span><a class="btn" href="${BOOK_URL}" target="_blank" rel="noopener">${esc(CTA_LABEL)}</a></div>
</header>
<main style="max-width:880px;margin:24px auto;padding:0 16px 80px">
  <section class="cover" id="overview">
    <div class="cover-band"></div>
    <div class="cover-in">
      <div class="cover-top">
        <div class="who"><div><div class="cover-name"><mark class="you">${esc(businessName)}</mark></div>
          ${preview ? `<div class="cover-meta mono">${esc(preview.websiteLabel)} · Teaser · ${esc(preview.capturedAt)}</div>` : ''}
        </div></div>
        ${preview ? `<div class="cover-score mono"><b>${preview.result.scores.total}</b>/100<br><span>${earned} of ${measuredMax} pts measured</span></div>` : ''}
      </div>
      <h1>${preview ? esc(preview.verdict) : 'Your full report is locked.'}</h1>
      ${preview ? '' : '<p>The preview is currently unavailable.</p>'}
    </div>
  </section>
  ${preview ? `<section class="card" id="fix">
    <header class="chead"><h2>Fix these first</h2><span class="sp"></span></header>
    <div class="cbody"><ol class="findings">
      ${preview.findings.map((finding, i) => `<li class="finding"><span class="fnum">${i + 1}</span><div class="ftxt"><h3>${esc(finding.title)}</h3><p>${esc(finding.fact)}</p><p class="why">${esc(finding.why)}</p><p class="receipt">${esc(finding.receipt)}</p></div></li>`).join('')}
    </ol></div>
  </section>` : ''}
  <div id="leak3-sentinel"></div>
  <section class="card preview-checkout" id="unlock">
    <h2>See every question where AI recommends your competitors</h2>
    <p>Your full report shows which ChatGPT, Gemini, Perplexity, and Google AI questions name other companies instead of you — plus what to fix so AI search starts recommending you.</p>
    <p><a class="btn" href="/api/scorecard/unlock?id=${esc(encodeURIComponent(scorecardId))}">Unlock the full report: $97</a></p>
    <p>Credited toward Ghost System within 30 days</p>
    <p><a href="${BOOK_URL}" target="_blank" rel="noopener noreferrer">Fix My Leaks: 15 minutes, no obligation</a></p>
  </section>
</main>
</body>
</html>`
}

function overview(r: V3ReportPayload, m: { earned: number; max: number }, bandName: string): string {
  const url = r.websiteLabel
  // Legacy or failed inspections have no evidence for either presence or absence.
  const site = r.site?.htmlAvailable === true ? r.site : null
  const buyer = r.ai.filter((a) => a.kind === 'buyer')
  const named = buyer.filter((a) => a.checked && a.mentioned).length
  const asked = buyer.filter((a) => a.checked).length
  const byEngine = (engine: AiCard['engine']) => buyer.filter((a) => a.engine === engine)
  const engines: Array<{ key: AiCard['engine']; lab: string; short: string }> = [
    { key: 'google_ai_overview', lab: 'Google AI Overview', short: 'Google' },
    { key: 'chatgpt', lab: 'ChatGPT', short: 'ChatGPT' },
    { key: 'gemini', lab: 'Gemini', short: 'Gemini' },
    { key: 'perplexity', lab: 'Perplexity', short: 'Perplexity' },
  ]
  const instead = unique(buyer.flatMap((a) => a.namedInstead)).slice(0, 6)
  
  return `<section class="cover" id="overview">
  <div class="cover-band"></div>
  <div class="cover-in">
    <div class="cover-top">
      <div class="who">${logoImg(r, 'cover-logo')}<div>
        <div class="cover-name"><mark class="you">${esc(r.businessName)}</mark></div>
        <div class="cover-meta mono">${esc(r.market)} · Digital presence scorecard · scanned ${esc(r.capturedAt)}</div>
      </div></div>
      <div class="cover-score mono"><b>${r.result.scores.total}</b>/100<br><span>${m.earned} of ${m.max} pts measured</span></div>
    </div>
    <h1>${esc(r.verdict)}</h1>
    <div class="aeo-hero">
      <div class="aeo-stat"><span class="big mono">${named}<small> of ${asked || buyer.length}</small></span><span>AI searches named you</span></div>
      <div class="engine-checks">
        ${engines.map((e) => {
          const set = byEngine(e.key)
          const n = set.filter((a) => a.mentioned).length
          const d = set.filter((a) => a.checked).length
          const checked = d > 0
          const mark = checked ? (n > 0 ? '✓' : '✗') : '–'
          return `<div class="eng-check ${checked ? (n > 0 ? 'yes' : 'no') : 'nc'}"><span class="mark">${mark}</span><span class="lab">${esc(e.short)}</span></div>`
        }).join('')}
      </div>
      ${instead.length ? `<p class="named-instead">Named instead of you: ${instead.map((n) => `<span class="pill pill-gray">${esc(n)}</span>`).join(' ')}</p>` : ''}
    </div>
    <div class="hero">
      <figure class="shot browser hero-desk">
        <div class="bbar"><i></i><i></i><i></i><span class="url">${esc(url)}</span></div>
        <div class="imgwrap rtext">
          <div class="rq">${esc(site?.title || r.businessName)}</div>
          <div class="ra">
            <p>${site ? esc(site.h1 || 'Homepage fetched as HTML. Not a screenshot.') : 'Homepage HTML: Not checked yet'}</p>
            <p>${site ? (site.hasTelLink ? `Phone link found: ${esc(site.phones[0] ?? 'tel:')}` : 'No tel: link on the page we fetched.') : 'Phone links: Not checked yet'}</p>
            <p>${site ? (site.hasForm ? 'A form is present on the homepage.' : 'No quote form on the homepage we fetched.') : 'Quote form: Not checked yet'}</p>
          </div>
        </div>
        <figcaption class="receipt">${site ? 'Rendered from the stored homepage HTML, not a screenshot' : 'Homepage HTML: Not checked yet'} · ${esc(url)} · ${esc(r.measuredAtLabel)}</figcaption>
      </figure>
      <figure class="shot phone hero-phone">
        <div class="imgwrap rtext">
          <div class="rq">${site ? 'First screen (HTML parse)' : 'First screen: Not checked yet'}</div>
          <div class="ra">
            <p>Tap-to-call in header/nav: ${site ? (site.telInHeader ? 'yes' : 'no') : 'Not checked yet'}</p>
            <p>Viewport meta: ${site ? (site.viewportOk ? 'fits a phone width' : 'not confirmed') : 'Not checked yet'}</p>
            <p>Chat: ${site ? (site.chatVendors.length ? esc(site.chatVendors.join(', ')) : 'none detected') : 'Not checked yet'}</p>
          </div>
        </div>
        <figcaption class="receipt">${site ? 'Phone fold estimated from HTML, not a headed-browser capture' : 'Phone fold: Not checked yet'} · ${esc(r.measuredAtLabel)}</figcaption>
      </figure>
    </div>
    ${r.working ? `<p class="signed">What's working: ${esc(r.working)}</p>` : ''}
    <p class="mono small">Band ${esc(bandName)} · ${m.earned} of ${m.max} points we could measure. Items marked Not checked yet are left out of the score.</p>
  </div>
</section>`
}

function scoreSection(
  r: V3ReportPayload,
  scores: ScorecardScores,
  m: { earned: number; max: number },
  pills: Array<{ id: string; label: string; earned: number; max: number; band: string; nc: number }>,
  ring: string,
  overallBand: string
): string {
  const unmeasured = Object.values(scores.details).reduce((s, c) => s + Math.max(0, (c.max ?? 0) - (c.measuredMax ?? 0)), 0)
  return `<section class="card" id="score">
  <header class="chead"><h2>Where ${esc(r.businessName)} stands</h2><span class="pill pill-${overallBand}">${m.earned}/${m.max}</span><span class="sp"></span></header>
  <p class="cdesc">Eight areas buyers touch before they reach out. Bars show points earned out of what we could measure; red under 40%, amber under 70%, green above.</p>
  <div class="cbody">
    <div class="scorewrap">
      <div class="ringbox">
        <svg class="ring" viewBox="0 0 140 140" width="148" height="148">
          <circle cx="70" cy="70" r="58" class="rt"/>
          <circle cx="70" cy="70" r="58" class="rf r-${overallBand}" stroke-dasharray="${ring}" transform="rotate(-90 70 70)"/>
          <text x="70" y="68" class="rn">${scores.total}</text>
          <text x="70" y="90" class="rl">of 100</text>
        </svg>
        <p class="mono small">${m.earned} of the ${m.max} points we could measure.<br>${unmeasured} points are "not checked yet" and don't count for or against you.</p>
      </div>
      <div class="tiles">
        ${pills.map((p) => {
          const pct = p.max > 0 ? Math.max(3, Math.round((p.earned / p.max) * 100)) : 3
          return `<a class="tile" href="#${p.id}"><div class="bar"><div class="fill f-${p.band}" style="width:${pct}%"></div><span class="mono">${p.earned}/${p.max}</span></div><div class="tname">${esc(p.label)}</div><div class="tnc mono">${p.nc > 0 ? `${p.nc} point${p.nc === 1 ? '' : 's'} not checked yet` : '&nbsp;'}</div></a>`
        }).join('')}
      </div>
    </div>
  </div>
</section>`
}

function fixSection(r: V3ReportPayload): string {
  return `<section class="card" id="fix">
  <header class="chead"><h2>Fix these first</h2><span class="sp"></span></header>
  <p class="cdesc">The things costing you buyers right now, worst first. Every one comes from a stored pull, not a guess.</p>
  <div class="cbody">
    <ol class="findings">
      ${r.findings.map((f, i) => `<li class="finding"><span class="fnum">${i + 1}</span><div class="ftxt"><h3>${esc(f.title)}</h3><p>${esc(f.fact)}</p><p class="why">${esc(f.why)}</p><p class="receipt">${esc(f.receipt)}</p></div></li>`).join('')}
    </ol>
    ${r.working ? `<p class="signed">What's working: ${esc(r.working)}</p>` : ''}
  </div>
</section>`
}

function aiSection(r: V3ReportPayload, pills: Array<{ id: string; earned: number; max: number; band: string }>): string {
  const pill = pills.find((p) => p.id === 'ai')
  const buyer = r.ai.filter((a) => a.kind === 'buyer')
  const named = buyer.filter((a) => a.checked && a.mentioned).length
  const asked = buyer.filter((a) => a.checked).length
  const byEngine = (engine: AiCard['engine']) => buyer.filter((a) => a.engine === engine)
  const engines: Array<{ key: AiCard['engine']; lab: string }> = [
    { key: 'google_ai_overview', lab: 'Google AI Overview' },
    { key: 'chatgpt', lab: 'ChatGPT' },
    { key: 'gemini', lab: 'Gemini' },
    { key: 'perplexity', lab: 'Perplexity' },
  ]
  const instead = unique(buyer.flatMap((a) => a.namedInstead)).slice(0, 8)
  const quote = r.ai.find((a) => a.checked && a.text)
  return `<section class="card" id="ai">
  <header class="chead"><h2>AI search visibility</h2><span class="pill pill-${pill?.band ?? 'gray'}">${pill?.earned ?? 0}/${pill?.max ?? 0}</span><span class="sp"></span></header>
  <p class="cdesc">When buyers ask ChatGPT, Gemini, Perplexity or Google's AI answers (AI Overviews) who to call for ${esc(r.trade)}, the answer is a short list of companies.</p>
  <div class="cbody">
    <div class="tally"><span class="big mono">${named}<small> of ${asked || buyer.length}</small></span><span>buyer questions and searches named ${esc(r.businessName)}.</span></div>
    <div class="stats4">
      ${engines.map((e) => {
        const set = byEngine(e.key)
        const n = set.filter((a) => a.mentioned).length
        const d = set.filter((a) => a.checked).length
        const note = d === 0 ? 'Not checked yet' : n === 0 ? 'Did not name you' : `Named you on ${n} of ${d}`
        return `<div class="stat"><span class="big mono">${d === 0 ? '-' : n}<small>/${d || set.length}</small></span><span class="lab">${esc(e.lab)}</span><span class="mono small">${esc(note)}</span></div>`
      }).join('')}
    </div>
    ${instead.length ? `<p>Named instead of you: ${instead.map((n) => `<span class="pill pill-gray">${esc(n)}</span>`).join(' ')}</p>` : ''}
    ${quote ? `<figure class="shot render ai5"><div class="bbar"><span class="url">${esc(engineLabel(quote.engine))} · rendering, not a screenshot</span></div><div class="imgwrap rtext"><div class="rq">${esc(quote.prompt)}</div><div class="ra">${esc(quote.text!.slice(0, 900))}</div></div><figcaption class="receipt">Rendered from the stored text, not a screenshot · ${esc(r.measuredAtLabel)}</figcaption></figure>` : ''}
    <table class="matrix"><thead><tr><th>Question</th><th>Google</th><th>ChatGPT</th><th>Gemini</th><th>Perplexity</th></tr></thead><tbody>
      ${aiMatrixRows(r.ai)}
    </tbody></table>
  </div>
</section>`
}

function aiMatrixRows(ai: AiCard[]): string {
  const prompts = unique(ai.filter((a) => a.kind === 'buyer').map((a) => a.prompt))
  return prompts.map((p) => {
    const cell = (engine: AiCard['engine']) => {
      const card = ai.find((a) => a.prompt === p && a.engine === engine)
      if (!card || !card.checked) return '<td>Not checked yet</td>'
      return `<td>${card.mentioned ? 'Named you' : 'Did not name you'}</td>`
    }
    return `<tr><td>${esc(p)}</td>${cell('google_ai_overview')}${cell('chatgpt')}${cell('gemini')}${cell('perplexity')}</tr>`
  }).join('')
}

function localSection(r: V3ReportPayload, pills: Array<{ id: string; earned: number; max: number; band: string; nc: number }>): string {
  const pill = pills.find((p) => p.id === 'local')
  const kw = r.mapsGrid.keywords[0]
  return `<section class="card" id="local">
  <header class="chead"><h2>Local visibility</h2><span class="pill pill-${pill?.band ?? 'gray'}">${pill?.earned ?? 0}/${pill?.max ?? 0}</span>${pill && pill.nc > 0 ? `<span class="ncnote">${pill.nc} point${pill.nc === 1 ? '' : 's'} not checked yet</span>` : ''}<span class="sp"></span></header>
  <p class="cdesc">Where you show up when buyers search Google Maps and Google.${r.sampleArea ? ` This is a sample area (${esc(r.mapsGrid.centerLabel)}), not a confirmed service city.` : ''}</p>
  <div class="cbody">
    ${kw ? gridBlock(kw, r) : '<p>Maps grid not checked yet (cost cap or missing coordinates).</p>'}
    ${r.competitors.length ? `<h3 class="sub">Top 3 on Maps for ${esc(kw?.keyword ?? r.trade)}</h3><div class="two">${r.competitors.map((c, i) => `<div class="cardish"><div class="mono small">#${i + 1}</div><h4>${esc(c.name)}</h4><p class="mono">${c.rating.toFixed(1)} stars · ${c.reviewCount} reviews · ${c.photos} photos</p></div>`).join('')}</div>` : ''}
  </div>
</section>`
}

function gridBlock(kw: MapsGridKeyword, r: V3ReportPayload): string {
  const pins: string[] = []
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const rank = kw.grid[row]?.[col] ?? null
      const left = (19.11 + col * 15.445).toFixed(2)
      const top = (16.13 + row * 16.94).toFixed(2)
      const label = rank == null ? '20+' : String(rank)
      const cls = rank == null ? 'g-red' : rank <= 3 ? 'g-green' : rank <= 10 ? 'g-amber' : 'g-red'
      pins.push(`<span class="gpin ${cls}" style="left:${left}%;top:${top}%">${esc(label)}</span>`)
    }
  }
  return `<div class="tabs" role="tablist"><button class="tab on" data-kw="${esc(kw.keyword)}">${esc(kw.keyword)}</button></div>
  <div class="gpane on" data-kw="${esc(kw.keyword)}">
    <div class="gmap" style="background:#e8eee8;min-height:280px;position:relative;border-radius:8px">
      ${pins.join('')}
    </div>
    <p class="receipt">Rendered 5x5 rank pins, not a Google Maps screenshot. ${kw.foundPoints} of ${kw.points} points had you in the top 20. ${kw.leader ? `${esc(kw.leader)} led ${kw.leaderPoints} pins.` : ''} Grid centred on ${esc(r.mapsGrid.centerLabel)}. ${esc(r.measuredAtLabel)}</p>
  </div>`
}

function captureSection(r: V3ReportPayload, pills: Array<{ id: string; earned: number; max: number; band: string; nc: number }>): string {
  const pill = pills.find((p) => p.id === 'capture')
  const checks = r.result.scores.details.jobCapture?.checks ?? []
  return `<section class="card" id="capture">
  <header class="chead"><h2>Job capture</h2><span class="pill pill-${pill?.band ?? 'gray'}">${pill?.earned ?? 0}/${pill?.max ?? 0}</span>${nc(pill)}<span class="sp"></span>${r.website ? `<a class="vsrc" href="${esc(r.website)}" target="_blank" rel="noopener">View source ↗</a>` : ''}</header>
  <p class="cdesc">How easy your website makes it to reach you from a phone: tap-to-call, a quote form or booking, chat or text, and a clear offer near the top.</p>
  <div class="cbody"><div class="checks">${checks.map(checkRow).join('')}</div>
  <p class="receipt">Parsed from stored homepage HTML (no headed-browser fold line). After-hours and form reply tests are Not checked yet.</p></div>
</section>`
}

function gbpSection(r: V3ReportPayload, pills: Array<{ id: string; earned: number; max: number; band: string; nc: number }>): string {
  const pill = pills.find((p) => p.id === 'gbp')
  const g = r.gbp
  return `<section class="card" id="gbp">
  <header class="chead"><h2>Google Business Profile</h2><span class="pill pill-${pill?.band ?? 'gray'}">${pill?.earned ?? 0}/${pill?.max ?? 0}</span>${nc(pill)}<span class="sp"></span></header>
  <p class="cdesc">The free listing beside Google results and on Google Maps, with your hours, photos and reviews. The owner has to create and verify it before it can show up.</p>
  <div class="cbody">
    <p class="lead">${g.exists ? `We found a Google Business Profile${g.claimed ? ' that is claimed' : ' that is not claimed'}${g.name ? ` named ${esc(g.name)}` : ''}.` : `We found <b>no Google Business Profile</b> for ${esc(r.businessName)}.`}</p>
    <div class="vchips">
      ${vchip(g.exists, 'Profile found', g.exists ? esc(g.name ?? 'Yes') : 'None found')}
      ${vchip(g.claimed === true, 'Claimed', g.exists ? (g.claimed ? 'Claimed' : 'Not claimed') : 'No profile')}
      ${vchip(Boolean(g.address), 'Address', g.address ? esc(g.address) : 'None published')}
      ${vchip(Boolean(g.phone), 'Phone', g.phone ? esc(g.phone) : 'None published')}
      ${vchip(Boolean(g.website), 'Website link', g.website ? esc(g.website) : 'No website on the profile')}
      ${vchip(g.hours, 'Hours', g.hours ? 'Hours set' : 'No hours')}
      ${vchip(Boolean(g.category), 'Category', g.category ? esc(g.category) : 'No category')}
    </div>
  </div>
</section>`
}

function reviewsSection(r: V3ReportPayload, pills: Array<{ id: string; earned: number; max: number; band: string; nc: number }>): string {
  const pill = pills.find((p) => p.id === 'reviews')
  const rc = r.result.findings.reviewCount.value
  const rating = r.result.findings.starRating.value
  const vel = r.result.findings.reviewVelocity.value
  return `<section class="card" id="reviews">
  <header class="chead"><h2>Reviews</h2><span class="pill pill-${pill?.band ?? 'gray'}">${pill?.earned ?? 0}/${pill?.max ?? 0}</span>${nc(pill)}<span class="sp"></span></header>
  <p class="cdesc">How many Google reviews you have against the businesses buyers compare you with, your rating, and whether you reply.</p>
  <div class="cbody">
    <div class="stats9">
      <div class="stat"><span class="lab">Google reviews</span><span class="big mono">${rc.count}</span></div>
      <div class="stat"><span class="lab">Google rating</span><span class="big mono">${rating ? rating.toFixed(1) : '-'}</span></div>
      <div class="stat"><span class="lab">New in last 90 days</span><span class="big mono">${vel.last90Days}</span></div>
      <div class="stat"><span class="lab">Competitor typical count</span><span class="big mono">${Math.round(rc.competitorMedian)}</span></div>
      <div class="stat"><span class="lab">Facebook reviews</span><span class="big mono dim">Not checked yet</span></div>
    </div>
  </div>
</section>`
}

function websiteSection(r: V3ReportPayload, pills: Array<{ id: string; earned: number; max: number; band: string; nc: number }>): string {
  const pill = pills.find((p) => p.id === 'website')
  const ssl = r.result.findings.sslValid.value
  const mobile = r.speed.mobileScore
  const checks = r.result.scores.details.websiteQuality?.checks ?? []
  return `<section class="card" id="website">
  <header class="chead"><h2>Website quality</h2><span class="pill pill-${pill?.band ?? 'gray'}">${pill?.earned ?? 0}/${pill?.max ?? 0}</span>${nc(pill)}<span class="sp"></span></header>
  <p class="cdesc">Whether your site is safe to open, loads fast on a phone and passes Google's page-experience checks.</p>
  <div class="cbody">
    <div class="sslcard ${ssl ? 'ok' : ''}"><div class="ssl-txt"><span class="sbadge ${ssl ? 's-green' : 's-red'}">${ssl ? '✓' : '✕'}</span><div><h3>${ssl ? 'Security certificate valid' : 'Could not confirm a valid certificate'}</h3><p>${ssl ? `Browsers open ${esc(r.websiteLabel)} with HTTPS.` : 'The HTTPS fetch failed or did not redirect from HTTP.'}</p></div></div></div>
    <h3 class="sub">Page speed</h3>
    <div class="speed"><div class="sp-h"><span class="dev">Mobile</span><span class="pill pill-${mobile == null ? 'gray' : mobile >= 90 ? 'green' : mobile >= 50 ? 'amber' : 'red'}">${mobile == null ? 'Not checked yet' : `${mobile}/100`}</span></div>
    ${mobile != null ? `<div class="bar big"><div class="fill f-${mobile >= 90 ? 'green' : mobile >= 50 ? 'amber' : 'red'}" style="width:${mobile}%"></div><span class="mono">${mobile}/100</span></div>` : ''}
    <p class="mono small">${r.speed.source ? `Source: ${esc(r.speed.source)}` : 'PageSpeed Insights key missing and DataForSEO Lighthouse was skipped.'}</p></div>
    <div class="checks">${checks.map(checkRow).join('')}</div>
  </div>
</section>`
}

function footprintSection(r: V3ReportPayload, pills: Array<{ id: string; earned: number; max: number; band: string; nc: number }>): string {
  const pill = pills.find((p) => p.id === 'footprint')
  const found = r.directories.filter((d) => d.status === 'found').length
  const notFound = r.directories.filter((d) => d.status === 'not_found').length
  const notChecked = r.directories.filter((d) => d.status === 'not_checked').length
  const cant = r.directories.filter((d) => d.status === 'cant_check').length
  return `<section class="card" id="footprint">
  <header class="chead"><h2>Listings &amp; footprint</h2><span class="pill pill-${pill?.band ?? 'gray'}">${pill?.earned ?? 0}/${pill?.max ?? 0}</span>${nc(pill)}<span class="sp"></span></header>
  <p class="cdesc">Where buyers and Google can find your business outside your website. App-only directories say "Can't check without a listings feed". Search misses are "not found in search", never "not listed".</p>
  <div class="cbody">
    <p class="mono">${found} found · ${notFound} not found in search · ${notChecked} not checked yet · ${cant} can't check without a feed (of ${r.directories.length})</p>
    <table class="dirs" id="dirs"><thead><tr><th>Directory</th><th>Status</th></tr></thead><tbody>
      ${r.directories.map(dirRow).join('')}
    </tbody></table>
  </div>
</section>`
}

function dirRow(d: DirectoryRow): string {
  const extra = d.major ? '' : ' xtra'
  const pill =
    d.status === 'found' ? 'pill-green' : d.status === 'not_found' ? 'pill-red' : 'pill-gray'
  const label =
    d.status === 'found'
      ? 'Found'
      : d.status === 'not_found'
        ? 'Not found in search'
        : d.status === 'cant_check'
          ? "Can't check without a listings feed"
          : 'Not checked yet'
  return `<tr class="${extra}" data-q="${esc(d.key)}"><td data-l="Directory"><b>${esc(d.name)}</b>${d.major ? ' <span class="bigtag mono">major</span>' : ''}</td><td data-l="Status"><span class="pill ${pill}">${label}</span><div class="small dim">${esc(d.note)}</div></td></tr>`
}

function marketingSection(r: V3ReportPayload, pills: Array<{ id: string; earned: number; max: number; band: string; nc: number }>): string {
  const pill = pills.find((p) => p.id === 'marketing')
  const auth = r.result.findings.emailAuth.value
  const tracking = r.result.findings.tracking.value
  return `<section class="card" id="marketing">
  <header class="chead"><h2>Marketing tools</h2><span class="pill pill-${pill?.band ?? 'gray'}">${pill?.earned ?? 0}/${pill?.max ?? 0}</span>${nc(pill)}<span class="sp"></span></header>
  <p class="cdesc">Whether your domain's email is set up so it doesn't land in spam (SPF and DMARC), whether visitor tracking is installed, and whether you run paid ads.</p>
  <div class="cbody">
    <div class="mchips">
      ${mchip(auth.spf && auth.dmarc, 'Email set up to stay out of spam (SPF and DMARC)', `SPF ${auth.spf ? 'yes' : 'no'}, DKIM ${auth.dkim ? 'yes' : 'no'}, DMARC ${auth.dmarc ? 'yes' : 'no'}.`)}
      ${mchip(tracking == null ? null : tracking.length >= 2, 'Visitor tracking (Google Analytics, Tag Manager, Meta Pixel)', tracking == null ? 'Not checked yet' : tracking.length ? `Found: ${tracking.join(', ')}` : 'None found in the homepage HTML')}
      ${mchip(r.result.findings.paidAds.value, 'Running paid ads', r.result.findings.paidAds.value == null ? 'Not checked yet' : r.result.findings.paidAds.value ? 'Google Ads tag present' : 'No ads tag in the homepage HTML')}
    </div>
    <p class="receipt">Email records read from public DNS. Tracking parsed from homepage HTML, not a full tag-manager network log.</p>
  </div>
</section>`
}

function planSection(r: V3ReportPayload): string {
  return `<section class="card" id="plan">
  <header class="chead"><h2>What we'd fix first</h2><span class="sp"></span></header>
  <p class="cdesc">Three steps, in this order.</p>
  <div class="cbody"><ol class="steps">${r.plan.map((s, i) => `<li><span class="fnum">${i + 1}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></div></li>`).join('')}</ol></div>
</section>`
}

function bookSection(): string {
  return `<section class="card book" id="book"><div class="bk-l"><div class="face"><img src="/images/jason-headshot.webp" alt="Jason, Service Ghost" width="160" height="160" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></div><div><h2>${esc(CTA_LABEL)}</h2><p class="subline" style="margin:-8px 0 16px;font-size:15px;color:#666;">15 minutes, no obligation</p><p>Jason Ultraman, Service Ghost walks you through this scorecard: what each finding means and what to fix first. No pitch deck, no price list.</p><p class="contact">Rather talk now? Call <a class="link" href="tel:${CONTACT_PHONE_E164}">${CONTACT_PHONE_DISPLAY}</a> or <a class="link" href="sms:${CONTACT_PHONE_E164}">text Jason</a>.</p><a class="btn" href="${BOOK_URL}" target="_blank" rel="noopener noreferrer">${esc(CTA_BUTTON)}</a></div></div><div class="cal"><a class="cal-h mono" href="${BOOK_URL}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit;display:block;cursor:pointer;">Book a call with Jason \u2192</a><iframe src="${BOOKING_IFRAME_SRC}" title="Launch Call calendar" style="width:100%;height:640px;border:0" loading="lazy"></iframe></div></section>`
}

function appendix(r: V3ReportPayload, m: { earned: number; max: number }): string {
  return `<section class="card appendix" id="appendix"><details><summary><h2>How we measured, and what we didn't check</h2></summary>
  <p>Measured ${esc(r.measuredAtLabel)} from public sources: Google Maps and Search results, a Google Business Profile lookup, your website (${esc(r.websiteLabel)}) and your public DNS.${r.sampleArea ? ` Your site doesn't name a city, so local searches used a sample area centred on ${esc(r.mapsGrid.centerLabel)}.` : ''} We didn't submit any forms, start a chat or call you. Anything "not checked yet" is left out of your score instead of counted against you.</p>
  <h4>Not checked yet</h4>
  <ul class="cols">${r.notCheckedYet.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  <h4>What we degraded vs a hand-built 3.0</h4>
  <ul>${r.degradations.map((d) => `<li><b>${esc(d.item)}.</b> ${esc(d.reason)}</li>`).join('')}</ul>
  <p class="receipt">DataForSEO spend this run: $${r.costUsd.toFixed(3)}. Score ${r.result.scores.total}/100 from ${m.earned} of ${m.max} measured points. Google and the Google logo are trademarks of Google LLC.</p>
  </details></section>`
}

function checkRow(c: { name: string; points: number; max: number; status: string }): string {
  const badge = c.status === 'pass' ? 's-green' : c.status === 'warn' ? 's-amber' : c.status === 'n/a' ? 's-gray' : 's-red'
  const mark = c.status === 'pass' ? '✓' : c.status === 'n/a' ? '-' : c.status === 'warn' ? '!' : '✕'
  const note = c.status === 'n/a' ? 'Not checked yet' : `${c.points}/${c.max}`
  return `<div class="check"><span class="sbadge ${badge}" aria-hidden="true">${mark}</span><div><h4>${esc(c.name)}</h4><span class="pts mono">${note}</span></div></div>`
}

function vchip(ok: boolean, label: string, note: string): string {
  return `<div class="vchip"><span class="sbadge ${ok ? 's-green' : 's-red'}" aria-hidden="true">${ok ? '✓' : '✕'}</span><div><b>${esc(label)}</b><span>${note}</span></div></div>`
}

function mchip(ok: boolean | null, label: string, note: string): string {
  const badge = ok == null ? 's-gray' : ok ? 's-green' : 's-red'
  const mark = ok == null ? '-' : ok ? '✓' : '✕'
  return `<div class="mchip"><span class="sbadge ${badge}" aria-hidden="true">${mark}</span><div><b>${esc(label)}</b><span>${esc(note)}</span></div></div>`
}

function nc(pill?: { nc: number }): string {
  if (!pill || pill.nc <= 0) return ''
  return `<span class="ncnote">${pill.nc} point${pill.nc === 1 ? '' : 's'} not checked yet</span>`
}

function logoImg(r: V3ReportPayload, cls = 'tb-logo'): string {
  const src = r.site?.logoUrl
  if (src && /^https?:\/\//i.test(src)) {
    return `<img class="${cls}" src="${esc(src)}" alt="${esc(r.businessName)} logo">`
  }
  return `<span class="face ${cls}" style="width:36px;height:36px;display:inline-grid;place-items:center;border-radius:8px;background:var(--brand);color:#fff;font:600 12px/1 var(--sans)">${esc(initials(r.businessName))}</span>`
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

function band(earned: number, max: number): 'red' | 'amber' | 'green' | 'gray' {
  if (!max) return 'gray'
  const pct = earned / max
  if (pct < 0.4) return 'red'
  if (pct < 0.7) return 'amber'
  return 'green'
}

function ringDash(total: number): string {
  const c = 2 * Math.PI * 58
  const arc = (Math.max(0, Math.min(100, total)) / 100) * c
  return `${arc.toFixed(1)} ${(c - arc).toFixed(1)}`
}

function engineLabel(engine: AiCard['engine']): string {
  if (engine === 'google_ai_overview') return 'Google AI Overview'
  if (engine === 'chatgpt') return 'ChatGPT'
  if (engine === 'gemini') return 'Gemini'
  return 'Perplexity'
}

function normalizeHex(color: string): string {
  const c = color.trim()
  if (/^#[0-9a-f]{3,8}$/i.test(c)) return c
  if (/^[0-9a-f]{3,8}$/i.test(c)) return `#${c}`
  return '#1F6A96'
}

export function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function unique(items: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of items) {
    const k = item.toLowerCase()
    if (seen.has(k)) continue
    seen.add(k)
    out.push(item)
  }
  return out
}
