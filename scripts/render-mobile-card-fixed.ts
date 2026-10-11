#!/usr/bin/env tsx
import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'fs'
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

const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'paywall-mobile-final')
mkdirSync(OUTPUT_DIR, { recursive: true })

const jasonJpg = readFileSync(join(process.cwd(), 'public/images/jason-headshot.jpg'))
const jasonDataUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

const baseHtml = renderV3Html(fixtureV3Report(), { locked: false })

function injectPaywallWithSentinel(html: string): string {
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  
  // Add sentinel div right after the last finding (leak 3)
  // The findings are in a section with id="fix", so we add the sentinel after that section's last finding
  const sentinelMarker = '<div id="leak3-sentinel" style="height:1px;pointer-events:none;"></div>'
  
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

/* Lock icons in sidebar */
.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2))::before {
  content: '🔒';
  margin-right: 6px;
  opacity: 0.6;
}

/* Mobile sticky bar - always visible on mobile */
.mobile-sticky-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 98;
  background: white;
  border-top: 1px solid #e0e0e0;
  padding: 12px 16px;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
  display: none;
}
@media (max-width: 390px) {
  .mobile-sticky-bar {
    display: block;
  }
}
.mobile-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mobile-btn-primary {
  background: #1F6A96;
  color: white;
  border: none;
  padding: 12px 20px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 6px;
  text-align: center;
  text-decoration: none;
  display: block;
}
.mobile-btn-secondary {
  background: transparent;
  color: #1F6A96;
  border: none;
  padding: 8px 20px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  text-decoration: underline;
  display: block;
}

/* Rising paywall card - only shows when leak 3 passes on desktop, or after sentinel on mobile */
.paywall-card-static {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 99;
  background: white;
  border-top: 1px solid #e0e0e0;
  box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
  animation: slideUp 0.3s ease-out;
  max-height: 45vh;
  overflow-y: auto;
  display: none;
}
.paywall-card-static.show {
  display: block;
}
@media (max-width: 390px) {
  .paywall-card-static.show {
    display: block;
  }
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

  // Insert sentinel after the Fix section (which contains the 3 findings)
  html = html.replace('</section><!-- fix -->', `${sentinelMarker}</section><!-- fix -->`)
  
  const paywallMarkup = `
<!-- Mobile sticky bar - always visible -->
<div class="mobile-sticky-bar">
  <div class="mobile-actions">
    <a href="/api/scorecard/unlock?id=fixture" class="mobile-btn-primary">Unlock full report: $97</a>
    <a href="https://serviceghost.ai/book" class="mobile-btn-secondary">Fix My Leaks: 15 min, no obligation</a>
  </div>
</div>

<!-- Rising card - shows when sentinel passes viewport -->
<div class="paywall-card-static show">
  <div class="paywall-inner">
    <div class="paywall-headshot">
      <img src="${jasonDataUri}" alt="Jason">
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
</div>

<script>
// IntersectionObserver to show card only after leak 3 sentinel passes
(function() {
  const sentinel = document.getElementById('leak3-sentinel');
  const card = document.querySelector('.paywall-card-static');
  
  if (sentinel && card) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        // Show card when sentinel has scrolled above viewport
        if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
          card.classList.add('show');
        }
      });
    }, { threshold: 0 });
    
    observer.observe(sentinel);
  }
})();
</script>`
  
  html = html.replace('</head>', `${paywallStyles}</head>`)
  html = html.replace('</body>', `${paywallMarkup}</body>`)
  
  return html
}

const lockedHtml = injectPaywallWithSentinel(baseHtml)

async function screenshot(html: string, filename: string, scroll: number) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  
  await page.setContent(html, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2500)
  
  // Scroll to show leak 3 bottom at top, blur, then card
  await page.evaluate((px) => window.scrollBy(0, px), scroll)
  await page.waitForTimeout(1500)
  
  const path = join(OUTPUT_DIR, filename)
  await page.screenshot({ path, fullPage: false })
  await browser.close()
  
  const stats = require('fs').statSync(path)
  const kb = (stats.size / 1024).toFixed(1)
  console.log(`✓ ${filename} - ${kb}KB`)
}

(async () => {
  console.log('\\nRendering mobile card with proper sentinel trigger...\\n')
  // Scroll position to show leak 3 bottom, blur, then card
  await screenshot(lockedHtml, 'locked-mobile-390-card.png', 1350)
  console.log(`\\n✓ Saved to ${OUTPUT_DIR}\\n`)
})()
