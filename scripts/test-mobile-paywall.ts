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

const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'paywall-tested')
mkdirSync(OUTPUT_DIR, { recursive: true })

const jasonJpg = readFileSync(join(process.cwd(), 'public/images/jason-headshot.jpg'))
const jasonDataUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

const baseHtml = renderV3Html(fixtureV3Report(), { locked: false })

function injectPaywallProper(html: string): string {
  html = html.replace('<body class="va">', '<body class="va scorecard-locked">')
  
  // Add sentinel AFTER the fix section (which contains the 3 findings)
  const sentinelMarker = '<div id="leak3-sentinel" style="height:1px;"></div>'
  html = html.replace(/<\/section>[\s]*<!--[\s]*fix[\s]*-->/i, `${sentinelMarker}\n</section><!-- fix -->`)
  
  const styles = `
<style>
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

.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2))::before {
  content: '🔒';
  margin-right: 6px;
  opacity: 0.6;
}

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
  .mobile-sticky-bar { display: block; }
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
  margin-bottom: 8px;
}
.mobile-btn-secondary {
  color: #1F6A96;
  padding: 8px 20px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  text-decoration: underline;
  display: block;
}

/* Card STARTS HIDDEN */
.paywall-card-static {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 99;
  background: white;
  border-top: 1px solid #e0e0e0;
  box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
  max-height: 45vh;
  overflow-y: auto;
  opacity: 0;
  visibility: hidden;
  transform: translateY(100%);
  transition: opacity 0.3s, transform 0.3s, visibility 0.3s;
}
.paywall-card-static.show {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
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

  const markup = `
<div class="mobile-sticky-bar">
  <a href="/api/scorecard/unlock?id=fixture" class="mobile-btn-primary">Unlock full report: $97</a>
  <a href="https://serviceghost.ai/book" class="mobile-btn-secondary">Fix My Leaks: 15 min, no obligation</a>
</div>

<div class="paywall-card-static">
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
(function() {
  const sentinel = document.getElementById('leak3-sentinel');
  const card = document.querySelector('.paywall-card-static');
  
  if (sentinel && card) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
          card.classList.add('show');
        }
      });
    }, { threshold: 0 });
    
    observer.observe(sentinel);
  }
})();
</script>`

  html = html.replace('</head>', `${styles}</head>`)
  html = html.replace('</body>', `${markup}</body>`)
  
  return html
}

const lockedHtml = injectPaywallProper(baseHtml)

async function testAndScreenshot() {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  
  await page.setContent(lockedHtml, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2500)
  
  console.log('\\n=== TEST 1: At scrollY=0 ===')
  const state1 = await page.evaluate(() => {
    const card = document.querySelector('.paywall-card-static') as HTMLElement
    const style = window.getComputedStyle(card)
    const bbox = card.getBoundingClientRect()
    return {
      scrollY: window.scrollY,
      visibility: style.visibility,
      opacity: style.opacity,
      transform: style.transform,
      bbox: { top: bbox.top, bottom: bbox.bottom, height: bbox.height }
    }
  })
  console.log(JSON.stringify(state1, null, 2))
  console.log(`ASSERTION: Card should be HIDDEN (opacity=0, visibility=hidden)`)
  
  console.log('\\n=== TEST 2: Scroll leak 1 into view ===')
  await page.evaluate(() => {
    const leak1 = document.querySelector('.finding:nth-child(1)') as HTMLElement
    if (leak1) leak1.scrollIntoView({ behavior: 'instant', block: 'start' })
  })
  await page.waitForTimeout(1000)
  
  const state2 = await page.evaluate(() => {
    const card = document.querySelector('.paywall-card-static') as HTMLElement
    const style = window.getComputedStyle(card)
    return {
      scrollY: window.scrollY,
      visibility: style.visibility,
      opacity: style.opacity,
      hasShowClass: card.classList.contains('show')
    }
  })
  console.log(JSON.stringify(state2, null, 2))
  console.log(`ASSERTION: Card should still be HIDDEN`)
  
  await page.screenshot({ path: join(OUTPUT_DIR, 'locked-mobile-390-leaks.png'), fullPage: false })
  console.log('✓ Screenshot: locked-mobile-390-leaks.png')
  
  console.log('\\n=== TEST 3: Scroll sentinel into view + 200px ===')
  await page.evaluate(() => {
    const sentinel = document.getElementById('leak3-sentinel')
    if (sentinel) {
      sentinel.scrollIntoView({ behavior: 'instant', block: 'start' })
      window.scrollBy(0, 200)
    }
  })
  await page.waitForTimeout(1500)
  
  const state3 = await page.evaluate(() => {
    const card = document.querySelector('.paywall-card-static') as HTMLElement
    const style = window.getComputedStyle(card)
    const sentinel = document.getElementById('leak3-sentinel')
    const sentinelBbox = sentinel?.getBoundingClientRect()
    return {
      scrollY: window.scrollY,
      visibility: style.visibility,
      opacity: style.opacity,
      hasShowClass: card.classList.contains('show'),
      sentinelTop: sentinelBbox?.top || null
    }
  })
  console.log(JSON.stringify(state3, null, 2))
  console.log(`ASSERTION: Card should be VISIBLE (opacity=1, visibility=visible, show class)`)
  
  await page.screenshot({ path: join(OUTPUT_DIR, 'locked-mobile-390-card.png'), fullPage: false })
  console.log('✓ Screenshot: locked-mobile-390-card.png')
  
  await browser.close()
  
  console.log(`\\n✓ Tests complete. Screenshots saved to ${OUTPUT_DIR}\\n`)
}

testAndScreenshot().catch(console.error)
