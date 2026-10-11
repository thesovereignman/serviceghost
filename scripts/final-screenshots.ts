#!/usr/bin/env tsx
import { chromium } from 'playwright'
import { mkdirSync } from 'fs'
import { join } from 'path'

const OUT = '/opt/cursor/artifacts/scorecard-v3-locked4'
mkdirSync(OUT, { recursive: true })

async function takeScreenshots() {
  const browser = await chromium.launch()
  
  // Desktop 1440px
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await desktop.goto('http://localhost:3000/scorecard/fixture/v3', { waitUntil: 'networkidle' })
  await desktop.waitForTimeout(3000)
  
  console.log('📸 Desktop: Page loaded')
  await desktop.screenshot({ path: join(OUT, 'locked-desktop-1440-fold.png'), fullPage: false })
  console.log('✓ locked-desktop-1440-fold.png')
  
  await desktop.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); window.scrollBy(0, 1000); }
  })
  await desktop.waitForTimeout(2000)
  await desktop.screenshot({ path: join(OUT, 'locked-desktop-1440-card.png'), fullPage: false })
  console.log('✓ locked-desktop-1440-card.png')
  
  await desktop.close()
  
  // Mobile 390px
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await mobile.goto('http://localhost:3000/scorecard/fixture/v3', { waitUntil: 'networkidle' })
  await mobile.waitForTimeout(3000)
  
  console.log('📸 Mobile: Page loaded')
  await mobile.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await mobile.waitForTimeout(1500)
  await mobile.screenshot({ path: join(OUT, 'locked-mobile-390-leaks.png'), fullPage: false })
  console.log('✓ locked-mobile-390-leaks.png')
  
  await mobile.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); window.scrollBy(0, 1000); }
  })
  await mobile.waitForTimeout(2000)
  await mobile.screenshot({ path: join(OUT, 'locked-mobile-390-card.png'), fullPage: false })
  console.log('✓ locked-mobile-390-card.png')
  
  await mobile.close()
  await browser.close()
  
  console.log(`\n✅ All screenshots saved to ${OUT}\n`)
}

takeScreenshots().catch((e) => {
  console.error('Screenshot error:', e)
  process.exit(1)
})
