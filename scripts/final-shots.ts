#!/usr/bin/env tsx
import { chromium } from 'playwright'
import { mkdirSync, statSync, readFileSync } from 'fs'
import { join } from 'path'

const OUT = '/opt/cursor/artifacts/scorecard-v3-locked5'
mkdirSync(OUT, { recursive: true })

async function waitForReady(page: any) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => {
    return Promise.all(
      Array.from(document.images)
        .filter(img => !img.complete)
        .map(img => new Promise(resolve => {
          img.onload = img.onerror = resolve
        }))
    )
  })
  await page.waitForTimeout(2000)
}

async function run() {
  const browser = await chromium.launch()
  
  // Mobile 390px
  console.log('\n=== MOBILE 390px ===')
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await m.goto('http://localhost:3000/scorecard/fixture/v3')
  await m.waitForSelector('.paywall-card-static', { state: 'attached', timeout: 10000 })
  await waitForReady(m)
  
  console.log('Step 1: scrollY=0')
  const m1 = await m.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: c ? getComputedStyle(c).opacity : null }
  })
  console.log(m1, m1.opacity === '0' ? '✓' : '✗')
  
  console.log('Step 2: Leak 1 visible')
  await m.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await m.waitForTimeout(1500)
  await waitForReady(m)
  const m2 = await m.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: c ? getComputedStyle(c).opacity : null }
  })
  console.log(m2, m2.opacity === '0' ? '✓' : '✗')
  await m.screenshot({ path: join(OUT, 'locked-mobile-390-leaks.png') })
  console.log('✓ locked-mobile-390-leaks.png')
  
  console.log('Step 3: Sentinel past')
  await m.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
  })
  await m.waitForTimeout(2000)
  await waitForReady(m)
  const m3 = await m.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: c ? getComputedStyle(c).opacity : null }
  })
  console.log(m3, m3.opacity === '1' ? '✓' : '✗')
  await m.screenshot({ path: join(OUT, 'locked-mobile-390-card.png') })
  console.log('✓ locked-mobile-390-card.png')
  await m.close()
  
  // Desktop 1440px
  console.log('\n=== DESKTOP 1440px ===')
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await d.goto('http://localhost:3000/scorecard/fixture/v3')
  await d.waitForSelector('.paywall-card-static', { state: 'attached', timeout: 10000 })
  await waitForReady(d)
  
  console.log('Step 1: scrollY=0')
  const d1 = await d.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: c ? getComputedStyle(c).opacity : null }
  })
  console.log(d1, d1.opacity === '0' ? '✓' : '✗')
  
  console.log('Step 2: Leak 1 visible')
  await d.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await d.waitForTimeout(1500)
  await waitForReady(d)
  const d2 = await d.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: c ? getComputedStyle(c).opacity : null }
  })
  console.log(d2, d2.opacity === '0' ? '✓' : '✗')
  await d.screenshot({ path: join(OUT, 'locked-desktop-1440-fold.png') })
  console.log('✓ locked-desktop-1440-fold.png')
  
  console.log('Step 3: Sentinel past')
  await d.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
  })
  await d.waitForTimeout(2000)
  await waitForReady(d)
  const d3 = await d.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: c ? getComputedStyle(c).opacity : null }
  })
  console.log(d3, d3.opacity === '1' ? '✓' : '✗')
  await d.screenshot({ path: join(OUT, 'locked-desktop-1440-card.png') })
  console.log('✓ locked-desktop-1440-card.png')
  await d.close()
  await browser.close()
  
  console.log('\n=== Verification ===')
  const files = [
    'locked-mobile-390-leaks.png',
    'locked-mobile-390-card.png',
    'locked-desktop-1440-fold.png',
    'locked-desktop-1440-card.png'
  ]
  
  for (const f of files) {
    const p = join(OUT, f)
    const st = statSync(p)
    const kb = (st.size / 1024).toFixed(1)
    const ok = st.size > 100 * 1024
    console.log(`${f}: ${kb} KB ${ok ? '✓' : '✗ <100KB'}`)
  }
  
  const mobLeaks = readFileSync(join(OUT, 'locked-mobile-390-leaks.png'))
  const mobCard = readFileSync(join(OUT, 'locked-mobile-390-card.png'))
  const deskFold = readFileSync(join(OUT, 'locked-desktop-1440-fold.png'))
  const deskCard = readFileSync(join(OUT, 'locked-desktop-1440-card.png'))
  
  console.log('\nIdentical check:')
  console.log(`Mobile pair: ${mobLeaks.equals(mobCard) ? '✗ IDENTICAL' : '✓ Different'}`)
  console.log(`Desktop pair: ${deskFold.equals(deskCard) ? '✗ IDENTICAL' : '✓ Different'}`)
  console.log(`\n✅ Saved to ${OUT}\n`)
}

run().catch(console.error)
