import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const ROOT = join(import.meta.dirname, '../..')

const SCAN_DIRS = [
  join(ROOT, 'app/(marketing)'),
  join(ROOT, 'components/marketing'),
  join(ROOT, 'lib/seo'),
  join(ROOT, 'lib/commerce'),
  join(ROOT, 'app/layout.tsx'),
  // The durable funnel's public surfaces: intake form, result display and
  // private actions, and the owner teaser / plan email copy.
  join(ROOT, 'components/assessment'),
  join(ROOT, 'lib/assessment/templates.ts'),
]

const EXCLUDE_RE =
  /\/(tools|work|ledger|vsl|dealone|roof-estimate)/

// The pSEO market data (lib/seo/pseo, #41/#42) exists to name one metro per
// /markets/[metro] page, so a metro there is the page's subject, not a geo leak
// on a nationwide core surface. It is exempt from the geography check only;
// every pricing and deposit invariant still scans it.
const GEO_EXEMPT_RE = /\/lib\/seo\/pseo\//

function walk(path: string, acc: string[] = []): string[] {
  const st = statSync(path)
  if (st.isFile()) {
    if (/\.(ts|tsx)$/.test(path) && !path.endsWith('.test.ts') && !EXCLUDE_RE.test(path)) acc.push(path)
    return acc
  }
  for (const name of readdirSync(path)) {
    if (name === 'node_modules') continue
    walk(join(path, name), acc)
  }
  return acc
}

function files(): string[] {
  const out: string[] = []
  for (const p of SCAN_DIRS) walk(p, out)
  return out
}

test('OFFER / MONEY names in JSX text keep their surrounding spaces', () => {
  // JSX drops whitespace that contains a newline between text and an
  // expression: "Start with a free\n{OFFER.scorecard.publicName}" renders as
  // "Start with a freeBusiness Leak Scorecard". Keep the space explicitly with
  // {' '} or put the expression on the same line as the text.
  const hits: string[] = []
  for (const file of files()) {
    if (!file.endsWith('.tsx')) continue
    const text = readFileSync(file, 'utf8')
    for (const re of [/[A-Za-z,;:]\n\s*\{(?:OFFER|MONEY)\./g, /\{(?:OFFER|MONEY)\.[\w.]+\}\n\s*[A-Za-z]/g]) {
      for (const match of text.matchAll(re)) {
        hits.push(`${file.replace(ROOT + '/', '')}:${text.slice(0, match.index).split('\n').length}`)
      }
    }
  }
  assert.deepEqual(hits, [], `JSX text joined to an OFFER/MONEY expression without a space:\n${hits.join('\n')}`)
})

test('no Tampa / San Francisco on core commercial surfaces', () => {
  const hits: string[] = []
  for (const file of files()) {
    if (GEO_EXEMPT_RE.test(file)) continue
    const text = readFileSync(file, 'utf8')
    if (/\bTampa\b/.test(text) || /San Francisco/.test(text)) hits.push(file.replace(ROOT + '/', ''))
  }
  assert.deepEqual(hits, [], `geo leaks:\n${hits.join('\n')}`)
})

// Not enforced in this branch: "Job Capture is not priced as $4,997 + $997" and
// "deposit copy uses the dollar amount, not 50% deposit". They came with
// 4d47e3b and forced live price wording changes on /pricing, /, /checkout and
// /job-capture that the founder has not approved (hard rule: no price copy
// changes without the founder). Main's wording stays; reinstate these with the
// approved copy in a separate PR.

test('Grow Moringa is not on homepage, the durable scorecard page, nav, or footer', () => {
  const guarded = [
    join(ROOT, 'app/(marketing)/page.tsx'),
    join(ROOT, 'components/marketing/nav.tsx'),
    join(ROOT, 'components/marketing/footer.tsx'),
  ]
  const hits: string[] = []
  for (const file of guarded) {
    const text = readFileSync(file, 'utf8')
    if (/Grow Moringa|Kendrick Henry/.test(text)) hits.push(file.replace(ROOT + '/', ''))
  }
  // /assessment: only the new durable page is guarded. Main's live legacy page
  // keeps its named case study (the only proof on the free-wedge page) until
  // the founder decides otherwise.
  const assessment = readFileSync(join(ROOT, 'app/(marketing)/assessment/page.tsx'), 'utf8')
  const durableStart = assessment.indexOf('function DurableAssessmentPage(')
  const durableEnd = assessment.indexOf('function LegacyAssessmentPage(')
  assert.ok(durableStart >= 0 && durableEnd > durableStart, 'durable and legacy /assessment pages are found')
  if (/Grow Moringa|Kendrick Henry/.test(assessment.slice(durableStart, durableEnd))) hits.push('app/(marketing)/assessment/page.tsx (DurableAssessmentPage)')
  assert.deepEqual(hits, [], `off-ICP proof on conversion path:\n${hits.join('\n')}`)
})

test('the free wedge is named from OFFER.scorecard, never the old "Job Leak" name', () => {
  // Founder decision D1: "Business Leak Scorecard" (teaser) and "Growth
  // Assessment" (free call). Out of scope, on purpose: the operator-written
  // prospect scorecards (/scorecard/*, /aptspeed-*) that Path A emails; they
  // stay as they are until the founder decides otherwise.
  const pathA = /\/app\/\(marketing\)\/(scorecard|aptspeed-[a-z]+)\//
  const extra = [
    join(ROOT, 'app/opengraph-image.alt.txt'),
    join(ROOT, 'app/twitter-image.alt.txt'),
    join(ROOT, 'public/llms.txt'),
    join(ROOT, 'lib/og/outward-og-card.tsx'),
    join(ROOT, 'lib/email/templates.ts'),
    join(ROOT, 'app/(dashboard)/dashboard/prospects/demo/page.tsx'),
    ...readdirSync(join(ROOT, 'public/brand')).filter((name) => name.endsWith('.svg')).map((name) => join(ROOT, 'public/brand', name)),
  ]
  const hits: string[] = []
  for (const file of [...files().filter((f) => !pathA.test(f)), ...extra]) {
    const text = readFileSync(file, 'utf8')
      // The Path A "ready" email template is kept as-is (see above).
      .replace(/export function generateScorecardReadyEmail[\s\S]*?\n}\n/, '')
    if (/Job Leak (Scorecard|Assessment)/.test(text)) hits.push(file.replace(ROOT + '/', ''))
  }
  assert.deepEqual(hits, [], `old wedge name on public surfaces:\n${hits.join('\n')}`)
})
