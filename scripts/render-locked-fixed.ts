#!/usr/bin/env tsx
import { chromium } from 'playwright'
import { mkdirSync } from 'fs'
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

const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'paywall-locked-fixed')
mkdirSync(OUTPUT_DIR, { recursive: true })

const baseHtml = renderV3Html(fixtureV3Report(), { locked: false })

function injectPaywallFixed(html: string, locked: boolean): string {
  if (locked) {
    html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
    
    const paywallStyles = `
<style>
/* Blur and fade content after leak 3 */
.scorecard-locked .finding:nth-child(n+4),
.scorecard-locked section:not(#overview):not(#score):not(#fix) {
  position: relative;
}
.scorecard-locked .finding:nth-child(n+4)::after,
.scorecard-locked section:not(#overview):not(#score):not(#fix)::after {
  content: '';
  position: absolute;
  inset: 0;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  background: linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.9) 50%);
  pointer-events: none;
  z-index: 1;
}
@media (prefers-reduced-motion: reduce) {
  .scorecard-locked .finding:nth-child(n+4)::after,
  .scorecard-locked section:not(#overview):not(#score):not(#fix)::after {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    background: rgba(255,255,255,0.95);
  }
}

/* Lock icons in sidebar */
.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2))::before {
  content: '🔒';
  margin-right: 6px;
  opacity: 0.6;
}

/* Paywall card - capped height on desktop */
.paywall-card-static {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: white;
  border-top: 1px solid #e0e0e0;
  box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
  animation: slideUp 0.3s ease-out;
  max-height: 45vh;
  overflow-y: auto;
}
@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
.paywall-inner {
  max-width: 960px;
  margin: 0 auto;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  text-align: center;
}
.paywall-headshot {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1F6A96 0%, #2980b9 100%);
  overflow: hidden;
}
.paywall-headshot img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.paywall-text h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
}
.paywall-text p {
  margin: 0;
  font-size: 16px;
  color: #4a4a4a;
  line-height: 1.5;
}
.paywall-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 400px;
}
.btn-unlock {
  background: #1F6A96;
  color: white;
  border: none;
  padding: 16px 32px;
  font-size: 18px;
  font-weight: 600;
  border-radius: 8px;
  text-align: center;
  text-decoration: none;
  display: block;
  line-height: 1.3;
}
.btn-call {
  background: transparent;
  color: #1F6A96;
  border: 2px solid #1F6A96;
  padding: 14px 32px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  text-align: center;
  text-decoration: none;
  display: block;
}
.credit-note {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 6px;
  font-weight: 400;
}
@media (max-width: 390px) {
  .paywall-inner { padding: 24px 16px; }
  .paywall-text h2 { font-size: 20px; }
  .btn-unlock { font-size: 16px; padding: 14px 24px; }
}
</style>`
    
    const paywallCard = `
<div class="paywall-card-static">
  <div class="paywall-inner">
    <div class="paywall-headshot">
      <img src="/images/jason-headshot.jpg" alt="Jason" loading="eager">
    </div>
    <div class="paywall-text">
      <h2>See exactly what's costing you customers</h2>
      <p>Your full report shows the AI search rankings, Maps grid, speed breakdown, and competitor analysis buyers use to decide who to call.</p>
    </div>
    <div class="paywall-buttons">
      <a href="/api/scorecard/unlock?id=fixture" class="btn-unlock">
        Unlock the full report: $97
        <div class="credit-note">Credited toward Ghost System within 30 days</div>
      </a>
      <a href="https://serviceghost.ai/book" class="btn-call">
        Fix My Leaks: 15 minutes, no obligation
      </a>
    </div>
  </div>
</div>`
    
    html = html.replace('</head>', `${paywallStyles}</head>`)
    html = html.replace('</body>', `${paywallCard}</body>`)
  }
  
  return html
}

const lockedHtml = injectPaywallFixed(baseHtml, true)

async function screenshot(html: string, filename: string, width: number, scroll?: number) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ 
    viewport: { width, height: width === 1440 ? 900 : 844 }, 
    deviceScaleFactor: 2 
  })
  
  await page.setContent(html, { waitUntil: 'networkidle' })
  
  // Wait for fonts
  await page.waitForTimeout(2000)
  
  // Wait for Jason's headshot to load
  await page.waitForFunction(() => {
    const img = document.querySelector('.paywall-headshot img') as HTMLImageElement
    return img && img.complete && img.naturalHeight > 0
  }, { timeout: 10000 }).catch(() => {
    console.warn('  ⚠ Headshot image did not load')
  })
  
  await page.waitForTimeout(1000)
  
  if (scroll) {
    await page.evaluate((px) => window.scrollBy(0, px), scroll)
    await page.waitForTimeout(1500)
  }
  
  const path = join(OUTPUT_DIR, filename)
  await page.screenshot({ path, fullPage: false })
  await browser.close()
  
  const stats = require('fs').statSync(path)
  const kb = (stats.size / 1024).toFixed(1)
  console.log(`✓ ${filename.padEnd(38)} ${kb.padStart(6)}KB  ${stats.size > 50000 ? '✓' : '⚠ <50KB'}`)
}

(async () => {
  console.log('\\nRendering LOCKED paywall (fixed)...\\n')
  await screenshot(lockedHtml, 'locked-desktop-1440-fold.png', 1440)
  await screenshot(lockedHtml, 'locked-desktop-1440-card.png', 1440, 1400)
  await screenshot(lockedHtml, 'locked-mobile-390-fold.png', 390)
  // Mobile: scroll to show leak 3 bottom, blur starts, then card
  await screenshot(lockedHtml, 'locked-mobile-390-card.png', 390, 1200)
  
  console.log(`\\n✓ Locked screenshots saved to ${OUTPUT_DIR}\\n`)
})()
