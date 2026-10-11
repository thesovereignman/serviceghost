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

const OUT = '/opt/cursor/artifacts/scorecard-v3-aeo'
mkdirSync(OUT, { recursive: true })

const jasonJpg = readFileSync(join(process.cwd(), 'public/images/jason-headshot.jpg'))
const jasonUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

let html = renderV3Html(fixtureV3Report(), { locked: false })

// Inject sentinel + paywall
html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
html = html.replace(
  /<\/section>(?=[\s\n]*<section[^>]*id="ai")/,
  '</section>\n<div id="leak3-sentinel"></div>'
)

const paywallStyles = `<style>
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
  await page.waitForTimeout(2000)
}

async function run() {
  const browser = await chromium.launch()
  
  console.log('\n=== DESKTOP 1440px ===')
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await d.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(d)
  
  await d.screenshot({ path: join(OUT, 'desktop-fold.png') })
  console.log('✓ desktop-fold.png')
  
  await d.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
  })
  await waitForReady(d)
  await d.screenshot({ path: join(OUT, 'desktop-card.png') })
  console.log('✓ desktop-card.png')
  await d.close()
  
  console.log('\n=== MOBILE 390px ===')
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await m.setContent(html, { waitUntil: 'networkidle' })
  await waitForReady(m)
  
  await m.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await waitForReady(m)
  await m.screenshot({ path: join(OUT, 'mobile-leaks.png') })
  console.log('✓ mobile-leaks.png')
  
  await m.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
  })
  await waitForReady(m)
  await m.screenshot({ path: join(OUT, 'mobile-card.png') })
  console.log('✓ mobile-card.png')
  await m.close()
  
  console.log('\n=== EMAIL TEASER ===')
  const emailHtml = `<!DOCTYPE html>
<html><body style="margin:0;padding:40px;font-family:system-ui,sans-serif;background:#f5f5f5">
<div style="max-width:600px;margin:0 auto;background:white;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1)">
  <div style="padding:32px;text-align:center;background:linear-gradient(135deg,#1F6A96,#2980b9)">
    <h1 style="margin:0;color:white;font-size:24px">Fixture Plumbing Co: ChatGPT recommends your competitors</h1>
  </div>
  <div style="padding:32px">
    <p style="font-size:16px;line-height:1.6;margin:0 0 24px">Your digital presence scorecard found 3 critical leaks:</p>
    <div style="background:#f8f8f8;border-left:3px solid #D92D20;padding:16px;margin:16px 0">
      <h3 style="margin:0 0 8px;font-size:16px">0 of 4 AI answers name you</h3>
      <p style="margin:0;font-size:14px;color:#666">ChatGPT and Google AI Overview name other shops instead.</p>
    </div>
    <div style="background:#f8f8f8;border-left:3px solid #DC6803;padding:16px;margin:16px 0">
      <h3 style="margin:0 0 8px;font-size:16px">No Google Business Profile found</h3>
      <p style="margin:0;font-size:14px;color:#666">Without a profile, you can't appear in Maps or collect Google reviews.</p>
    </div>
    <div style="background:#f8f8f8;border-left:3px solid #F38744;padding:16px;margin:16px 0">
      <h3 style="margin:0 0 8px;font-size:16px">No tap-to-call number</h3>
      <p style="margin:0;font-size:14px;color:#666">On a phone, if calling takes extra taps, people hang up and call the next company.</p>
    </div>
    <p style="font-size:14px;line-height:1.6;margin:24px 0;color:#666">Your full report shows which AI engines recommend your competitors, what questions buyers ask, and exactly what to fix.</p>
    <div style="text-align:center;margin:32px 0">
      <a href="#" style="display:inline-block;background:#1F6A96;color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600">View Your Full Report</a>
    </div>
  </div>
</div>
</body></html>`
  
  const email = await browser.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 2 })
  await email.setContent(emailHtml, { waitUntil: 'networkidle' })
  await email.waitForTimeout(1000)
  await email.screenshot({ path: join(OUT, 'email-teaser.png'), fullPage: true })
  console.log('✓ email-teaser.png')
  await email.close()
  
  await browser.close()
  
  console.log('\n=== Verification ===')
  const files = ['desktop-fold.png', 'desktop-card.png', 'mobile-leaks.png', 'mobile-card.png', 'email-teaser.png']
  for (const f of files) {
    const st = statSync(join(OUT, f))
    const kb = (st.size / 1024).toFixed(1)
    console.log(`${f}: ${kb} KB ${st.size > 100 * 1024 ? '✓' : '✗'}`)
  }
  
  console.log(`\n✅ Saved to ${OUT}\n`)
}

run().catch(console.error)
