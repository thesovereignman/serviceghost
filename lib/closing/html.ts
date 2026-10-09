import { EVENT } from '@/lib/analytics/events'
import { injectPosthogSnippet, scorecardSnippetOptions } from '@/lib/analytics/html-snippet'
import {
  BOOKING_IFRAME_SRC,
  CATEGORY_NAV,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  PREPARED_BY,
} from '@/lib/scorecard/autoflow/constants'
import { measuredLabel } from '@/lib/scorecard/autoflow/copy'
import { esc, renderV3Html } from '@/lib/scorecard/autoflow/html'
import { V3_STYLES } from '@/lib/scorecard/autoflow/styles'
import type { V3Finding, V3ReportPayload } from '@/lib/scorecard/autoflow/types'
import {
  CALL_BUCKETS,
  CLOSING_CTA_HEADLINE,
  CLOSING_ESTIMATE_PENDING,
  CLOSING_QUALIFY_HINT,
  CLOSING_QUALIFY_TITLE,
  CLOSING_UNLOCK_LINK_LABEL,
  CLOSING_VARIANT_FREE,
  CLOSING_WALKTHROUGH_STEPS,
  SPEND_BUCKETS,
  STORYBRAND_SLOTS,
  TRADE_OPTIONS,
  ctaSubline,
  type ClosingVariant,
} from './copy'
import { estimateLeakDollars, type QualifyAnswers } from './dollar-formulas'
import { isUnlockLinkEnabled } from './enabled'
import { closingClientScript } from './script'
import { CLOSING_STYLES } from './styles'
import { withStripeClientFields } from './variant'

export type ClosingLeadContact = {
  firstName?: string | null
  email?: string | null
  phone?: string | null
}

export type ClosingRenderOptions = {
  unlocked?: boolean
  answers?: QualifyAnswers | null
  lead?: ClosingLeadContact
  variant?: ClosingVariant
  stripeReportLink?: string | null
  stripeCallLink?: string | null
  scorecardPath?: string
}

type Pill = {
  id: string
  label: string
  short: string
  earned: number
  max: number
  band: 'red' | 'amber' | 'green' | 'gray'
}

export function renderClosingFlowHtml(report: V3ReportPayload, options: ClosingRenderOptions = {}): string {
  const scores = report.result.scores
  const m = measuredLabel(scores)
  const brand = normalizeHex(report.brandColor)
  const variant = options.variant ?? CLOSING_VARIANT_FREE
  const unlocked = options.unlocked === true
  const estimate = estimateLeakDollars(options.answers)
  const pills: Pill[] = CATEGORY_NAV.map((c) => {
    const cat = scores.details[c.key]
    const earned = cat?.score ?? 0
    const max = cat?.measuredMax ?? 0
    return { ...c, earned, max, band: band(earned, max) }
  })
  const showUnlock =
    isUnlockLinkEnabled() && Boolean(options.stripeReportLink)
  const unlockHref = showUnlock
    ? withStripeClientFields(options.stripeReportLink!, {
        leadId: report.leadId,
        email: options.lead?.email,
      })
    : ''

  const original = unlocked ? extractOriginalSections(renderV3Html(report)) : {}
  const top3 = report.findings.slice(0, 3)
  const restFindings = report.findings.slice(3)

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(report.businessName)} · Digital presence scorecard · Service Ghost</title>
<meta name="robots" content="noindex, nofollow">
<meta property="og:title" content="${esc(report.businessName)}: your digital presence scorecard">
<meta property="og:description" content="${esc(report.verdict)}">
<style>${V3_STYLES}
${CLOSING_STYLES}
:root{--brand:${brand};--brand-text:${brand};}
</style>
</head>
<body class="va sg-closing" data-closing="1">
<header class="tb topbar" id="topbar">
  <div class="tb-in">
    ${logoImg(report)}
    <div class="tb-t"><b>${esc(report.businessName)}</b><span>${esc(PREPARED_BY)}</span></div>
    ${ctaButton('topbar', variant)}
  </div>
</header>
<nav class="chips" aria-label="Sections">
  <a href="#summary">Summary</a>
  <a href="#leaks">Leaks</a>
  <a href="#plan">Plan</a>
  <a href="#research">Research</a>
  <a href="#book">Book</a>
</nav>
<div class="prog" aria-hidden="true"><i id="prog"></i></div>
<main class="closing-main">
${summaryBlock(report, m, top3, estimate, variant, showUnlock, unlockHref)}
${planBlock(report, variant)}
${unlocked ? unlockedRest(report, restFindings, pills, original, variant) : lockedRest(restFindings, pills, variant)}
${bookBlock(variant)}
${appendix(report, m)}
</main>
<footer class="foot">
  <p>${esc(PREPARED_BY)} · Report ${esc(report.leadId.slice(0, 8))} · Measured ${esc(report.measuredAtLabel)}</p>
</footer>
${dock(variant)}
${qualifySheet(report, options.lead)}
${closingClientScript({
    leadId: report.leadId,
    prospectId: report.leadId,
    defaultVariant: variant,
    qualifyUrl: '/api/closing/qualify',
  })}
</body>
</html>`

  return injectPosthogSnippet(
    html,
    scorecardSnippetOptions({
      leadId: report.leadId,
      event: EVENT.report_viewed,
      properties: {
        lead_id: report.leadId,
        paid: unlocked,
        variant,
      },
    })
  )
}

function ctaButton(placement: string, variant: ClosingVariant, extraClass = ''): string {
  return `<button type="button" class="btn js-qualify tb-cta ${extraClass}" data-cta-id="closing_${placement}" data-cta-view data-placement="${esc(placement)}">${esc(CLOSING_CTA_HEADLINE)}</button>
<p class="cta-sub" data-cta-sub>${esc(ctaSubline(variant))}</p>`
}

function ctaBlock(placement: string, variant: ClosingVariant, unlockHref: string): string {
  return `<div class="cta-block">
  ${ctaButton(placement, variant)}
  ${unlockHref ? `<a class="unlock" data-unlock data-cta-id="unlock_report" data-placement="${esc(placement)}" href="${esc(unlockHref)}" target="_blank" rel="noopener">${esc(CLOSING_UNLOCK_LINK_LABEL)}</a>` : ''}
</div>`
}

function summaryBlock(
  report: V3ReportPayload,
  m: { earned: number; max: number },
  top3: V3Finding[],
  estimate: { label: string; footnote: string | null },
  variant: ClosingVariant,
  showUnlock: boolean,
  unlockHref: string
): string {
  return `<section class="hero-sum cover" id="summary">
  <div class="cover-in">
    <div class="sc">
      <div class="sc-n"><span class="big">${report.result.scores.total}</span><span class="of">/100</span></div>
      <div class="sc-m"><b>${m.earned} of ${m.max} measured</b><br>${esc(report.businessName)}</div>
    </div>
    <h1>${esc(report.verdict)}</h1>
    <p class="jason-slot" data-slot="controlling-idea">${esc(STORYBRAND_SLOTS.controllingIdea)}</p>
    <p class="jason-slot" data-slot="feeling-line">${esc(STORYBRAND_SLOTS.feelingLine)}</p>
    <ol class="leaks" id="leaks">
      ${top3
        .map(
          (f, i) => `<li>
        <span class="ln">${i + 1}</span>
        <div>
          <b>${esc(f.title)}</b>
          <span>${esc(f.fact)}</span>
          <span class="est">${esc(estimate.label)}</span>
        </div>
      </li>`
        )
        .join('')}
    </ol>
    ${estimate.footnote ? `<p class="est-fn">${esc(estimate.footnote)}</p>` : estimate.label === CLOSING_ESTIMATE_PENDING ? `<p class="est-fn">${esc(CLOSING_ESTIMATE_PENDING)} uses your own monthly calls and lead spend. No dollar figure is shown until those answers exist and Jason approves the formula.</p>` : ''}
    ${ctaBlock('summary', variant, showUnlock ? unlockHref : '')}
  </div>
</section>`
}

function planBlock(report: V3ReportPayload, variant: ClosingVariant): string {
  return `<section class="blk card" id="plan">
  <h2>What we'd fix first</h2>
  <p class="lede">Three steps, in this order, from this report. Nothing invented.</p>
  <ol class="steps2">
    ${report.plan
      .map(
        (s, i) => `<li><span class="ln">${i + 1}</span><div><b>${esc(s.title)}</b><span>${esc(s.body)}</span></div></li>`
      )
      .join('')}
  </ol>
  <h3 class="how">How the walkthrough works</h3>
  <ol class="steps2 small">
    ${CLOSING_WALKTHROUGH_STEPS.map((s, i) => {
      if (i === 0) {
        return `<li><span class="ln">1</span><div><b>${esc(s.title)}</b><span>${esc(s.body)}</span>${ctaButton('plan', variant, 'a-cta')}</div></li>`
      }
      return `<li><span class="ln">${i + 1}</span><div><b>${esc(s.title)}</b><span>${esc(s.body)}</span></div></li>`
    }).join('')}
  </ol>
  <p class="jason-slot" data-slot="success-picture">${esc(STORYBRAND_SLOTS.successPicture)}</p>
</section>`
}

function lockedRest(rest: V3Finding[], pills: Pill[], variant: ClosingVariant): string {
  return `<div class="lockwrap" id="research">
  <div class="lockcta">
    <div class="lockcard">
      <h2>The rest of the report stays with Jason</h2>
      <p>Research areas, remaining leaks, and the receipts stay locked until the walkthrough.</p>
      ${ctaButton('lock', variant)}
    </div>
  </div>
  <div class="lock" aria-hidden="true">
    ${rest.length ? `<ol class="leaks">${rest.map((f, i) => `<li><span class="ln">${i + 4}</span><div><b>${esc(f.title)}</b><span>${esc(f.fact)}</span></div></li>`).join('')}</ol>` : ''}
    <div class="areas">
      ${pills
        .map(
          (p) => `<div class="area"><div class="a-top"><span class="a-name">${esc(p.label)}</span><span class="score s-${p.band}">${p.earned}/${p.max}</span></div></div>`
        )
        .join('')}
    </div>
  </div>
</div>`
}

function unlockedRest(
  report: V3ReportPayload,
  rest: V3Finding[],
  pills: Pill[],
  original: Record<string, string>,
  variant: ClosingVariant
): string {
  return `<section class="blk" id="research">
  <h2>Research</h2>
  ${rest.length ? `<ol class="leaks">${rest.map((f, i) => `<li><span class="ln">${i + 4}</span><div><b>${esc(f.title)}</b><span>${esc(f.fact)}</span></div></li>`).join('')}</ol>` : ''}
  <div class="areas">
    ${pills.map((p) => areaAccordion(report, p, original[p.id] ?? '', variant)).join('')}
  </div>
</section>`
}

function areaAccordion(
  report: V3ReportPayload,
  pill: Pill,
  evidenceHtml: string,
  variant: ClosingVariant
): string {
  const checks = report.result.scores.details[categoryKey(pill.id)]?.checks ?? []
  const chips = checks
    .slice(0, 6)
    .map((c) => {
      const kind = c.status === 'pass' ? 'ok' : c.status === 'warn' ? 'w' : c.status === 'n/a' ? 'n' : 'x'
      const mark = c.status === 'pass' ? '✓' : c.status === 'warn' ? '!' : c.status === 'n/a' ? '-' : '✕'
      return `<li class="ck ck-${kind}"><span class="ci">${mark}</span><span>${esc(c.name)}</span></li>`
    })
    .join('')
  return `<details class="area" id="${esc(pill.id)}">
  <summary>
    <div class="a-top"><span class="a-name">${esc(pill.label)}</span><span class="score s-${pill.band}">${pill.earned}/${pill.max}</span><span class="chev" aria-hidden="true"></span></div>
    <span class="a-verdict">${esc(areaVerdict(report, pill.id))}</span>
  </summary>
  <div class="a-body">
    <ul class="cks">${chips}</ul>
    <details class="evid"><summary>See the evidence</summary><div class="ev">${evidenceHtml}</div></details>
    ${ctaButton('research', variant, 'a-cta')}
  </div>
</details>`
}

function categoryKey(id: string): string {
  return CATEGORY_NAV.find((c) => c.id === id)?.key ?? id
}

function areaVerdict(report: V3ReportPayload, id: string): string {
  if (id === 'ai') {
    const buyer = report.ai.filter((a) => a.kind === 'buyer' && a.checked)
    const named = buyer.filter((a) => a.mentioned).length
    return `${named} of ${buyer.length || 0} buyer questions named ${report.businessName}.`
  }
  if (id === 'local') {
    const kw = report.mapsGrid.keywords[0]
    if (!kw) return 'Maps grid not checked yet.'
    return `In the top 20 at ${kw.foundPoints} of ${kw.points} map points.`
  }
  if (id === 'capture') {
    return report.site?.hasTelLink
      ? 'A tap-to-call link was found on the page we fetched.'
      : 'No tap-to-call link on the page we fetched.'
  }
  if (id === 'gbp') {
    return report.gbp.exists
      ? `A Google Business Profile${report.gbp.claimed ? ' that is claimed' : ''} was found.`
      : 'No Google Business Profile found.'
  }
  if (id === 'reviews') {
    const rc = report.result.findings.reviewCount.value
    return `${rc.count} Google reviews on the listing we found.`
  }
  if (id === 'website') {
    return report.result.findings.sslValid.value
      ? 'The site opens over HTTPS.'
      : 'Could not confirm a valid certificate.'
  }
  if (id === 'footprint') {
    const found = report.directories.filter((d) => d.status === 'found').length
    return `${found} of ${report.directories.length} directories found in search.`
  }
  const tracking = report.result.findings.tracking.value
  return tracking && tracking.length
    ? `Tracking found: ${tracking.join(', ')}.`
    : 'No visitor tracking found in the homepage HTML.'
}

function bookBlock(variant: ClosingVariant): string {
  return `<section class="card book blk" id="book">
  <div class="who2">
    <div class="face2 face"><span>JU</span></div>
    <div>
      <h2>${esc(CLOSING_CTA_HEADLINE)}</h2>
      <p>Jason Ultraman, Service Ghost walks you through this scorecard: what each finding means and what to fix first. No pitch deck, no price list.</p>
      <p class="cta-sub" data-cta-sub>${esc(ctaSubline(variant))}</p>
      <p class="contact">Rather talk now? Call <a class="link" href="tel:${CONTACT_PHONE_E164}">${CONTACT_PHONE_DISPLAY}</a> or <a class="link" href="sms:${CONTACT_PHONE_E164}">text Jason</a>.</p>
      ${ctaButton('book', variant)}
    </div>
  </div>
  <div class="calwrap"><div class="cal"><div class="cal-h mono">Service Ghost calendar · 15 min walkthrough</div>
  <iframe src="${BOOKING_IFRAME_SRC}" title="Launch Call calendar" style="width:100%;height:640px;border:0" loading="lazy"></iframe></div></div>
</section>`
}

function appendix(r: V3ReportPayload, m: { earned: number; max: number }): string {
  return `<section class="card appendix" id="appendix"><details><summary><h2>How we measured, and what we didn't check</h2></summary>
  <p>Measured ${esc(r.measuredAtLabel)} from public sources: Google Maps and Search results, a Google Business Profile lookup, your website (${esc(r.websiteLabel)}) and your public DNS.${r.sampleArea ? ` Your site doesn't name a city, so local searches used a sample area centred on ${esc(r.mapsGrid.centerLabel)}.` : ''} We didn't submit any forms, start a chat or call you. Anything "not checked yet" is left out of your score instead of counted against you.</p>
  <p class="receipt">DataForSEO spend this run: $${r.costUsd.toFixed(3)}. Score ${r.result.scores.total}/100 from ${m.earned} of ${m.max} measured points. Google and the Google logo are trademarks of Google LLC.</p>
  </details></section>`
}

function dock(variant: ClosingVariant): string {
  return `<div class="dock" id="dock">
  ${ctaButton('dock', variant, 'dk-main')}
  <a class="dk-ic" href="tel:${CONTACT_PHONE_E164}" aria-label="Call Jason">☎</a>
  <a class="dk-ic" href="sms:${CONTACT_PHONE_E164}" aria-label="Text Jason">✉</a>
</div>`
}

function qualifySheet(report: V3ReportPayload, lead?: ClosingLeadContact): string {
  const callOpts = CALL_BUCKETS.map((o) => `<option value="${o.value}">${esc(o.label)}</option>`).join('')
  const spendOpts = SPEND_BUCKETS.map((o) => `<option value="${o.value}">${esc(o.label)}</option>`).join('')
  const guessedTrade =
    TRADE_OPTIONS.some((o) => o.value === report.trade)
      ? report.trade
      : report.trade === 'plumber'
        ? 'plumbing'
        : ''
  const tradeOptsSelected = TRADE_OPTIONS.map(
    (o) =>
      `<option value="${o.value}"${o.value === guessedTrade ? ' selected' : ''}>${esc(o.label)}</option>`
  ).join('')
  return `<div class="sheet" id="qualify" hidden>
  <form class="sheet-card" id="qualify-form" data-first-name="${esc(lead?.firstName ?? '')}" data-email="${esc(lead?.email ?? '')}" data-phone="${esc(lead?.phone ?? '')}">
    <h2>${esc(CLOSING_QUALIFY_TITLE)}</h2>
    <p>${esc(CLOSING_QUALIFY_HINT)}</p>
    <label for="q-trade">Trade</label>
    <select id="q-trade" name="trade" required>
      <option value="">Select one</option>
      ${tradeOptsSelected}
    </select>
    <label for="q-calls">Monthly inbound calls</label>
    <select id="q-calls" name="monthlyInboundCalls" required>
      <option value="">Select one</option>
      ${callOpts}
    </select>
    <label for="q-spend">Monthly lead spend</label>
    <select id="q-spend" name="monthlyLeadSpend" required>
      <option value="">Select one</option>
      ${spendOpts}
    </select>
    <p class="err" id="qualify-err"></p>
    <button type="submit">${esc(CLOSING_CTA_HEADLINE)}</button>
    <button type="button" id="qualify-cancel" class="btn-o" style="width:100%;margin-top:8px;min-height:44px">Cancel</button>
  </form>
</div>`
}

function extractOriginalSections(fullHtml: string): Record<string, string> {
  const ids = CATEGORY_NAV.map((c) => c.id)
  const out: Record<string, string> = {}
  for (const id of ids) {
    const marker = `id="${id}"`
    const at = fullHtml.indexOf(marker)
    if (at < 0) continue
    const start = fullHtml.lastIndexOf('<section', at)
    if (start < 0) continue
    const rest = fullHtml.slice(start)
    const match = rest.match(/^<section[\s\S]*?<\/section>/)
    if (match) out[id] = match[0]
  }
  return out
}

function logoImg(r: V3ReportPayload): string {
  const src = r.site?.logoUrl
  if (src && /^https?:\/\//i.test(src)) {
    return `<img class="tb-logo" src="${esc(src)}" alt="${esc(r.businessName)} logo">`
  }
  return `<span class="face tb-logo" style="width:36px;height:36px;display:inline-grid;place-items:center;border-radius:8px;background:var(--brand);color:#fff;font:600 12px/1 var(--sans)">${esc(initials(r.businessName))}</span>`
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

function normalizeHex(color: string): string {
  const c = color.trim()
  if (/^#[0-9a-f]{3,8}$/i.test(c)) return c
  if (/^[0-9a-f]{3,8}$/i.test(c)) return `#${c}`
  return '#1F6A96'
}
