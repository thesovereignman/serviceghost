/**
 * Capture mobile + desktop screenshots of Ultimate Scorecard
 */

import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

async function main() {
  const browser = await chromium.launch()
  const context = await browser.newContext()
  
  // Create screenshots directory
  const screenshotsDir = join(process.cwd(), 'docs', 'screenshots', 'scorecard-v2')
  await mkdir(screenshotsDir, { recursive: true })
  
  const url = 'http://localhost:3000/scorecard/advanced-prop-tech'
  
  console.log('📸 Capturing screenshots...\n')
  
  // Mobile screenshot
  console.log('📱 Mobile (390x844)...')
  const mobilePage = await context.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  })
  await mobilePage.goto(url, { waitUntil: 'networkidle' })
  await mobilePage.waitForTimeout(1000) // Let animations settle
  await mobilePage.screenshot({
    path: join(screenshotsDir, 'mobile-hero.png'),
    fullPage: true,
  })
  console.log('✅ Saved: docs/screenshots/scorecard-v2/mobile-hero.png\n')
  await mobilePage.close()
  
  // Desktop screenshot
  console.log('🖥️  Desktop (1440x900)...')
  const desktopPage = await context.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  })
  await desktopPage.goto(url, { waitUntil: 'networkidle' })
  await desktopPage.waitForTimeout(1000)
  await desktopPage.screenshot({
    path: join(screenshotsDir, 'desktop-hero.png'),
    fullPage: true,
  })
  console.log('✅ Saved: docs/screenshots/scorecard-v2/desktop-hero.png\n')
  
  // Desktop with categories expanded
  console.log('🖥️  Desktop with expanded categories...')
  // Expand first category
  await desktopPage.locator('details.category').first().click()
  await desktopPage.waitForTimeout(500)
  await desktopPage.screenshot({
    path: join(screenshotsDir, 'desktop-expanded.png'),
    fullPage: true,
  })
  console.log('✅ Saved: docs/screenshots/scorecard-v2/desktop-expanded.png\n')
  
  await desktopPage.close()
  await browser.close()
  
  console.log('✅ All screenshots captured!')
  console.log('\nFiles:')
  console.log('  - docs/screenshots/scorecard-v2/mobile-hero.png')
  console.log('  - docs/screenshots/scorecard-v2/desktop-hero.png')
  console.log('  - docs/screenshots/scorecard-v2/desktop-expanded.png')
}

main().catch(console.error)
