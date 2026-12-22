// Static, self-contained report views. Scoring and findings come from evaluateGrow.
const styles = `
:root { color-scheme:light; --paper:#f8f5ed; --ink:#191a19; --muted:#535048; --rule:#bbb5a7; --accent:#c9a227; --deep:#1b2a5b; --serif:Georgia,"Times New Roman",serif; --sans:Arial,Helvetica,sans-serif; --mono:ui-monospace,Consolas,monospace }
* { box-sizing:border-box }
html { scroll-padding-top:16px }
body { margin:0; background:var(--paper); color:var(--ink); font:16px/1.5 var(--sans) }
h1,h2,h3,p,dl,dd,figure { margin:0 }
a { color:var(--deep); text-underline-offset:.2em; text-decoration-thickness:1px }
a:hover { color:var(--deep) }
a:focus-visible,summary:focus-visible { outline:3px solid #a03b21; outline-offset:4px }
small,.small { font-size:.85rem }
h1,h2 { font-family:var(--serif); font-weight:400; line-height:1.04; letter-spacing:-.045em }
h1 { font-size:clamp(2.7rem,6.6vw,6.5rem); text-wrap:balance }
h2 { font-size:clamp(1.8rem,3.3vw,3.4rem) }
h3 { font-size:1.15rem; line-height:1.2 }
p { max-width:72ch }
.frame { width:min(93%,1240px); margin:auto }
.mast { background:var(--deep); color:var(--paper) }
.mast .frame { display:flex; align-items:center; justify-content:space-between; gap:18px; min-height:60px; border-bottom:1px solid #55564f }
.wordmark { font:600 28px/1.1 var(--serif); letter-spacing:-.065em }
.wordmark i { font-style:normal; color:var(--accent) }
.mast .label { color:#e4e2d8 }
.mast nav { display:flex; align-items:center; gap:clamp(11px,2vw,25px) }
.mast nav a { color:var(--paper); font-size:.85rem; text-decoration-color:var(--accent); text-underline-offset:.3em }
.label,.eyebrow { font:600 .74rem/1.4 var(--mono); letter-spacing:.075em; text-transform:uppercase }
.hero { padding:clamp(32px,5vw,66px) 0 clamp(24px,4vw,50px); border-bottom:1px solid var(--ink) }
.hero h1 { margin:.13em 0 .22em }
.hero .dek { font-size:clamp(1rem,1.5vw,1.3rem); max-width:67ch }
.muted,.meta { color:var(--muted) }
.subject { overflow-wrap:anywhere }
.meta { font-size:.88rem; line-height:1.5 }
.block { margin-top:clamp(26px,4vw,52px) }
.block>h2,.block>summary h2 { margin-bottom:.37em }
.cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); gap:14px }
.card { border:1px solid var(--rule); border-top:4px solid var(--deep); padding:clamp(16px,2.2vw,30px); display:flex; align-items:flex-start; flex-direction:column; min-width:0 }
.card h2 { font-size:clamp(1.65rem,3vw,3rem); margin:.25em 0 .15em }
.card .meta { overflow-wrap:anywhere }
.score { color:var(--deep); font-family:var(--serif); font-weight:400; font-size:clamp(2.8rem,5vw,5.4rem); line-height:1.1; letter-spacing:-.05em }
.scoreline { margin:18px 0 5px }
.scoreline .unscored { font-size:1.7rem }
.coverage { color:var(--muted); font-size:.9rem }
.bar { height:5px; width:100%; background:#dbdace; margin:10px 0 14px }
.bar span { height:100%; display:block; background:var(--deep) }
.card .goto { margin-top:auto; padding-top:16px; font-weight:700 }
.takeaway { border-top:1px solid var(--rule); padding-top:12px; margin-top:14px; width:100% }
.takeaway p { margin:4px 0 }
.rule-note { font-size:.91rem; color:var(--muted); margin:9px 0 17px }
.tablebox { overflow-x:auto }
.matrix { border-spacing:0; border-collapse:collapse; width:100%; font-size:.94rem }
.matrix th,.matrix td { text-align:left; vertical-align:top; padding:12px clamp(6px,1.4vw,18px); border-bottom:1px solid var(--rule) }
.matrix th:first-child,.matrix td:first-child { padding-left:0 }
.matrix thead th { border-top:1px solid var(--ink); border-bottom:1px solid var(--ink); font:600 .81rem/1.4 var(--sans) }
.matrix tbody th { font-weight:600 }
.matrix .minor { color:var(--muted); display:block; font-size:.82rem; font-weight:400; margin-top:2px }
.status { font:600 .83rem/1.4 var(--sans) }
.status.gap,.status.partial { color:var(--deep) }
.status.unscored { color:var(--muted) }
.sources { display:flex; flex-wrap:wrap; gap:4px 12px; margin:6px 0 0 }
.sources a { font-size:.83rem }
.action { margin-top:5px }
.finding { max-width:65ch }
.findings { padding:0; margin:10px 0; list-style:none; display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr)); gap:13px }
.findings li { border-top:2px solid var(--deep); padding:15px 0 7px }
.findings h3 { margin-bottom:7px }
.section-head { display:flex; justify-content:space-between; align-items:baseline; gap:12px; flex-wrap:wrap; border-top:1px solid var(--ink); padding-top:10px; margin-top:22px }
.section-head h3 { font:400 clamp(1.35rem,2.2vw,2rem)/1.15 var(--serif) }
.allchecks summary { cursor:pointer; font-weight:700; padding:12px 0 }
.checkrow { padding:12px 0; border-bottom:1px solid var(--rule); display:grid; grid-template-columns:minmax(140px,.45fr) minmax(0,1fr); gap:14px }
.source-record { padding:18px 0; border-top:1px solid var(--ink); scroll-margin:16px }
.source-record h2 { font-size:clamp(1.45rem,2.5vw,2.35rem); margin:3px 0 }
.source-record pre { white-space:pre-wrap; overflow-wrap:anywhere; font: .86rem/1.55 var(--mono); background:#ebeadd; padding:15px; border-left:3px solid var(--ink); max-width:98ch }
.actions { display:flex; gap:12px 22px; flex-wrap:wrap; align-items:center; margin-top:16px }
.button { display:inline-block; font-weight:700; text-decoration:none; background:var(--deep); color:var(--paper); padding:10px 16px }
.button:hover { color:var(--accent) }
.protect { border-top:3px solid var(--accent); padding:18px 0 }
.digest { overflow-wrap:anywhere; font:.76rem var(--mono) }
.source-record summary { color:var(--deep); cursor:pointer }
.foot { border-top:1px solid var(--ink); margin-top:44px; padding:17px 0 34px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px }
.skip { position:absolute; left:-10000px; top:10px }
.skip:focus { left:10px; color:#111; background:#fff; padding:8px }
.strong { font-weight:700 }
@media(max-width:660px) { .frame { width:91% }
.cards { grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px }
.cards:has(>.card:only-child) { grid-template-columns:1fr }
.cards .card { padding:13px 9px }
.cards .card h2 { font-size:clamp(1.28rem,5.4vw,2rem); min-height:2.35em }
.cards .eyebrow { font-size:.62rem }
.cards .card >.meta { font-size:.76rem }
.cards .card >.meta:first-of-type { min-height:4.3em }
.cards .card .score { font-size:clamp(2rem,8vw,2.8rem) }
.cards .takeaway { font-size:.86rem }
.cards .card .small,.cards .card .coverage,.cards .sources a { font-size:.77rem }
.cards .card h3 { font-size:1rem }
.cards .goto { font-size:.82rem }
.matrix { font-size:.84rem }
.matrix th,.matrix td { overflow-wrap:anywhere; padding:9px 6px }
.checkrow { grid-template-columns:1fr; gap:5px }
.hero { padding:25px 0 }
.mast .frame { min-height:48px }
.mast .label { font-size:.66rem }
.foot { margin-top:28px }
.scoreline { margin-top:12px }
}
@media print { @page { margin:14mm }
.frame { width:100% }
.mast { background:none; color:var(--ink) }
.mast .label,.wordmark i { color:var(--ink) }
.hero { padding:12px 0 }
.hero h1 { font-size:2.5rem }
.cards { grid-template-columns:repeat(2,minmax(0,1fr)) }
.card { break-inside:avoid }
.card h2,h2 { font-size:1.6rem }
.score { font-size:2.8rem }
.block { margin-top:18px }
.checkrow,.findings li,.section-head,.matrix tr { break-inside:avoid }
.button,.goto { display:none }
.tablebox { overflow:visible }
details::details-content { display:contents }
.foot { margin-top:20px }
a { color:inherit }
}
`;

const statusNames = { pass: 'Meets check', partial: 'Partial', gap: 'Measured gap', unscored: 'Unscored' };
const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value).replace(/[&<>"']/g, c => escapeMap[c]);
const sourceAnchor = id => 'record-' + encodeURIComponent(id);
const anchor = id => 'category-' + encodeURIComponent(id);
const n = value => typeof value === 'number' && Number.isFinite(value) ? String(Number(value.toFixed(2))) : '—';
const protectURL = 'https://jason.report/contact/#protect-demo';
const publicKinds = new Set(['site', 'maps', 'profile', 'reviews', 'organic', 'performance', 'ai', 'listings']);

export function businessSlug(host) {
  return host.replace(/\./g, '-');
}

export function teaserTitle(report) {
  return `${report.business.name.replace(/[<>]/g, '')} · Growth scorecard preview · jason.report`;
}

function page(title, edition, body, marker = '', track = 'grow') {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>${title.replace(/[&<>]/g, c => escapeMap[c])}</title>${marker}<style>${styles}</style></head>
<body><a class="skip" href="#main">Skip to report</a><header class="mast"><div class="frame"><span class="wordmark">jason<i>.</i>report</span><nav aria-label="Report navigation"><span class="label">${esc(edition)}</span>${track === 'both' ? `<a href="${protectURL}">Request a Protect demo</a>` : ''}</nav></div></header><main class="frame" id="main">${body}</main><footer class="frame foot"><span class="wordmark">jason.report</span><span class="meta">Jason Rashidnia</span></footer></body></html>`;
}

function sourceLinks(report, ids, prefix) {
  const wanted = new Set(ids);
  const sources = report.sources.filter(source => wanted.has(source.id));
  return sources.length ? `<div class="sources">${sources.map(source =>
    `<a href="${prefix === undefined ? '' : esc(prefix) + 'sources.html'}#${esc(sourceAnchor(source.id))}">${esc(source.title)}</a>`).join('')}</div>` : '';
}

function dataLabel(report) {
  return report.mode === 'fixture' ? 'Fictional rehearsal' : 'Dated evidence';
}

function period(report) {
  const dates = [...new Set(report.sources.map(s => s.observedAt))].sort();
  if (!dates.length) return 'No observations supplied';
  return dates.length === 1 ? `Observed ${dates[0]}` : `Observed ${dates[0]} – ${dates.at(-1)}`;
}

function scoreSummary(report) {
  const coverage = Math.round(report.measuredCount / report.checkCount * 100);
  const grade = report.score === null
    ? '<strong class="unscored">Unscored</strong>'
    : `<strong class="score">${esc(report.score)}/100</strong>`;
  return `<div class="scoreline">${grade}</div><p class="coverage">${report.measuredCount} of ${report.checkCount} checks scored</p>
    <div class="bar" aria-hidden="true"><span style="width:${coverage}%"></span></div>
    <p class="small">${report.possible === 0 ? 'A score needs at least one measured check.' : `${n(report.earned)} of ${n(report.possible)} measured points earned.`}</p>`;
}

function priorityBlock(report) {
  if (!report.priorities.length) return '';
  return `<section class="block"><h2>What to work on first</h2><ol class="findings">${report.priorities.slice(0, 3).map(check =>
    `<li><h3>${esc(check.label)}</h3><p>${esc(check.finding)}</p>${check.action ? `<p class="action"><strong>Next step.</strong> ${esc(check.action)}</p>` : ''}${sourceLinks(report, check.sourceIds)}</li>`).join('')}</ol></section>`;
}

function catScore(cat) {
  return cat.score == null ? 'Unscored' : `${n(cat.earned)} / ${n(cat.possible)} pts`;
}

function categoryTable(report) {
  return `<section class="block"><h2>Where the score comes from</h2><p class="rule-note">Each measured point counts toward the score. A check with missing evidence contributes neither earned nor possible points.</p>
    <div class="tablebox"><table class="matrix"><thead><tr><th scope="col">Area</th><th scope="col">Earned / measured</th><th scope="col">Checks scored</th></tr></thead><tbody>${report.categories.map(cat =>
      `<tr><th scope="row"><a href="#${esc(anchor(cat.id))}">${esc(cat.label)}</a></th><td>${esc(catScore(cat))}</td><td>${cat.measuredCount} of ${cat.checkCount}</td></tr>`).join('')}</tbody></table></div></section>`;
}

function ledger(report) {
  return `<section class="block"><h2>Checks and evidence</h2>${report.categories.map(cat => {
    const checks = report.checks.filter(check => check.category === cat.id);
    return `<div class="section-head" id="${esc(anchor(cat.id))}"><h3>${esc(cat.label)}</h3><span class="meta">${esc(catScore(cat))}</span></div>
    ${checks.map(check => `<div class="checkrow"><div><strong>${esc(check.label)}</strong><p class="status ${esc(check.status)}">${esc(statusNames[check.status])}${check.points == null ? '' : ` · ${n(check.points)} / ${n(check.weight)} pts`}</p></div>
    <div><p class="finding">${esc(check.finding)}</p>${check.rule ? `<p class="meta">${esc(check.rule)}</p>` : ''}${sourceLinks(report, check.sourceIds)}</div></div>`).join('')}`;
  }).join('')}</section>`;
}

function protectPanel(track) {
  return track === 'both' ? `<aside class="block protect"><h2>Protect your business</h2><p>See how your team can handle requests from outside AI agents for bookings, payments and customer data.</p><div class="actions"><a class="button" href="${protectURL}">Request a Protect demo</a></div></aside>` : '';
}

function previewFindings(report, approvedIds) {
  const sources = new Map(report.sources.map(s => [s.id, s]));
  const safe = [...report.priorities, ...report.checks.filter(c => c.status === 'pass')].filter(c =>
    c.sourceIds.length && c.sourceIds.every(id => approvedIds.has(id) && publicKinds.has(sources.get(id)?.kind)));
  if (!safe.length) return '<section class="block"><h2>Public findings</h2><p>No measured finding has a source cleared for this preview.</p></section>';
  return `<section class="block"><h2>What the records show</h2><ul class="findings">${safe.slice(0, 2).map(c =>
    `<li><h3>${esc(c.label)}</h3><p>${esc(c.finding)}</p><p class="meta">${c.sourceIds.map(id => {
      const s = sources.get(id);
      return esc(s.title) + ' · ' + esc(s.observedAt);
    }).join('<br>')}</p></li>`).join('')}</ul></section>`;
}

export function renderReport(report, { teaser = false, teaserId, track = 'grow', records = new Map(), approvedForPreview = new Set() } = {}) {
  const business = report.business;
  const title = teaser ? teaserTitle(report) : `${business.name} · Growth scorecard · jason.report`;
  const marker = teaser && teaserId && report.score !== null
    ? `<meta name="sg-grow-preview" content="${esc(business.host)}|${esc(teaserId)}|${report.score}/100">` : '';
  const hero = `<div class="hero"><p class="eyebrow">Growth scorecard${teaser ? ' preview' : ''}</p><h1>${esc(business.name)}</h1><p class="dek subject">${esc(business.trade)} · ${esc(business.market)}</p>
    <p class="meta subject">${esc(business.host)} · ${esc(dataLabel(report))} · ${esc(period(report))}</p></div>`;
  const summary = `<section class="block card"><p class="eyebrow">Growth score</p>${scoreSummary(report)}</section>`;
  if (teaser) {
    // Public teaser never includes raw evidence, private paths, job ID, or full-report links.
    return page(title, 'Growth preview', hero + summary + previewFindings(report, approvedForPreview) + `<section class="block"><h2>What was measured</h2><p class="rule-note">The score uses the checks with evidence. Each remaining check stays unscored.</p><table class="matrix"><thead><tr><th scope="col">Area</th><th scope="col">Checks scored</th></tr></thead><tbody>${report.categories.map(cat => `<tr><th scope="row">${esc(cat.label)}</th><td>${cat.measuredCount} of ${cat.checkCount}</td></tr>`).join('')}</tbody></table></section>
    <section class="block"><h2>Review the full findings</h2><p>The reviewed full report includes the individual checks, supporting records and next steps.</p><div class="actions"><a class="button" href="https://serviceghost.ai/book">Request a report review</a></div></section>` + protectPanel(track), marker, track);
  }
  return page(title, 'Owner report', hero + summary + priorityBlock(report) + categoryTable(report) + ledger(report) +
    `<section class="block"><h2>Source records</h2>${sourceRecords(report, records, false)}</section>` + protectPanel(track), '', track);
}

function card(report) {
  const folder = businessSlug(report.business.host);
  const first = report.priorities[0];
  return `<article class="card"><div class="eyebrow">${esc(report.business.market)}</div><h2 class="subject">${esc(report.business.name)}</h2><p class="meta">${esc(report.business.trade)} · ${esc(report.business.host)}</p>
    ${scoreSummary(report)}<p class="meta">${esc(dataLabel(report))} · ${esc(period(report))}</p>
    ${first ? `<div class="takeaway"><h3>${esc(first.label)}</h3><p>${esc(first.finding)}</p>${first.action ? `<p class="small"><strong>Next step.</strong> ${esc(first.action)}</p>` : ''}${sourceLinks(report, first.sourceIds, folder + '/')}</div>` : ''}
    <a class="goto" href="${esc(folder)}/${esc(folder)}-full.html">Read the owner report&nbsp;↗</a></article>`;
}

function pairedChecks(reports) {
  return `<section class="block allchecks"><h2>Compare the individual checks</h2>${reports[0].categories.map(cat =>
    `<details><summary>${esc(cat.label)}</summary><div class="tablebox"><table class="matrix"><thead><tr><th scope="col">Check</th>
    ${reports.map(r => `<th scope="col">${esc(r.business.name)}</th>`).join('')}</tr></thead><tbody>
    ${reports[0].checks.filter(c => c.category === cat.id).map(c => `<tr><th scope="row">${esc(c.label)}</th>${reports.map(r => {
      const own = r.checks.find(record => record.id === c.id);
      const score = own.points === null ? '' : ` · ${n(own.points)}/${n(own.weight)} pts`;
      return `<td><span class="status ${esc(own.status)}">${esc(statusNames[own.status])}${score}</span><p>${esc(own.finding)}</p>${sourceLinks(r, own.sourceIds, businessSlug(r.business.host) + '/')}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div></details>`).join('')}</section>`;
}

export function renderComparison(reports, { track = 'grow' } = {}) {
  const fixture = reports.some(r => r.mode === 'fixture');
  const title = reports.length === 1 ? 'Growth scorecard' : 'Growth scorecards side by side';
  const categories = reports[0].categories;
  return page(`${title} · jason.report`, 'Grow', `<div class="hero"><p class="eyebrow">${fixture ? 'Offline rehearsal' : 'Offline evidence review'}</p><h1>${title}</h1><p class="dek">Each business earns points from its own records. Missing evidence stays unscored.</p></div>
  <section class="block cards" aria-label="Business reports">${reports.map(card).join('')}</section>
  <section class="block"><h2>Coverage by area</h2><p class="rule-note">Compare the points earned with the points that could be checked for each business. A score based on fewer checks describes a narrower part of the business.</p><div class="tablebox"><table class="matrix"><thead><tr><th scope="col">Area</th>${reports.map(r => `<th scope="col">${esc(r.business.name)}</th>`).join('')}</tr></thead><tbody>
  ${categories.map(cat => `<tr><th scope="row">${esc(cat.label)}</th>${reports.map(r => {
      const own = r.categories.find(c => c.id === cat.id);
      const slug = businessSlug(r.business.host);
      return `<td><a href="${esc(slug)}/${esc(slug)}-full.html#${esc(anchor(cat.id))}">${esc(catScore(own))}</a><span class="minor">${own.measuredCount} of ${own.checkCount} checks</span></td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div></section>
  ${pairedChecks(reports)}<section class="block"><h2>How the score is calculated</h2><p>The report divides earned points by the possible points for measured checks, then rounds to a score out of 100. A documented gap can earn zero. A check without evidence has no points in the calculation.</p></section>${protectPanel(track)}`, '', track);
}

function sourceRecords(report, records, privateBundle) {
  return report.sources.map(source => {
    const record = records.get(source.id);
    if (!record) throw new Error('Missing verified source record');
    const safeForOwnerPage = record.publicForPreview === true && publicKinds.has(record.kind);
    const excerpt = safeForOwnerPage ? record.extract : record.observations;
    return `<article class="source-record" id="${esc(sourceAnchor(source.id))}"><p class="eyebrow">${esc(source.observedAt)}</p><h3>${esc(source.title)}</h3><p class="meta">${esc(source.kind)} · ${esc(source.host)}</p>
    <details><summary>${safeForOwnerPage ? 'Read the evidence extract' : 'Read the recorded measurements'}</summary><pre>${esc(JSON.stringify(excerpt, null, 2))}</pre>
    <p class="meta">Source record SHA-256</p><code class="digest">${esc(source.sha256)}</code>${privateBundle && safeForOwnerPage ? `<pre>${esc(JSON.stringify(record.provenance, null, 2))}</pre>` : ''}</details></article>`;
  }).join('') || '<p>No evidence records were supplied.</p>';
}

export function renderSources(report, records) {
  const slug = businessSlug(report.business.host);
  return page(`${report.business.name} · Evidence · jason.report`, 'Evidence records', `<div class="hero"><p class="eyebrow">${esc(dataLabel(report))}</p><h1>Source records</h1><p class="dek">${esc(report.business.name)} · ${esc(report.business.host)}</p><div class="actions"><a href="${esc(slug)}-full.html">Return to the report</a></div></div>
  <section class="block" aria-label="Evidence records">${sourceRecords(report, records, true)}</section>`);
}
