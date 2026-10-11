#!/usr/bin/env tsx
import { chromium } from 'playwright'
import { mkdirSync, statSync, readFileSync, writeFileSync } from 'fs'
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

async function run() {
  const browser = await chromium.launch()
  
  // 1. Desktop fold (locked scorecard)
  console.log('\n=== Desktop Fold (1440px) ===')
  let html = renderV3Html(fixtureV3Report(), { locked: true })
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  
  let page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.screenshot({ path: join(OUT, 'desktop-fold-1440.png'), fullPage: false })
  console.log('✓ desktop-fold-1440.png')
  await page.close()
  
  // 2. Desktop card (with paywall visible)
  console.log('\n=== Desktop Card (1440px) ===')
  html = renderV3Html(fixtureV3Report(), { locked: false })
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  html = html.replace(
    /<\/section>(?=[\s\n]*<section[^>]*id="ai")/,
    '</section>\n<div id="leak3-sentinel"></div>'
  )
  
  const paywallStyles = `<style>
.scorecard-locked .finding:nth-child(n+4),.scorecard-locked section:not(#overview):not(#score):not(#fix){position:relative}
.scorecard-locked .finding:nth-child(n+4)::after,.scorecard-locked section:not(#overview):not(#score):not(#fix)::after{content:"";position:absolute;inset:0;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);background:linear-gradient(to bottom,transparent 0%,rgba(255,255,255,0.9) 50%);pointer-events:none;z-index:1}
.paywall-card-static{position:fixed;bottom:0;left:0;right:0;z-index:99;background:white;border-top:1px solid #e0e0e0;box-shadow:0 -4px 16px rgba(0,0,0,0.15);max-height:70vh;overflow-y:auto}
.card-inner{max-width:960px;margin:0 auto;padding:24px 32px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.hs{width:56px;height:56px;border-radius:50%;background:#E7E6E1;overflow:hidden;flex-shrink:0}
.hs img{width:100%;height:100%;object-fit:cover}
.txt h2{margin:0 0 6px;font-size:20px;font-weight:600;color:#16181D;line-height:1.2}
.txt p{margin:0;font-size:14px;color:#3F4450;line-height:1.4}
.btn1{background:#16181D;color:white;padding:14px 32px;min-height:44px;font-size:16px;font-weight:600;border-radius:8px;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;max-width:400px;margin:0 auto}
.btn2{color:#3F4450;border:1px solid #D9D8D2;padding:11px 32px;min-height:44px;font-size:15px;font-weight:600;border-radius:8px;text-decoration:none;display:flex;align-items:center;justify-content:center;width:100%;max-width:400px;background:white;margin:0 auto}
.note{font-size:11px;color:rgba(255,255,255,0.85);margin-top:3px;font-weight:400;line-height:1.2}
</style>`

  const paywallMarkup = `
<div class="paywall-card-static">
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
  
  page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight) })
  await page.waitForTimeout(1000)
  await page.screenshot({ path: join(OUT, 'desktop-card-1440.png'), fullPage: false })
  console.log('✓ desktop-card-1440.png')
  await page.close()
  
  // 3. Mobile fold (390px)
  console.log('\n=== Mobile Fold (390px) ===')
  html = renderV3Html(fixtureV3Report(), { locked: true })
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.screenshot({ path: join(OUT, 'mobile-fold-390.png'), fullPage: false })
  console.log('✓ mobile-fold-390.png')
  await page.close()
  
  // 4. Mobile card (390px)
  console.log('\n=== Mobile Card (390px) ===')
  html = renderV3Html(fixtureV3Report(), { locked: false })
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  
  const mobilePaywallStyles = `<style>
.scorecard-locked .finding:nth-child(n+4),.scorecard-locked section:not(#overview):not(#score):not(#fix){position:relative}
.scorecard-locked .finding:nth-child(n+4)::after,.scorecard-locked section:not(#overview):not(#score):not(#fix)::after{content:"";position:absolute;inset:0;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);background:linear-gradient(to bottom,transparent 0%,rgba(255,255,255,0.9) 50%);pointer-events:none;z-index:1}
.paywall-card{position:fixed;bottom:0;left:0;right:0;z-index:99;background:white;border-top:1px solid #e0e0e0;box-shadow:0 -4px 16px rgba(0,0,0,0.15);max-height:70vh;overflow-y:auto}
.card-inner{max-width:960px;margin:0 auto;padding:14px;padding-bottom:max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center}
.hs{width:42px;height:42px;border-radius:50%;background:#E7E6E1;overflow:hidden;flex-shrink:0}
.hs img{width:100%;height:100%;object-fit:cover}
.txt h2{margin:0 0 3px;font-size:15.5px;font-weight:600;color:#16181D;line-height:1.2}
.txt p{margin:0;font-size:11.5px;color:#3F4450;line-height:1.3}
.btn1{background:#16181D;color:white;padding:10px 16px;min-height:44px;font-size:13.5px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%}
.btn2{color:#3F4450;border:1px solid #D9D8D2;padding:8px 16px;min-height:44px;font-size:12.5px;font-weight:600;border-radius:6px;text-decoration:none;display:flex;align-items:center;justify-content:center;width:100%;background:white}
.note{font-size:9.5px;color:rgba(255,255,255,0.9);margin-top:2px;font-weight:400;line-height:1.15}
</style>`

  const mobilePaywallMarkup = `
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

  html = html.replace('</head>', `${mobilePaywallStyles}</head>`)
  html = html.replace('</body>', `${mobilePaywallMarkup}</body>`)
  
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(page)
  await page.screenshot({ path: join(OUT, 'mobile-card-390.png'), fullPage: false })
  console.log('✓ mobile-card-390.png')
  await page.close()
  
  // 5. Email preview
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
  
  // Generate color reference
  const colorDoc = `# Scorecard v3 Daylight Recolor

## Color Changes (Before → After)

### Primary Button (Unlock $97)
- **Before:** #1F6A96 (saturated blue)
- **After:** #16181D (near-black, Daylight ink)

### Primary Button Hover
- **Before:** #175a82 (darker blue)
- **After:** #000000 (pure black)

### Secondary Button (Fix My Leaks)
- **Before:** color: #1F6A96, border: 2px solid #1F6A96
- **After:** color: #3F4450, border: 1px solid #D9D8D2 (neutral gray)

### Headshot Background
- **Before:** linear-gradient(135deg, #1F6A96 0%, #2980b9 100%) (blue gradient)
- **After:** #E7E6E1 (warm light gray)

### Headshot Fallback Text
- **Before:** white on blue gradient
- **After:** #6B7180 (muted gray) on #E7E6E1

### Unlock Banner
- **Before:** linear-gradient(135deg, #1F6A96 0%, #2980b9 100%)
- **After:** #16181D (solid near-black)

### Email Score Badge
- **Before:** background: #1F6A96
- **After:** background: #16181D

### Typography Colors (unchanged, already Daylight)
- Heading (ink): #16181D
- Body: #3F4450
- Muted: #6B7180
- Canvas: #FAFAF7
- Card: #FFFFFF
- Line: #E7E6E1

### Status Colors (unchanged, already muted)
- Red (critical): #D92D20 / #FEF3F2 (bg)
- Amber (warning): #DC6803 / #FFFAEB (bg)
- Green (good): #079455 / #ECFDF3 (bg)

## Screenshots

All saved to: ${OUT}

- desktop-fold-1440.png (fold view)
- desktop-card-1440.png (with paywall)
- mobile-fold-390.png (fold view)
- mobile-card-390.png (with paywall)
- email-teaser.png (full email)
`
  
  writeFileSync(join(OUT, 'COLOR-CHANGES.md'), colorDoc, 'utf-8')
  console.log(`\n✓ COLOR-CHANGES.md written\n`)
  console.log(`✅ All files saved to ${OUT}\n`)
}

run().catch(console.error)
