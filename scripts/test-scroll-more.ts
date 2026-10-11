#!/usr/bin/env tsx
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

process.env.DATABASE_URL = 'postgresql://mock'
process.env.APP_PASSWORD = 'mock'
process.env.SESSION_SECRET = 'mockmockmockmockmockmockmockmockmock'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:4000'
process.env.APIFY_TOKEN = 'mock'
process.env.APIFY_WEBHOOK_SECRET = 'mockmockmockmockmock'
process.env.CRON_SECRET = 'mockmockmockmockmockmock'
process.env.SCORECARD_AUTOFLOW_FIXTURE = 'true'

import { fixtureV3Report } from '../lib/scorecard/autoflow/fixture-report'
import { renderV3Html } from '../lib/scorecard/autoflow/html'

const OUT = '/opt/cursor/artifacts/scorecard-v3-locked4'
mkdirSync(OUT, { recursive: true })

const jasonJpg = readFileSync('/workspace/public/images/jason-headshot.jpg')
const jasonUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

let html = renderV3Html(fixtureV3Report(), { locked: false })

// Place sentinel after fix section
html = html.replace(
  /<\/section>(?=[\s\n]*<section[^>]*id="ai")/,
  '</section>\n<div id="leak3-sentinel"></div>'
)

html = html.replace('<body class="va">', '<body class="va scorecard-locked">')

const css = `<style>
.scorecard-locked .finding:nth-child(n+4),
.scorecard-locked section:not(#overview):not(#score):not(#fix) { position: relative; }
.scorecard-locked .finding:nth-child(n+4)::after,
.scorecard-locked section:not(#overview):not(#score):not(#fix)::after {
  content: ''; position: absolute; inset: 0;
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.9) 50%);
  pointer-events: none; z-index: 1;
}
.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2))::before {
  content: '🔒'; margin-right: 6px; opacity: 0.6;
}
.mobile-sticky-bar {
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 98;
  background: white; border-top: 1px solid #e0e0e0;
  padding: 12px 16px; box-shadow: 0 -2px 8px rgba(0,0,0,0.1); display: none;
}
@media (max-width: 768px) { .mobile-sticky-bar { display: block; }}
.mob-btn-1 {
  background: #1F6A96; color: white; padding: 12px; font-size: 15px; font-weight: 600;
  border-radius: 6px; text-decoration: none; display: block; margin-bottom: 6px;
}
.mob-btn-2 {
  color: #1F6A96; padding: 6px; font-size: 14px; font-weight: 600;
  text-decoration: underline; display: block;
}
.paywall-card-static {
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 99;
  background: white; border-top: 1px solid #e0e0e0;
  box-shadow: 0 -4px 16px rgba(0,0,0,0.15);
  max-height: 45vh; overflow-y: auto;
  opacity: 0; visibility: hidden; transform: translateY(100%);
  transition: all 0.3s;
}
.paywall-card-static.show {
  opacity: 1; visibility: visible; transform: translateY(0);
}
.pw-in {
  max-width: 960px; margin: 0 auto; padding: 24px 16px;
  display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center;
}
.pw-pic {
  width: 60px; height: 60px; border-radius: 50%;
  background: linear-gradient(135deg, #1F6A96, #2980b9); overflow: hidden;
}
.pw-pic img { width: 100%; height: 100%; object-fit: cover; }
.pw-txt h2 { margin: 0 0 6px; font-size: 19px; font-weight: 600; color: #1a1a1a; }
.pw-txt p { margin: 0; font-size: 14px; color: #4a4a4a; line-height: 1.4; }
.pw-btn1 {
  background: #1F6A96; color: white; padding: 13px 20px;
  font-size: 15px; font-weight: 600; border-radius: 7px;
  text-decoration: none; display: block; width: 100%; line-height: 1.3;
}
.pw-btn2 {
  color: #1F6A96; border: 2px solid #1F6A96; padding: 11px 20px;
  font-size: 14px; font-weight: 600; border-radius: 7px;
  text-decoration: none; display: block; width: 100%; background: white;
}
.cn { font-size: 12px; color: rgba(255,255,255,0.85); margin-top: 5px; }
</style>`

const markup = `<div class="mobile-sticky-bar">
  <a href="/api/scorecard/unlock?id=f" class="mob-btn-1">Unlock full report: $97</a>
  <a href="https://serviceghost.ai/book" class="mob-btn-2">Fix My Leaks</a>
</div>
<div class="paywall-card-static">
  <div class="pw-in">
    <div class="pw-pic"><img src="${jasonUri}" alt="Jason"></div>
    <div class="pw-txt">
      <h2>See what's costing you customers</h2>
      <p>Your full report shows AI rankings, Maps grid, speed scores, and competitor analysis.</p>
    </div>
    <a href="/api/scorecard/unlock?id=f" class="pw-btn1">
      Unlock the full report: $97
      <div class="cn">Credited toward Ghost System within 30 days</div>
    </a>
    <a href="https://serviceghost.ai/book" class="pw-btn2">Fix My Leaks: 15 minutes</a>
  </div>
</div>
<script>
(function() {
  const s = document.getElementById('leak3-sentinel'), c = document.querySelector('.paywall-card-static');
  if (s && c) {
    new IntersectionObserver((e) => {
      e.forEach((x) => { if (!x.isIntersecting && x.boundingClientRect.top < 0) c.classList.add('show'); });
    }, { threshold: 0 }).observe(s);
  }
})();
</script>`

html = html.replace('</head>', `${css}</head>`)
html = html.replace('</body>', `${markup}</body>`)

async function run() {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await p.setContent(html, { waitUntil: 'networkidle' })
  await p.waitForTimeout(3000)
  
  console.log('\\n=== TEST 1: scrollY=0 ===')
  const t1 = await p.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    const st = getComputedStyle(c)
    return { scrollY, vis: st.visibility, op: st.opacity, tr: st.transform, show: c.classList.contains('show') }
  })
  console.log(JSON.stringify(t1))
  console.log(t1.op === '0' ? '✓ Card hidden' : '✗ FAIL: card visible')
  
  console.log('\\n=== TEST 2: Leak 1 visible ===')
  await p.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await p.waitForTimeout(1200)
  const t2 = await p.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, op: getComputedStyle(c).opacity, show: c.classList.contains('show') }
  })
  console.log(JSON.stringify(t2))
  console.log(t2.op === '0' ? '✓ Card hidden' : '✗ FAIL')
  await p.screenshot({ path: join(OUT, 'locked-mobile-390-leaks.png') })
  console.log('✓ Screenshot: locked-mobile-390-leaks.png')
  
  console.log('\\n=== TEST 3: Scroll sentinel past top + 1000px ===')
  const scrollResult = await p.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (!s) return { error: 'No sentinel' }
    const before = s.getBoundingClientRect().top
    s.scrollIntoView({ block: 'start' })
    const after1 = s.getBoundingClientRect().top
    scrollBy(0, 1000)
    const after2 = s.getBoundingClientRect().top
    return { before, after1, after2, scrollY }
  })
  console.log('Scroll result:', scrollResult)
  await p.waitForTimeout(1500)
  
  const t3 = await p.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    const s = document.getElementById('leak3-sentinel')
    return {
      scrollY, op: getComputedStyle(c).opacity,
      show: c.classList.contains('show'),
      sTop: s?.getBoundingClientRect().top
    }
  })
  console.log(JSON.stringify(t3))
  console.log(t3.op === '1' ? '✓ Card visible' : '✗ FAIL: card not visible')
  await p.screenshot({ path: join(OUT, 'locked-mobile-390-card.png') })
  console.log('✓ Screenshot: locked-mobile-390-card.png')
  
  await b.close()
  
  const report = `
ASSERTION LOG:

Test 1 (scrollY=0):
${JSON.stringify(t1, null, 2)}
Result: ${t1.op === '0' ? 'PASS' : 'FAIL'} - Card hidden at page load

Test 2 (Leak 1 visible):
${JSON.stringify(t2, null, 2)}
Result: ${t2.op === '0' ? 'PASS' : 'FAIL'} - Card still hidden

Test 3 (Sentinel scrolled + 1000px):
Scroll positions: ${JSON.stringify(scrollResult, null, 2)}
${JSON.stringify(t3, null, 2)}
Result: ${t3.op === '1' ? 'PASS' : 'FAIL'} - Card visible after sentinel passes viewport top

Screenshots saved to: ${OUT}
- locked-mobile-390-leaks.png
- locked-mobile-390-card.png
`
  
  writeFileSync(join(OUT, 'assertions.txt'), report)
  console.log(`\\n${report}\\n`)
}

run().catch(console.error)
