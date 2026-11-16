import {
  BOOK_URL,
  BOOKING_IFRAME_SRC,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  CTA_BUTTON,
  CTA_LABEL,
  PREPARED_BY,
} from './constants'
import { measuredLabel } from './copy'
import { esc, normalizeHex, renderV3Html } from './html'
import { V3_STYLES } from './styles'
import type { ScorecardTeaser, V3ReportPayload } from './types'

export function buildTeaser(report: V3ReportPayload): ScorecardTeaser {
  const m = measuredLabel(report.result.scores)
  return {
    score: report.result.scores.total,
    grade: report.result.scores.grade,
    earned: m.earned,
    measuredMax: m.max,
    primaryLeak: report.verdict,
    findings: report.findings.slice(0, 3).map((f) => f.title),
    bookingUrl: BOOK_URL,
    teaserPath: `/scorecard/${report.leadId}/teaser`,
    businessName: report.businessName,
    websiteLabel: report.websiteLabel,
  }
}

export function teaserAbsoluteUrl(appUrl: string, leadId: string): string {
  return `${appUrl.replace(/\/$/, '')}/scorecard/${leadId}/teaser`
}

export function renderTeaserHtml(report: V3ReportPayload): string {
  const teaser = buildTeaser(report)
  const brand = normalizeHex(report.brandColor)
  const locked = ['AI answers in full', 'Maps 5x5 grid', 'Google profile line by line', 'Directory table', 'Speed report']
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(report.businessName)} · Job Leak Scorecard teaser · Service Ghost</title>
<meta name="robots" content="noindex, nofollow">
<style>${V3_STYLES}
:root{--brand:${brand};--brand-text:${brand};}
.lock{filter:blur(7px);user-select:none;pointer-events:none;opacity:.55}
.lockwrap{position:relative}
.lockcta{position:absolute;inset:24px;display:flex;align-items:center;justify-content:center;z-index:2}
.lockcard{background:#fff;border:1px solid var(--line);border-radius:12px;padding:22px 24px;max-width:420px;text-align:center;box-shadow:var(--shadow)}
</style>
</head>
<body class="va">
<header class="topbar" id="topbar">
  <div class="tb-l"><span class="tb-name">${esc(report.businessName)}</span></div>
  <div class="tb-r"><span class="byline">${esc(PREPARED_BY)}</span><a class="btn" href="${BOOK_URL}" target="_blank" rel="noopener">${esc(CTA_LABEL)}</a></div>
</header>
<main style="max-width:880px;margin:24px auto;padding:0 16px 80px">
  <section class="cover" id="overview">
    <div class="cover-band"></div>
    <div class="cover-in">
      <div class="cover-top">
        <div class="who"><div>
          <div class="cover-name"><mark class="you">${esc(report.businessName)}</mark></div>
          <div class="cover-meta mono">${esc(report.websiteLabel)} · Teaser · ${esc(report.capturedAt)}</div>
        </div></div>
        <div class="cover-score mono"><b>${teaser.score}</b>/100<br><span>${teaser.earned} of ${teaser.measuredMax} pts measured</span></div>
      </div>
      <h1>${esc(report.verdict)}</h1>
      <p class="cdesc">Your free scorecard is below. The full report has more findings and evidence and is available for $97.</p>
    </div>
  </section>
  <section class="card" id="fix">
    <header class="chead"><h2>Fix these first</h2><span class="sp"></span></header>
    <div class="cbody">
      <ol class="findings">
        ${report.findings.slice(0, 3).map((f, i) => `<li class="finding"><span class="fnum">${i + 1}</span><div class="ftxt"><h3>${esc(f.title)}</h3><p>${esc(f.fact)}</p><p class="why">${esc(f.why)}</p></div></li>`).join('')}
      </ol>
    </div>
  </section>
  <div class="lockwrap">
    <div class="lockcta">
      <div class="lockcard">
        <h2>See the rest of your report</h2>
        <p>${locked.map(esc).join(', ')}, and the full receipts.</p>
        <p><a class="btn" href="/scorecard/${esc(encodeURIComponent(report.leadId))}/v3#unlock">See the full report option: $97</a></p>
        <p><a href="${BOOK_URL}" target="_blank" rel="noopener noreferrer">Want help? Book an optional 15-minute call</a>.</p>
        <p class="contact">Rather talk now? Call <a class="link" href="tel:${CONTACT_PHONE_E164}">${CONTACT_PHONE_DISPLAY}</a> or <a class="link" href="sms:${CONTACT_PHONE_E164}">text Jason</a>.</p>
      </div>
    </div>
    <div class="lock">${lockedSectionsPlaceholder()}</div>
  </div>
  ${bookBlock()}
</main>
</body>
</html>`
}

function lockedSectionsPlaceholder(): string {
  return `<section class="card"><header class="chead"><h2>AI search visibility</h2></header><div class="cbody"><p>Hidden until the walkthrough. This is blurred chrome only.</p></div></section>
<section class="card"><header class="chead"><h2>Local visibility</h2></header><div class="cbody"><p>Map grid and competitor cards sit here on the full report.</p></div></section>`
}

function bookBlock(): string {
  return `<section class="card book" id="book"><div class="bk-l"><div class="face"><span>JR</span></div><div><h2>${esc(CTA_LABEL)}</h2><p>Jason Rashidnia, Service Ghost walks you through this scorecard: what each finding means and what to fix first. No pitch deck, no price list.</p><p class="contact">Rather talk now? Call <a class="link" href="tel:${CONTACT_PHONE_E164}">${CONTACT_PHONE_DISPLAY}</a> or <a class="link" href="sms:${CONTACT_PHONE_E164}">text Jason</a>.</p><a class="btn" href="${BOOK_URL}" target="_blank" rel="noopener noreferrer">${esc(CTA_BUTTON)}</a></div></div><div class="cal"><div class="cal-h mono">Service Ghost calendar · 15 min walkthrough</div><iframe src="${BOOKING_IFRAME_SRC}" title="Launch Call calendar" style="width:100%;height:640px;border:0" loading="lazy"></iframe></div></section>`
}

/** Used by tests: the full 3.0 HTML is generated, then the teaser is a subset. */
export function renderFullAndTeaser(report: V3ReportPayload): { full: string; teaser: string } {
  return { full: renderV3Html(report), teaser: renderTeaserHtml(report) }
}
