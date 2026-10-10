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

const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'paywall-screenshots-final')
mkdirSync(OUTPUT_DIR, { recursive: true })

const fixtureHtml = renderV3Html(fixtureV3Report(), { locked: false })

async function screenshot(html: string, filename: string, width: number, scroll?: number) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width, height: width === 1440 ? 900 : 844 }, deviceScaleFactor: 2 })
  
  // Set content and wait for everything
  await page.setContent(html, { waitUntil: 'networkidle' })
  await page.waitForTimeout(3000) // Wait for fonts to load
  
  if (scroll) {
    await page.evaluate((px) => window.scrollBy(0, px), scroll)
    await page.waitForTimeout(1000) // Wait for animations
  }
  
  const path = join(OUTPUT_DIR, filename)
  await page.screenshot({ path, fullPage: false })
  await browser.close()
  
  const stats = require('fs').statSync(path)
  console.log(`✓ ${filename} (${width}px${scroll ? `, scrolled ${scroll}px` : ''}) - ${(stats.size/1024).toFixed(1)}KB`)
  if (stats.size < 50000) {
    console.warn(`  ⚠ WARNING: File is <50KB, may be blank!`)
  }
}

(async () => {
  console.log('\nRendering paywall screenshots...\n')
  
  // Desktop screenshots
  await screenshot(fixtureHtml, 'paywall-desktop-1440-fold.png', 1440)
  await screenshot(fixtureHtml, 'paywall-desktop-1440-card.png', 1440, 1200)
  await screenshot(fixtureHtml, 'unlocked-desktop-1440-fold.png', 1440)
  
  // Mobile screenshots
  await screenshot(fixtureHtml, 'paywall-mobile-390-fold.png', 390)
  await screenshot(fixtureHtml, 'paywall-mobile-390-card.png', 390, 1000)
  await screenshot(fixtureHtml, 'unlocked-mobile-390-fold.png', 390)
  
  console.log(`\n✓ All paywall screenshots saved to ${OUTPUT_DIR}\n`)
})()
