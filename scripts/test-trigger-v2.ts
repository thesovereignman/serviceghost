#!/usr/bin/env tsx

process.env.DATABASE_URL = 'postgresql://mock'
process.env.APP_PASSWORD = 'mock'
process.env.SESSION_SECRET = 'mockmockmockmockmockmockmockmockmock'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'
process.env.APIFY_TOKEN = 'mock'
process.env.APIFY_WEBHOOK_SECRET = 'mockmockmockmockmock'
process.env.CRON_SECRET = 'mockmockmockmockmockmock'
process.env.SCORECARD_AUTOFLOW_FIXTURE = 'true'

import { chromium } from 'playwright'
import { mkdirSync, statSync, readFileSync } from 'fs'
import { join } from 'path'
import { fixtureV3Report } from '../lib/scorecard/autoflow/fixture-report'
import { renderV3Html } from '../lib/scorecard/autoflow/html'

const OUT = '/opt/cursor/artifacts/scorecard-trigger'
mkdirSync(OUT, { recursive: true })

const jasonJpg = readFileSync(join(process.cwd(), 'public/images/jason-headshot.jpg'))
const jasonUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

async function waitForReady(page: any) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => {
    return Promise.all(
      Array.from(document.images)
        .filter(img => !img.complete)
        .map(img => new Promise(resolve => { img.onload = img.onerror = resolve }))
    )
  })
  await page.waitForTimeout(1000)
}

const styles = `<style>
.scorecard-locked .finding:nth-child(n+4),.scorecard-locked section:not(#overview):not(#score):not(#fix){position:relative}
.scorecard-locked .finding:nth-child(n+4)::after,.scorecard-locked section:not(#overview):not(#score):not(#fix)::after{content:"";position:absolute;inset:0;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);background:linear-gradient(to bottom,transparent 0%,rgba(255,255,255,0.9) 50%);pointer-events:none;z-index:1}
.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2)):not(:nth-child(3))::before{content:"🔒";margin-right:6px;opacity:0.6}
#leak3-sentinel{height:1px;visibility:hidden;pointer-events:none}
.paywall-card{position:fixed;bottom:0;left:0;right:0;z-index:99;background:white;border-top:1px solid #e0e0e0;box-shadow:0 -4px 16px rgba(0,0,0,0.15);max-height:70vh;overflow-y:auto;opacity:0;visibility:hidden;transform:translateY(100%);transition:opacity 0.3s,transform 0.3s,visibility 0s 0.3s}
.paywall-card.show{opacity:1;visibility:visible;transform:translateY(0);transition-delay:0s}
.card-inner{max-width:960px;margin:0 auto;padding:14px;padding-bottom:max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center}
.hs{width:42px;height:42px;border-radius:50%;background:#E7E6E1;overflow:hidden;flex-shrink:0}
.hs img{width:100%;height:100%;object-fit:cover}
.txt h2{margin:0 0 3px;font-size:15.5px;font-weight:600;color:#16181D;line-height:1.2}
.txt p{margin:0;font-size:11.5px;color:#3F4450;line-height:1.3}
.btn1{background:#D84315;color:white;padding:10px 16px;min-height:44px;font-size:13.5px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%}
.btn2{color:#3F4450;border:1px solid #D9D8D2;padding:8px 16px;min-height:44px;font-size:12.5px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;align-items:center;justify-content:center;width:100%;background:white}
.note{font-size:9.5px;color:rgba(255,255,255,0.9);margin-top:2px;font-weight:400;line-height:1.15}
</style>`

const markup = `
<div class="paywall-card" id="paywall-card">
  <div class="card-inner">
    <div class="hs"><img src="${jasonUri}" alt="Jason"></div>
    <div class="txt">
      <h2>See every question where AI recommends your competitors</h2>
      <p>Your full report shows which ChatGPT, Gemini, Perplexity, and Google AI questions name other companies — plus what to fix so AI search recommends you.</p>
    </div>
    <a href="#" class="btn1">
      Unlock the full report: $97
      <div class="note">Credited toward Ghost System within 30 days</div>
    </a>
    <a href="https://serviceghost.ai/book" class="btn2">Fix My Leaks: 15 minutes, no obligation</a>
  </div>
</div>
<script>
(function() {
  const sentinel = document.getElementById('leak3-sentinel');
  const card = document.getElementById('paywall-card');
  if (!sentinel || !card) return;
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
        card.classList.add('show');
      }
    });
  }, { threshold: 0 });
  
  observer.observe(sentinel);
})();
</script>`

const sizes = [
  { name: '390x844', width: 390, height: 844 },
  { name: '375x667', width: 375, height: 667 },
  { name: '360x740', width: 360, height: 740 },
]

async function run() {
  const browser = await chromium.launch()
  
  for (const size of sizes) {
    console.log(`\n=== ${size.name} ===`)
    
    let html = renderV3Html(fixtureV3Report(), { locked: false })
    html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
    html = html.replace(
      /<\/section>(?=[\s\n]*<section[^>]*id="ai")/,
      '</section>\n<div id="leak3-sentinel"></div>'
    )
    html = html.replace('</head>', `${styles}</head>`)
    html = html.replace('</body>', `${markup}</body>`)
    
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 2 })
    page.on('console', msg => console.log(`      [console] ${msg.text()}`))
    await page.setContent(html, { waitUntil: 'networkidle' })
    await waitForReady(page)
    
    // (a) Top - no card
    console.log('  (a) Top...')
    let check = await page.evaluate(() => {
      const card = document.getElementById('paywall-card')
      return { hasShow: card?.classList.contains('show') || false }
    })
    console.log(`    card visible: ${check.hasShow ? '✗ FAIL' : '✓ PASS'}`)
    await page.screenshot({ path: join(OUT, `${size.name}-a-top.png`) })
    
    // (b) Leak 3 - no card
    console.log('  (b) Leak 3...')
    await page.evaluate(() => {
      const leaks = Array.from(document.querySelectorAll('.finding'))
      if (leaks[2]) leaks[2].scrollIntoView({ block: 'center' })
    })
    await page.waitForTimeout(1000)
    check = await page.evaluate(() => {
      const card = document.getElementById('paywall-card')
      return { hasShow: card?.classList.contains('show') || false }
    })
    console.log(`    card visible: ${check.hasShow ? '✗ FAIL' : '✓ PASS'}`)
    await page.screenshot({ path: join(OUT, `${size.name}-b-leak3.png`) })
    
    // (c) Past - card shows
    console.log('  (c) Past leak 3...')
    await page.evaluate(() => {
      const sentinel = document.getElementById('leak3-sentinel')
      if (sentinel) {
        const rect = sentinel.getBoundingClientRect()
        window.scrollBy(0, rect.top + rect.height + 200)
      }
    })
    await page.waitForTimeout(1500)
    check = await page.evaluate(() => {
      const card = document.getElementById('paywall-card')
      const btn1 = document.querySelector('.btn1') as HTMLElement
      const btn2 = document.querySelector('.btn2') as HTMLElement
      const vH = window.innerHeight
      const b1 = btn1?.getBoundingClientRect()
      const b2 = btn2?.getBoundingClientRect()
      return {
        hasShow: card?.classList.contains('show') || false,
        btn1OK: b1 ? (b1.top >= 0 && b1.bottom <= vH) : false,
        btn2OK: b2 ? (b2.top >= 0 && b2.bottom <= vH) : false
      }
    })
    console.log(`    card visible: ${check.hasShow ? '✓ PASS' : '✗ FAIL'}`)
    console.log(`    btn1 visible: ${check.btn1OK ? '✓' : '✗'}, btn2 visible: ${check.btn2OK ? '✓' : '✗'}`)
    await page.screenshot({ path: join(OUT, `${size.name}-c-card.png`) })
    
    await page.close()
  }
  
  await browser.close()
  
  console.log('\n=== Files ===')
  for (const size of sizes) {
    for (const shot of ['a-top', 'b-leak3', 'c-card']) {
      const st = statSync(join(OUT, `${size.name}-${shot}.png`))
      console.log(`${size.name}-${shot}.png: ${(st.size/1024).toFixed(1)} KB`)
    }
  }
  console.log(`\n✅ ${OUT}\n`)
}

run().catch(console.error)
