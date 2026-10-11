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

const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'paywall-working')
mkdirSync(OUTPUT_DIR, { recursive: true })

const jasonJpg = readFileSync(join(process.cwd(), 'public/images/jason-headshot.jpg'))
const jasonDataUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

let html = renderV3Html(fixtureV3Report(), { locked: false })

// Place sentinel AFTER the fix section closes (right after </section> following "Fix these first")
html = html.replace(
  /<\/section>(?=[\s\n]*<section[^>]*id="ai")/,
  '</section>\n<div id="leak3-sentinel" style="height:1px;"></div>'
)

html = html.replace('<body class="va">', '<body class="va scorecard-locked">')

const styles = `<style>
.scorecard-locked .finding:nth-child(n+4),
.scorecard-locked section:not(#overview):not(#score):not(#fix) { position: relative; }
.scorecard-locked .finding:nth-child(n+4)::after,
.scorecard-locked section:not(#overview):not(#score):not(#fix)::after {
  content: ''; position: absolute; inset: 0;
  backdrop-filter: blur(8px);
  background: linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.9) 50%);
  pointer-events: none; z-index: 1;
}
.scorecard-locked .side .nv:not(:nth-child(1)):not(:nth-child(2))::before {
  content: '🔒'; margin-right: 6px; opacity: 0.6;
}
.mobile-sticky-bar {
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 98;
  background: white; border-top: 1px solid #e0e0e0;
  padding: 12px 16px; box-shadow: 0 -2px 10px rgba(0,0,0,0.1); display: none;
}
@media (max-width: 390px) { .mobile-sticky-bar { display: block; }}
.mobile-btn-primary {
  background: #1F6A96; color: white; padding: 12px 20px;
  font-size: 15px; font-weight: 600; border-radius: 6px;
  text-align: center; text-decoration: none; display: block; margin-bottom: 8px;
}
.mobile-btn-secondary {
  color: #1F6A96; padding: 8px; font-size: 14px; font-weight: 600;
  text-align: center; text-decoration: underline; display: block;
}
.paywall-card-static {
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 99;
  background: white; border-top: 1px solid #e0e0e0;
  box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
  max-height: 45vh; overflow-y: auto;
  opacity: 0; visibility: hidden; transform: translateY(100%);
  transition: opacity 0.3s, transform 0.3s, visibility 0.3s;
}
.paywall-card-static.show {
  opacity: 1; visibility: visible; transform: translateY(0);
}
.paywall-inner {
  max-width: 960px; margin: 0 auto; padding: 24px 16px;
  display: flex; flex-direction: column; align-items: center;
  gap: 16px; text-align: center;
}
.paywall-headshot {
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, #1F6A96 0%, #2980b9 100%); overflow: hidden;
}
.paywall-headshot img { width: 100%; height: 100%; object-fit: cover; }
.paywall-text h2 { margin: 0 0 8px; font-size: 20px; font-weight: 600; color: #1a1a1a; }
.paywall-text p { margin: 0; font-size: 15px; color: #4a4a4a; line-height: 1.5; }
.btn-unlock {
  background: #1F6A96; color: white; padding: 14px 24px;
  font-size: 16px; font-weight: 600; border-radius: 8px;
  text-align: center; text-decoration: none; display: block; width: 100%; line-height: 1.3;
}
.btn-call {
  color: #1F6A96; border: 2px solid #1F6A96; padding: 12px 24px;
  font-size: 15px; font-weight: 600; border-radius: 8px;
  text-align: center; text-decoration: none; display: block; width: 100%; background: white;
}
.credit-note { font-size: 13px; color: rgba(255,255,255,0.85); margin-top: 6px; font-weight: 400; }
</style>`

const markup = `<div class="mobile-sticky-bar">
  <a href="/api/scorecard/unlock?id=f" class="mobile-btn-primary">Unlock full report: $97</a>
  <a href="https://serviceghost.ai/book" class="mobile-btn-secondary">Fix My Leaks: 15 min</a>
</div>
<div class="paywall-card-static">
  <div class="paywall-inner">
    <div class="paywall-headshot"><img src="${jasonDataUri}" alt="Jason"></div>
    <div class="paywall-text">
      <h2>See exactly what's costing you customers</h2>
      <p>Your full report shows the AI search rankings, Maps grid, speed breakdown, and competitor analysis.</p>
    </div>
    <a href="/api/scorecard/unlock?id=f" class="btn-unlock">
      Unlock the full report: $97
      <div class="credit-note">Credited toward Ghost System within 30 days</div>
    </a>
    <a href="https://serviceghost.ai/book" class="btn-call">Fix My Leaks: 15 minutes</a>
  </div>
</div>
<script>
(function() {
  const sentinel = document.getElementById('leak3-sentinel');
  const card = document.querySelector('.paywall-card-static');
  if (sentinel && card) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting && e.boundingClientRect.top < 0) card.classList.add('show');
      });
    }, { threshold: 0 });
    obs.observe(sentinel);
  }
})();
</script>`

html = html.replace('</head>', `${styles}</head>`)
html = html.replace('</body>', `${markup}</body>`)

async function test() {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await p.setContent(html, { waitUntil: 'networkidle' })
  await p.waitForTimeout(2500)
  
  console.log('\\n=== TEST 1: scrollY=0 ===')
  const s1 = await p.evaluate(() => {
    const card = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(card).opacity }
  })
  console.log(s1, s1.opacity === '0' ? '✓ PASS' : '✗ FAIL')
  
  console.log('\\n=== TEST 2: Leak 1 visible ===')
  await p.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await p.waitForTimeout(1000)
  const s2 = await p.evaluate(() => {
    const card = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(card).opacity }
  })
  console.log(s2, s2.opacity === '0' ? '✓ PASS' : '✗ FAIL')
  await p.screenshot({ path: join(OUTPUT_DIR, 'locked-mobile-390-leaks.png') })
  console.log('Screenshot: locked-mobile-390-leaks.png')
  
  console.log('\\n=== TEST 3: Sentinel + 200px ===')
  await p.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 200); }
  })
  await p.waitForTimeout(1500)
  const s3 = await p.evaluate(() => {
    const card = document.querySelector('.paywall-card-static') as HTMLElement
    const s = document.getElementById('leak3-sentinel')
    return {
      scrollY, opacity: getComputedStyle(card).opacity,
      hasShow: card.classList.contains('show'),
      sentinelTop: s?.getBoundingClientRect().top
    }
  })
  console.log(s3, s3.opacity === '1' ? '✓ PASS' : '✗ FAIL')
  await p.screenshot({ path: join(OUTPUT_DIR, 'locked-mobile-390-card.png') })
  console.log('Screenshot: locked-mobile-390-card.png')
  
  await b.close()
  console.log(`\\n✓ Saved to ${OUTPUT_DIR}\\n`)
}

test().catch(console.error)
