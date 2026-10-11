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
html = html.replace(
  /<\/section>(?=[\s\n]*<section[^>]*id="ai")/,
  '</section>\n<div id="leak3-sentinel"></div>'
)

const paywallStyles = `<style>
.scorecard-locked .finding:nth-child(n+4),.scorecard-locked section:not(#overview):not(#score):not(#fix){position:relative}
.scorecard-locked .finding:nth-child(n+4)::after,.scorecard-locked section:not(#overview):not(#score):not(#fix)::after{content:"";position:absolute;inset:0;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);background:linear-gradient(to bottom,transparent 0%,rgba(255,255,255,0.9) 50%);pointer-events:none;z-index:1}
.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2))::before{content:"🔒";margin-right:6px;opacity:0.6}
.mobile-sticky-bar{position:fixed;bottom:0;left:0;right:0;z-index:98;background:white;border-top:1px solid #e0e0e0;padding:10px 14px;padding-bottom:max(10px,env(safe-area-inset-bottom));box-shadow:0 -2px 8px rgba(0,0,0,0.1);display:none}
.mobile-sticky-bar.hide{opacity:0;pointer-events:none}
@media (max-width:768px){.mobile-sticky-bar{display:block}}
.mobile-btn-primary{background:#1F6A96;color:white;padding:11px 18px;min-height:44px;font-size:14px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;align-items:center;justify-content:center;margin-bottom:6px}
.mobile-btn-secondary{color:#1F6A96;padding:8px;min-height:44px;font-size:13px;font-weight:600;text-decoration:underline;display:flex;align-items:center;justify-content:center}
.paywall-card-static{position:fixed;bottom:0;left:0;right:0;z-index:99;background:white;border-top:1px solid #e0e0e0;box-shadow:0 -4px 16px rgba(0,0,0,0.15);max-height:70vh;overflow-y:auto;opacity:0;visibility:hidden;transform:translateY(100%);transition:opacity 0.4s,transform 0.4s,visibility 0s 0.4s}
.paywall-card-static.show{opacity:1;visibility:visible;transform:translateY(0);transition-delay:0s}
.paywall-inner{max-width:960px;margin:0 auto;padding:16px 14px;padding-bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.paywall-headshot{width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#1F6A96,#2980b9);overflow:hidden;flex-shrink:0}
.paywall-headshot img{width:100%;height:100%;object-fit:cover}
.paywall-text h2{margin:0 0 4px;font-size:16px;font-weight:600;color:#1a1a1a;line-height:1.2}
.paywall-text p{margin:0;font-size:12px;color:#4a4a4a;line-height:1.3}
.btn-unlock{background:#1F6A96;color:white;padding:11px 16px;min-height:44px;font-size:14px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%}
.btn-call{color:#1F6A96;border:2px solid #1F6A96;padding:9px 16px;min-height:44px;font-size:13px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;align-items:center;justify-content:center;width:100%;background:white}
.credit-note{font-size:10px;color:rgba(255,255,255,0.9);margin-top:2px;font-weight:400;line-height:1.15}
</style>`

const paywallMarkup = `
<div class="mobile-sticky-bar">
  <a href="#" class="mobile-btn-primary">Unlock full report: $97</a>
  <a href="https://serviceghost.ai/book" class="mobile-btn-secondary">Fix My Leaks</a>
</div>
<div class="paywall-card-static">
  <div class="paywall-inner">
    <div class="paywall-headshot"><img src="${jasonUri}" alt="Jason"></div>
    <div class="paywall-text">
      <h2>See every question where AI recommends your competitors</h2>
      <p>Your full report shows which ChatGPT, Gemini, Perplexity, and Google AI questions name other companies — plus what to fix so AI search recommends you.</p>
    </div>
    <a href="#" class="btn-unlock">
      Unlock the full report: $97
      <div class="credit-note">Credited toward Ghost System within 30 days</div>
    </a>
    <a href="https://serviceghost.ai/book" class="btn-call">Fix My Leaks: 15 minutes, no obligation</a>
  </div>
</div>
<script>
(function() {
  const s = document.getElementById('leak3-sentinel'), c = document.querySelector('.paywall-card-static');
  const sticky = document.querySelector('.mobile-sticky-bar');
  if (s && c) {
    const obs = new IntersectionObserver((e) => {
      e.forEach((x) => {
        if (!x.isIntersecting && x.boundingClientRect.top < 0) {
          c.classList.add('show');
          if (sticky) sticky.classList.add('hide');
        }
      });
    }, { threshold: 0 });
    obs.observe(s);
  }
})();
</script>`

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
      const s = document.getElementById('leak3-sentinel')
      if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
    })
    await page.waitForTimeout(1000)
    await page.waitForSelector('.paywall-card-static.show', { timeout: 5000 })
    await page.waitForTimeout(1000)
    await waitForReady(page)
    
    const check = await page.evaluate(() => {
      const card = document.querySelector('.paywall-card-static') as HTMLElement
      const btn1 = document.querySelector('.btn-unlock') as HTMLElement
      const btn2 = document.querySelector('.btn-call') as HTMLElement
      const sticky = document.querySelector('.mobile-sticky-bar') as HTMLElement
      
      const vH = window.innerHeight
      const cardRect = card?.getBoundingClientRect()
      const btn1Rect = btn1?.getBoundingClientRect()
      const btn2Rect = btn2?.getBoundingClientRect()
      const stickyRect = sticky?.getBoundingClientRect()
      
      return {
        viewportHeight: vH,
        cardTop: Math.round(cardRect?.top),
        cardBottom: Math.round(cardRect?.bottom),
        cardHeight: Math.round(cardRect?.height),
        btn1Top: Math.round(btn1Rect?.top),
        btn1Bottom: Math.round(btn1Rect?.bottom),
        btn1Height: Math.round(btn1Rect?.height),
        btn2Top: Math.round(btn2Rect?.top),
        btn2Bottom: Math.round(btn2Rect?.bottom),
        btn2Height: Math.round(btn2Rect?.height),
        btn1Visible: btn1Rect && btn1Rect.top >= 0 && btn1Rect.bottom <= vH,
        btn2Visible: btn2Rect && btn2Rect.top >= 0 && btn2Rect.bottom <= vH,
        stickyVisible: stickyRect && !sticky?.classList.contains('hide') && window.getComputedStyle(sticky).opacity !== '0',
        cardHasShow: card?.classList.contains('show')
      }
    })
    
    console.log(JSON.stringify(check, null, 2))
    console.log(`Card has .show: ${check.cardHasShow ? '✓' : '✗'}`)
    console.log(`Button 1 fully visible: ${check.btn1Visible ? '✓' : '✗'}`)
    console.log(`Button 2 fully visible: ${check.btn2Visible ? '✓' : '✗'}`)
    console.log(`Button 1 height ≥ 44px: ${check.btn1Height >= 44 ? '✓' : '✗'}`)
    console.log(`Button 2 height ≥ 44px: ${check.btn2Height >= 44 ? '✓' : '✗'}`)
    console.log(`Sticky bar hidden: ${!check.stickyVisible ? '✓' : '✗'}`)
    console.log(`Card fits: ${check.cardBottom <= check.viewportHeight ? '✓' : '✗ (bottom at ' + check.cardBottom + ')'}`)
    
    await page.screenshot({ path: join(OUT, `mobile-card-${size.name}.png`) })
    console.log(`✓ mobile-card-${size.name}.png`)
    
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
  
  console.log(`\n✅ Saved to ${OUT}\n`)
}

run().catch(console.error)
