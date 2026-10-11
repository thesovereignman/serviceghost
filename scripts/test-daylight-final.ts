#!/usr/bin/env tsx

// Set env vars BEFORE any imports
process.env.DATABASE_URL = 'postgresql://mock'
process.env.APP_PASSWORD = 'mock'
process.env.SESSION_SECRET = 'mockmockmockmockmockmockmockmockmock'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'
process.env.APIFY_TOKEN = 'mock'
process.env.APIFY_WEBHOOK_SECRET = 'mockmockmockmockmock'
process.env.CRON_SECRET = 'mockmockmockmockmockmock'
process.env.SCORECARD_AUTOFLOW_FIXTURE = 'true'

import { chromium } from 'playwright'
import { mkdirSync, statSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { fixtureV3Report } from '../lib/scorecard/autoflow/fixture-report'
import { renderV3Html } from '../lib/scorecard/autoflow/html'
import { generateScorecardTeaserEmailV3 } from '../lib/email/templates-v3'

const OUT = '/opt/cursor/artifacts/scorecard-daylight'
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
  await page.waitForTimeout(1500)
}

const paywallStyles = (mobile = false) => `<style>
.scorecard-locked .finding:nth-child(n+4),.scorecard-locked section:not(#overview):not(#score):not(#fix){position:relative}
.scorecard-locked .finding:nth-child(n+4)::after,.scorecard-locked section:not(#overview):not(#score):not(#fix)::after{content:"";position:absolute;inset:0;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);background:linear-gradient(to bottom,transparent 0%,rgba(255,255,255,0.9) 50%);pointer-events:none;z-index:1}
.paywall{position:fixed;bottom:0;left:0;right:0;z-index:99;background:white;border-top:1px solid #e0e0e0;box-shadow:0 -4px 16px rgba(0,0,0,0.15);max-height:70vh;overflow-y:auto}
.pw-inner{max-width:960px;margin:0 auto;padding:${mobile ? '14px' : '24px 32px'};padding-bottom:max(${mobile ? '14px' : '24px'},env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:${mobile ? '9px' : '12px'};text-align:center}
.hs{width:${mobile ? '42px' : '56px'};height:${mobile ? '42px' : '56px'};border-radius:50%;background:#E7E6E1;overflow:hidden;flex-shrink:0}
.hs img{width:100%;height:100%;object-fit:cover}
.pw-txt h2{margin:0 0 ${mobile ? '3px' : '6px'};font-size:${mobile ? '15.5px' : '20px'};font-weight:600;color:#16181D;line-height:1.2}
.pw-txt p{margin:0;font-size:${mobile ? '11.5px' : '14px'};color:#3F4450;line-height:${mobile ? '1.3' : '1.4'}}
.pw-btn1{background:#16181D;color:white;padding:${mobile ? '10px 16px' : '14px 32px'};min-height:44px;font-size:${mobile ? '13.5px' : '16px'};font-weight:600;border-radius:${mobile ? '6px' : '8px'};text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;max-width:400px;margin:0 auto}
.pw-btn2{color:#3F4450;border:1px solid #D9D8D2;padding:${mobile ? '8px 16px' : '11px 32px'};min-height:44px;font-size:${mobile ? '12.5px' : '15px'};font-weight:600;border-radius:${mobile ? '6px' : '8px'};text-decoration:none;display:flex;align-items:center;justify-content:center;width:100%;max-width:400px;background:white;margin:0 auto}
.pw-note{font-size:${mobile ? '9.5px' : '11px'};color:rgba(255,255,255,0.85);margin-top:${mobile ? '2px' : '3px'};font-weight:400;line-height:1.2}
</style>`

const paywallMarkup = `
<div class="paywall">
  <div class="pw-inner">
    <div class="hs"><img src="${jasonUri}" alt="Jason"></div>
    <div class="pw-txt">
      <h2>See every question where AI recommends your competitors</h2>
      <p>Your full report shows which ChatGPT, Gemini, Perplexity, and Google AI questions name other companies — plus what to fix so AI search recommends you.</p>
    </div>
    <a href="#" class="pw-btn1">
      Unlock the full report: $97
      <div class="pw-note">Credited toward Ghost System within 30 days</div>
    </a>
    <a href="https://serviceghost.ai/book" class="pw-btn2">Fix My Leaks: 15 minutes, no obligation</a>
  </div>
</div>`

async function run() {
  const browser = await chromium.launch()
  
  // 1. Desktop fold
  console.log('\n=== Desktop Fold (1440px) ===')
  let html = renderV3Html(fixtureV3Report(), { locked: true })
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  
  let page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.screenshot({ path: join(OUT, 'desktop-fold-1440.png'), fullPage: false })
  console.log('✓ desktop-fold-1440.png')
  await page.close()
  
  // 2. Desktop card
  console.log('\n=== Desktop Card (1440px) ===')
  html = renderV3Html(fixtureV3Report(), { locked: false })
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  html = html.replace('</head>', `${paywallStyles()}</head>`)
  html = html.replace('</body>', `${paywallMarkup}</body>`)
  
  page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight) })
  await page.waitForTimeout(1000)
  await page.screenshot({ path: join(OUT, 'desktop-card-1440.png'), fullPage: false })
  console.log('✓ desktop-card-1440.png')
  await page.close()
  
  // 3. Mobile fold
  console.log('\n=== Mobile Fold (390px) ===')
  html = renderV3Html(fixtureV3Report(), { locked: true })
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.screenshot({ path: join(OUT, 'mobile-fold-390.png'), fullPage: false })
  console.log('✓ mobile-fold-390.png')
  await page.close()
  
  // 4. Mobile card
  console.log('\n=== Mobile Card (390px) ===')
  html = renderV3Html(fixtureV3Report(), { locked: false })
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  html = html.replace('</head>', `${paywallStyles(true)}</head>`)
  html = html.replace('</body>', `${paywallMarkup}</body>`)
  
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.screenshot({ path: join(OUT, 'mobile-card-390.png'), fullPage: false })
  console.log('✓ mobile-card-390.png')
  await page.close()
  
  // 5. Email
  console.log('\n=== Email Preview ===')
  const email = generateScorecardTeaserEmailV3({
    name: 'Sarah',
    businessName: 'Metro Roofing & Repair',
    website: 'metroroofingrepair.com',
    score: 42,
    verdict: 'Critical',
    leaks: [
      { title: 'ChatGPT recommends Safe Haven Roofing', comparison: 'Instead of you for "trusted roofer near me"' },
      { title: 'Google AI names Apex Roofing', comparison: 'Instead of you for "emergency roof repair"' },
      { title: 'Perplexity suggests Quality Home Roofing', comparison: 'Instead of you for "best roofing company"' },
    ],
    teaserUrl: 'https://serviceghost.ai/scorecard/example',
    bookUrl: 'https://serviceghost.ai/book',
  })
  
  page = await browser.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 2 })
  await page.setContent(email.html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.screenshot({ path: join(OUT, 'email-teaser.png'), fullPage: true })
  console.log('✓ email-teaser.png')
  await page.close()
  
  await browser.close()
  
  console.log('\n=== Verification ===')
  const files = [
    'desktop-fold-1440.png',
    'desktop-card-1440.png',
    'mobile-fold-390.png',
    'mobile-card-390.png',
    'email-teaser.png'
  ]
  
  for (const file of files) {
    const st = statSync(join(OUT, file))
    const kb = (st.size / 1024).toFixed(1)
    console.log(`${file}: ${kb} KB ${st.size > 100 * 1024 ? '✓' : '✗'}`)
  }
  
  console.log(`\n✅ All files saved to ${OUT}\n`)
}

run().catch(console.error)
