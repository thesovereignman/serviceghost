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

async function testAndScreenshot() {
  const browser = await chromium.launch()
  
  // Mobile 390px
  console.log('\n=== MOBILE 390px ===')
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await mobile.goto('http://localhost:3000/scorecard/fixture/v3')
  await waitForReady(mobile)
  
  console.log('Test 1: scrollY=0')
  const m1 = await mobile.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(m1, m1.opacity === '0' ? '✓' : '✗')
  
  console.log('Test 2: Leak 1 visible')
  await mobile.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await mobile.waitForTimeout(1500)
  await waitForReady(mobile)
  const m2 = await mobile.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity, show: c.classList.contains('show') }
  })
  console.log(m2, m2.opacity === '0' ? '✓' : '✗')
  
  await mobile.screenshot({ path: join(OUT, 'locked-mobile-390-leaks.png'), fullPage: false })
  console.log('Screenshot: locked-mobile-390-leaks.png')
  
  console.log('Test 3: Sentinel past top')
  await mobile.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
  })
  await mobile.waitForTimeout(2000)
  await waitForReady(mobile)
  const m3 = await mobile.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    const s = document.getElementById('leak3-sentinel')
    return {
      scrollY, opacity: getComputedStyle(c).opacity,
      show: c.classList.contains('show'),
      sTop: s?.getBoundingClientRect().top
    }
  })
  console.log(m3, m3.opacity === '1' ? '✓' : '✗')
  
  await mobile.screenshot({ path: join(OUT, 'locked-mobile-390-card.png'), fullPage: false })
  console.log('Screenshot: locked-mobile-390-card.png')
  
  await mobile.close()
  
  // Desktop 1440px
  console.log('\n=== DESKTOP 1440px ===')
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await desktop.goto('http://localhost:3000/scorecard/fixture/v3')
  await waitForReady(desktop)
  
  console.log('Test 1: scrollY=0')
  const d1 = await desktop.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(d1, d1.opacity === '0' ? '✓' : '✗')
  
  console.log('Test 2: Leak 1 visible')
  await desktop.evaluate(() => document.querySelector('.finding')?.scrollIntoView({ block: 'start' }))
  await desktop.waitForTimeout(1500)
  await waitForReady(desktop)
  const d2 = await desktop.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    return { scrollY, opacity: getComputedStyle(c).opacity }
  })
  console.log(d2, d2.opacity === '0' ? '✓' : '✗')
  
  await desktop.screenshot({ path: join(OUT, 'locked-desktop-1440-fold.png'), fullPage: false })
  console.log('Screenshot: locked-desktop-1440-fold.png')
  
  console.log('Test 3: Sentinel past top')
  await desktop.evaluate(() => {
    const s = document.getElementById('leak3-sentinel')
    if (s) { s.scrollIntoView({ block: 'start' }); scrollBy(0, 1000); }
  })
  await desktop.waitForTimeout(2000)
  await waitForReady(desktop)
  const d3 = await desktop.evaluate(() => {
    const c = document.querySelector('.paywall-card-static') as HTMLElement
    const s = document.getElementById('leak3-sentinel')
    return { scrollY, opacity: getComputedStyle(c).opacity, sTop: s?.getBoundingClientRect().top }
  })
  console.log(d3, d3.opacity === '1' ? '✓' : '✗')
  
  await desktop.screenshot({ path: join(OUT, 'locked-desktop-1440-card.png'), fullPage: false })
  console.log('Screenshot: locked-desktop-1440-card.png')
  
  await desktop.close()
  await browser.close()
  
  console.log('\n=== Verification ===')
  const files = [
    'locked-mobile-390-leaks.png',
    'locked-mobile-390-card.png',
    'locked-desktop-1440-fold.png',
    'locked-desktop-1440-card.png'
  ]
  
  for (const f of files) {
    const path = join(OUT, f)
    const stat = statSync(path)
    const kb = (stat.size / 1024).toFixed(1)
    const ok = stat.size > 100 * 1024
    console.log(`${f}: ${kb} KB ${ok ? '✓' : '✗ FAIL <100KB'}`)
  }
  
  const m1Buf = readFileSync(join(OUT, 'locked-mobile-390-leaks.png'))
  const m2Buf = readFileSync(join(OUT, 'locked-mobile-390-card.png'))
  const d1Buf = readFileSync(join(OUT, 'locked-desktop-1440-fold.png'))
  const d2Buf = readFileSync(join(OUT, 'locked-desktop-1440-card.png'))
  
  console.log('\nIdentical check:')
  console.log(`Mobile pair identical: ${m1Buf.equals(m2Buf) ? '✗ FAIL' : '✓'}`)
  console.log(`Desktop pair identical: ${d1Buf.equals(d2Buf) ? '✗ FAIL' : '✓'}`)
  
  console.log(`\n✅ Saved to ${OUT}\n`)
}

testAndScreenshot().catch(console.error)
