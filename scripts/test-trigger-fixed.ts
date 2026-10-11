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
  await page.waitForTimeout(1500)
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
</div>
<script>
(function() {
  const sentinel = document.getElementById('leak3-sentinel');
  const card = document.querySelector('.paywall-card');
  if (!sentinel || !card) {
    console.log('Missing sentinel or card');
    return;
  }
  
  console.log('Observer initialized');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const rect = entry.boundingClientRect;
      console.log('Sentinel intersection:', { 
        isIntersecting: entry.isIntersecting, 
        top: rect.top,
        hasShow: card.classList.contains('show')
      });
      
      // Show card when sentinel has scrolled past (is above viewport)
      if (!entry.isIntersecting && rect.top < 0) {
        console.log('Adding show class');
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
    
    // Insert sentinel right after the </section> that closes #fix
    html = html.replace(
      /<\/section>(?=[\s\n]*<section[^>]*id="ai")/,
      '</section>\n<div id="leak3-sentinel"></div>'
    )
    
    html = html.replace('</head>', `${styles}</head>`)
    html = html.replace('</body>', `${markup}</body>`)
    
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 2 })
    await page.setContent(html, { waitUntil: 'networkidle' })
    await waitForReady(page)
    
    // (a) Top of page - no card
    console.log('  (a) Top of page...')
    const topCheck = await page.evaluate(() => {
      const card = document.querySelector('.paywall-card') as HTMLElement
      const sentinel = document.getElementById('leak3-sentinel')
      return {
        scrollY: window.scrollY,
        cardHasShow: card?.classList.contains('show') || false,
        sentinelExists: !!sentinel
      }
    })
    console.log(`    scrollY=${topCheck.scrollY}, sentinel=${topCheck.sentinelExists ? '✓' : '✗'}, card visible=${topCheck.cardHasShow ? '✗ FAIL' : '✓'}`)
    await page.screenshot({ path: join(OUT, `${size.name}-a-top.png`) })
    
    // (b) Leak 3 visible - no card
    console.log('  (b) Leak 3 visible...')
    await page.evaluate(() => {
      const leaks = Array.from(document.querySelectorAll('.finding'))
      if (leaks[2]) {
        leaks[2].scrollIntoView({ block: 'center' })
      }
    })
    await page.waitForTimeout(1000)
    
    const leak3Check = await page.evaluate(() => {
      const card = document.querySelector('.paywall-card') as HTMLElement
      const leak3 = document.querySelectorAll('.finding')[2] as HTMLElement
      const leak3Rect = leak3?.getBoundingClientRect()
      const sentinel = document.getElementById('leak3-sentinel')
      const sentinelRect = sentinel?.getBoundingClientRect()
      return {
        scrollY: Math.round(window.scrollY),
        leak3InView: leak3Rect && leak3Rect.top >= 0 && leak3Rect.bottom <= window.innerHeight,
        cardHasShow: card?.classList.contains('show') || false,
        sentinelTop: Math.round(sentinelRect?.top || 0)
      }
    })
    console.log(`    scrollY=${leak3Check.scrollY}, leak3 in view=${leak3Check.leak3InView ? '✓' : '?'}, sentinel top=${leak3Check.sentinelTop}, card visible=${leak3Check.cardHasShow ? '✗ FAIL' : '✓'}`)
    await page.screenshot({ path: join(OUT, `${size.name}-b-leak3.png`) })
    
    // (c) Past leak 3 - card showing
    console.log('  (c) Past leak 3 (card showing)...')
    await page.evaluate(() => {
      const sentinel = document.getElementById('leak3-sentinel')
      if (sentinel) {
        sentinel.scrollIntoView({ block: 'start' })
        window.scrollBy(0, 500)
      }
    })
    await page.waitForTimeout(1500)
    
    const pastCheck = await page.evaluate(() => {
      const card = document.querySelector('.paywall-card') as HTMLElement
      const btn1 = document.querySelector('.btn1') as HTMLElement
      const btn2 = document.querySelector('.btn2') as HTMLElement
      const sentinel = document.getElementById('leak3-sentinel')
      const vH = window.innerHeight
      const btn1Rect = btn1?.getBoundingClientRect()
      const btn2Rect = btn2?.getBoundingClientRect()
      const sentinelRect = sentinel?.getBoundingClientRect()
      
      return {
        scrollY: Math.round(window.scrollY),
        sentinelTop: Math.round(sentinelRect?.top || 0),
        cardHasShow: card?.classList.contains('show') || false,
        btn1Visible: btn1Rect ? (btn1Rect.top >= 0 && btn1Rect.bottom <= vH) : false,
        btn2Visible: btn2Rect ? (btn2Rect.top >= 0 && btn2Rect.bottom <= vH) : false,
        btn1Height: Math.round(btn1Rect?.height || 0),
        btn2Height: Math.round(btn2Rect?.height || 0)
      }
    })
    console.log(`    scrollY=${pastCheck.scrollY}, sentinel top=${pastCheck.sentinelTop}, card visible=${pastCheck.cardHasShow ? '✓' : '✗ FAIL'}`)
    console.log(`    btn1 visible=${pastCheck.btn1Visible ? '✓' : '✗'} (${pastCheck.btn1Height}px), btn2 visible=${pastCheck.btn2Visible ? '✓' : '✗'} (${pastCheck.btn2Height}px)`)
    await page.screenshot({ path: join(OUT, `${size.name}-c-card.png`) })
    
    await page.close()
  }
  
  await browser.close()
  
  console.log('\n=== File Verification ===')
  for (const size of sizes) {
    for (const shot of ['a-top', 'b-leak3', 'c-card']) {
      const file = `${size.name}-${shot}.png`
      const st = statSync(join(OUT, file))
      const kb = (st.size / 1024).toFixed(1)
      console.log(`${file}: ${kb} KB ${st.size > 50 * 1024 ? '✓' : '✗'}`)
    }
  }
  
  console.log(`\n✅ Saved to ${OUT}\n`)
}

run().catch(console.error)
