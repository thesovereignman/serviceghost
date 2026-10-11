#!/usr/bin/env tsx
import { chromium } from 'playwright'
import { mkdirSync, statSync, readFileSync } from 'fs'
import { join } from 'path'

process.env.DATABASE_URL = 'postgresql://mock'
process.env.APP_PASSWORD = 'mock'
process.env.SESSION_SECRET = 'mockmockmockmockmockmockmockmockmock'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'
process.env.APIFY_TOKEN = 'mock'
process.env.APIFY_WEBHOOK_SECRET = 'mockmockmockmockmock'
process.env.CRON_SECRET = 'mockmockmockmockmockmock'
process.env.SCORECARD_AUTOFLOW_FIXTURE = 'true'

import { fixtureV3Report } from '../lib/scorecard/autoflow/fixture-report'
import { renderV3Html } from '../lib/scorecard/autoflow/html'

const OUT = '/opt/cursor/artifacts/scorecard-v3-locked5'
mkdirSync(OUT, { recursive: true })

const jasonJpg = readFileSync(join(process.cwd(), 'public/images/jason-headshot.jpg'))
const jasonUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

let html = renderV3Html(fixtureV3Report(), { locked: false })

// Inject sentinel + paywall (same as production route)
html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
html = html.replace(
  /<\/section>(?=[\s\n]*<section[^>]*id="ai")/,
  '</section>\n<div id="leak3-sentinel"></div>'
)

const styles = `<style>
.scorecard-locked .finding:nth-child(n+4),.scorecard-locked section:not(#overview):not(#score):not(#fix){position:relative}
.scorecard-locked .finding:nth-child(n+4)::after,.scorecard-locked section:not(#overview):not(#score):not(#fix)::after{content:"";position:absolute;inset:0;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);background:linear-gradient(to bottom,transparent 0%,rgba(255,255,255,0.9) 50%);pointer-events:none;z-index:1}
.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2))::before{content:"🔒";margin-right:6px;opacity:0.6}
.mobile-sticky-bar{position:fixed;bottom:0;left:0;right:0;z-index:98;background:white;border-top:1px solid #e0e0e0;padding:12px 16px;box-shadow:0 -2px 10px rgba(0,0,0,0.1);display:none}
@media (max-width:768px){.mobile-sticky-bar{display:block}}
.mobile-btn-primary{background:#1F6A96;color:white;padding:12px 20px;font-size:15px;font-weight:600;border-radius:6px;text-decoration:none;display:block;margin-bottom:8px}
.mobile-btn-secondary{color:#1F6A96;padding:8px;font-size:14px;font-weight:600;text-decoration:underline;display:block}
.paywall-card-static{position:fixed;bottom:0;left:0;right:0;z-index:99;background:white;border-top:1px solid #e0e0e0;box-shadow:0 -4px 20px rgba(0,0,0,0.1);max-height:45vh;overflow-y:auto;opacity:0;visibility:hidden;transform:translateY(100%);transition:all 0.3s}
.paywall-card-static.show{opacity:1;visibility:visible;transform:translateY(0)}
.paywall-inner{max-width:960px;margin:0 auto;padding:24px 16px;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}
.paywall-headshot{width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#1F6A96,#2980b9);overflow:hidden}
.paywall-headshot img{width:100%;height:100%;object-fit:cover}
.paywall-text h2{margin:0 0 8px;font-size:20px;font-weight:600;color:#1a1a1a}
.paywall-text p{margin:0;font-size:15px;color:#4a4a4a;line-height:1.5}
.btn-unlock{background:#1F6A96;color:white;padding:14px 24px;font-size:16px;font-weight:600;border-radius:8px;text-decoration:none;display:block;width:100%;line-height:1.3}
.btn-call{color:#1F6A96;border:2px solid #1F6A96;padding:12px 24px;font-size:15px;font-weight:600;border-radius:8px;text-decoration:none;display:block;width:100%;background:white}
.credit-note{font-size:13px;color:rgba(255,255,255,0.85);margin-top:6px;font-weight:400}
@media (max-width:390px){.paywall-inner{padding:20px 14px}.paywall-text h2{font-size:19px}.btn-unlock{font-size:15px;padding:13px 20px}}
</style>`

const markup = `
<div class="mobile-sticky-bar">
  <a href="#" class="mobile-btn-primary">Unlock full report: $97</a>
  <a href="https://serviceghost.ai/book" class="mobile-btn-secondary">Fix My Leaks</a>
</div>
<div class="paywall-card-static">
  <div class="paywall-inner">
    <div class="paywall-headshot"><img src="${jasonUri}" alt="Jason"></div>
    <div class="paywall-text">
      <h2>See what's costing you customers</h2>
      <p>Your full report shows AI rankings, Maps grid, speed scores, and competitor analysis.</p>
    </div>
    <a href="#" class="btn-unlock">
      Unlock the full report: $97
      <div class="credit-note">Credited toward Ghost System within 30 days</div>
    </a>
    <a href="https://serviceghost.ai/book" class="btn-call">Fix My Leaks: 15 minutes</a>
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

html = html.replace('</head>', `${styles}</head>`)
html = html.replace('</body>', `${markup}</body>`)

async function waitForReady(page: any) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => {
    return Promise.all(
      Array.from(document.images)
        .filter(img => !img.complete)
        .map(img => new Promise(resolve => { img.onload = img.onerror = resolve }))
    )
  })
  await page.waitForTimeout(2000)
}

async function run() {
  const browser = await chromium.launch()
  
  // Mobile 390px
  console.log('\n=== MOBILE 390px ===')
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await m.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(m)
  
  console.log('Step 1: scrollY=0')
  const m1 = await m.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(m1, m1.opacity === '0' ? '✓' : '✗')
  
  console.log('Step 2: Leak 1 visible')
  await m.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await m.waitForTimeout(1500)
  await waitForReady(m)
  const m2 = await m.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(m2, m2.opacity === '0' ? '✓' : '✗')
  await m.screenshot({ path: join(OUT, 'locked-mobile-390-leaks.png') })
  console.log('✓ locked-mobile-390-leaks.png')
  
  console.log('Step 3: Sentinel past')
  await m.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
  })
  await m.waitForTimeout(2000)
  await waitForReady(m)
  const m3 = await m.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(m3, m3.opacity === '1' ? '✓' : '✗')
  await m.screenshot({ path: join(OUT, 'locked-mobile-390-card.png') })
  console.log('✓ locked-mobile-390-card.png')
  await m.close()
  
  // Desktop 1440px
  console.log('\n=== DESKTOP 1440px ===')
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await d.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(d)
  
  console.log('Step 1: scrollY=0')
  const d1 = await d.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(d1, d1.opacity === '0' ? '✓' : '✗')
  
  console.log('Step 2: Leak 1 visible')
  await d.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await d.waitForTimeout(1500)
  await waitForReady(d)
  const d2 = await d.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(d2, d2.opacity === '0' ? '✓' : '✗')
  await d.screenshot({ path: join(OUT, 'locked-desktop-1440-fold.png') })
  console.log('✓ locked-desktop-1440-fold.png')
  
  console.log('Step 3: Sentinel past')
  await d.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
  })
  await d.waitForTimeout(2000)
  await waitForReady(d)
  const d3 = await d.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(d3, d3.opacity === '1' ? '✓' : '✗')
  await d.screenshot({ path: join(OUT, 'locked-desktop-1440-card.png') })
  console.log('✓ locked-desktop-1440-card.png')
  await d.close()
  await browser.close()
  
  console.log('\n=== Verification ===')
  const files = [
    'locked-mobile-390-leaks.png',
    'locked-mobile-390-card.png',
    'locked-desktop-1440-fold.png',
    'locked-desktop-1440-card.png'
  ]
  
  for (const f of files) {
    const p = join(OUT, f)
    const st = statSync(p)
    const kb = (st.size / 1024).toFixed(1)
    const ok = st.size > 100 * 1024
    console.log(`${f}: ${kb} KB ${ok ? '✓' : '✗ <100KB'}`)
  }
  
  const mobLeaks = readFileSync(join(OUT, 'locked-mobile-390-leaks.png'))
  const mobCard = readFileSync(join(OUT, 'locked-mobile-390-card.png'))
  const deskFold = readFileSync(join(OUT, 'locked-desktop-1440-fold.png'))
  const deskCard = readFileSync(join(OUT, 'locked-desktop-1440-card.png'))
  
  console.log('\nIdentical check:')
  console.log(`Mobile pair: ${mobLeaks.equals(mobCard) ? '✗ IDENTICAL' : '✓ Different'}`)
  console.log(`Desktop pair: ${deskFold.equals(deskCard) ? '✗ IDENTICAL' : '✓ Different'}`)
  console.log(`\n✅ Saved to ${OUT}\n`)
}

run().catch(console.error)
