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

const OUT = '/opt/cursor/artifacts/scorecard-v3-aeo'
mkdirSync(OUT, { recursive: true })

const jasonJpg = readFileSync(join(process.cwd(), 'public/images/jason-headshot.jpg'))
const jasonUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

let html = renderV3Html(fixtureV3Report(), { locked: false })

html = html.replace('<body class="va">', '<body class="va scorecard-locked">')

const paywallStyles = `<style>
.scorecard-locked .finding:nth-child(n+4),.scorecard-locked section:not(#overview):not(#score):not(#fix){position:relative}
.scorecard-locked .finding:nth-child(n+4)::after,.scorecard-locked section:not(#overview):not(#score):not(#fix)::after{content:"";position:absolute;inset:0;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);background:linear-gradient(to bottom,transparent 0%,rgba(255,255,255,0.9) 50%);pointer-events:none;z-index:1}
.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2))::before{content:"🔒";margin-right:6px;opacity:0.6}
.mobile-sticky-bar{position:fixed;bottom:0;left:0;right:0;z-index:98;background:white;border-top:1px solid #e0e0e0;padding:10px 14px;padding-bottom:max(10px,env(safe-area-inset-bottom));box-shadow:0 -2px 8px rgba(0,0,0,0.1);display:none}
.mobile-sticky-bar.hide{opacity:0;pointer-events:none}
@media (max-width:768px){.mobile-sticky-bar{display:block}}
.mobile-btn{background:#1F6A96;color:white;padding:11px 18px;min-height:44px;font-size:14px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;align-items:center;justify-content:center;margin-bottom:6px}
.paywall-card{position:fixed;bottom:0;left:0;right:0;z-index:99;background:white;border-top:1px solid #e0e0e0;box-shadow:0 -4px 16px rgba(0,0,0,0.15);max-height:70vh;overflow-y:auto}
.card-inner{max-width:960px;margin:0 auto;padding:14px;padding-bottom:max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center}
.hs{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#1F6A96,#2980b9);overflow:hidden;flex-shrink:0}
.hs img{width:100%;height:100%;object-fit:cover}
.txt h2{margin:0 0 3px;font-size:15.5px;font-weight:600;color:#1a1a1a;line-height:1.2}
.txt p{margin:0;font-size:11.5px;color:#4a4a4a;line-height:1.3}
.btn1{background:#1F6A96;color:white;padding:10px 16px;min-height:44px;font-size:13.5px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%}
.btn2{color:#1F6A96;border:2px solid #1F6A96;padding:8px 16px;min-height:44px;font-size:12.5px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;align-items:center;justify-content:center;width:100%;background:white}
.note{font-size:9.5px;color:rgba(255,255,255,0.9);margin-top:2px;font-weight:400;line-height:1.15}
</style>`

const paywallMarkup = `
<div class="mobile-sticky-bar">
  <a href="#" class="mobile-btn">Unlock full report: $97</a>
</div>
<div class="paywall-card">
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
</div>`

html = html.replace('</head>', `${paywallStyles}</head>`)
html = html.replace('</body>', `${paywallMarkup}</body>`)

async function waitForReady(page: any) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => {
    return Promise.all(
      Array.from(document.images)
        .filter(img => !img.complete)
        .map(img => new Promise(resolve => { img.onload = img.onerror = resolve }))
    )
  })
  await page.waitForTimeout(1500)
}

const sizes = [
  { name: '390x844', width: 390, height: 844 },
  { name: '375x667', width: 375, height: 667 },
  { name: '360x740', width: 360, height: 740 },
]

async function run() {
  const browser = await chromium.launch()
  
  for (const size of sizes) {
    console.log(`\n=== ${size.name} ===`)
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 2 })
    await page.setContent(html, { waitUntil: 'networkidle' })
    await waitForReady(page)
    
    await page.evaluate(() => {
      document.querySelector('.mobile-sticky-bar')?.classList.add('hide')
    })
    await page.waitForTimeout(500)
    
    const check = await page.evaluate(() => {
      const card = document.querySelector('.paywall-card') as HTMLElement
      const btn1 = document.querySelector('.btn1') as HTMLElement
      const btn2 = document.querySelector('.btn2') as HTMLElement
      const sticky = document.querySelector('.mobile-sticky-bar') as HTMLElement
      
      const vH = window.innerHeight
      const cardRect = card?.getBoundingClientRect()
      const btn1Rect = btn1?.getBoundingClientRect()
      const btn2Rect = btn2?.getBoundingClientRect()
      
      return {
        viewportHeight: vH,
        cardTop: Math.round(cardRect?.top || 0),
        cardBottom: Math.round(cardRect?.bottom || 0),
        cardHeight: Math.round(cardRect?.height || 0),
        btn1Top: Math.round(btn1Rect?.top || 0),
        btn1Bottom: Math.round(btn1Rect?.bottom || 0),
        btn1Height: Math.round(btn1Rect?.height || 0),
        btn2Top: Math.round(btn2Rect?.top || 0),
        btn2Bottom: Math.round(btn2Rect?.bottom || 0),
        btn2Height: Math.round(btn2Rect?.height || 0),
        btn1Visible: btn1Rect ? (btn1Rect.top >= 0 && btn1Rect.bottom <= vH) : false,
        btn2Visible: btn2Rect ? (btn2Rect.top >= 0 && btn2Rect.bottom <= vH) : false,
        stickyHidden: sticky?.classList.contains('hide') || false
      }
    })
    
    console.log(JSON.stringify(check, null, 2))
    console.log(`✓ Card bottom (${check.cardBottom}) ≤ viewport (${check.viewportHeight}): ${check.cardBottom <= check.viewportHeight ? 'YES' : 'NO'}`)
    console.log(`✓ Button 1 (${check.btn1Height}px) ≥ 44px: ${check.btn1Height >= 44 ? 'YES' : 'NO'}`)
    console.log(`✓ Button 2 (${check.btn2Height}px) ≥ 44px: ${check.btn2Height >= 44 ? 'YES' : 'NO'}`)
    console.log(`✓ Button 1 visible: ${check.btn1Visible ? 'YES' : 'NO'}`)
    console.log(`✓ Button 2 visible: ${check.btn2Visible ? 'YES' : 'NO'}`)
    console.log(`✓ Sticky hidden: ${check.stickyHidden ? 'YES' : 'NO'}`)
    
    await page.screenshot({ path: join(OUT, `mobile-card-${size.name}.png`), fullPage: false })
    console.log(`→ Saved mobile-card-${size.name}.png`)
    
    await page.close()
  }
  
  await browser.close()
  
  console.log('\n=== File Verification ===')
  for (const size of sizes) {
    const file = `mobile-card-${size.name}.png`
    const st = statSync(join(OUT, file))
    const kb = (st.size / 1024).toFixed(1)
    console.log(`${file}: ${kb} KB ${st.size > 100 * 1024 ? '✓' : '✗'}`)
  }
  
  console.log(`\n✅ All files saved to ${OUT}\n`)
}

run().catch(console.error)
