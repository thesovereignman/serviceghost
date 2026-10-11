#!/usr/bin/env tsx
/**
 * Screenshot the Scorecard V3 paywall at different viewports and states
 * Usage: tsx scripts/screenshot-paywall.ts
 */

import { chromium } from 'playwright'
import { join } from 'path'

const FIXTURE_URL = 'http://localhost:3000/scorecard/AUTOFLOW_FIXTURE_ID/v3'
const OUTPUT_DIR = join(process.cwd(), 'screenshots/paywall')

async function main() {
  const browser = await chromium.launch()
  
  try {
    // Desktop (1440px)
    const desktopPage = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await desktopPage.goto(FIXTURE_URL)
    
    // At the fold
    await desktopPage.screenshot({ 
      path: join(OUTPUT_DIR, 'desktop-1440-fold.png'), 
      fullPage: false 
    })
    
    // Scroll to reveal paywall card
    await desktopPage.evaluate(() => window.scrollBy(0, 1200))
    await desktopPage.waitForTimeout(500)
    await desktopPage.screenshot({ 
      path: join(OUTPUT_DIR, 'desktop-1440-paywall.png'), 
      fullPage: false 
    })
    
    await desktopPage.close()
    
    // Mobile (390px)
    const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } })
    await mobilePage.goto(FIXTURE_URL)
    
    // At the fold
    await mobilePage.screenshot({ 
      path: join(OUTPUT_DIR, 'mobile-390-fold.png'), 
      fullPage: false 
    })
    
    // Scroll to reveal paywall
    await mobilePage.evaluate(() => window.scrollBy(0, 1000))
    await mobilePage.waitForTimeout(500)
    await mobilePage.screenshot({ 
      path: join(OUTPUT_DIR, 'mobile-390-paywall.png'), 
      fullPage: false 
    })
    
    await mobilePage.close()
    
    // Unlocked state (simulate)
    const unlockedPage = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await unlockedPage.goto(FIXTURE_URL + '?unlocked=true')
    
    // Full page unlocked
    await unlockedPage.screenshot({ 
      path: join(OUTPUT_DIR, 'desktop-1440-unlocked.png'), 
      fullPage: true 
    })
    
    await unlockedPage.close()
    
    console.log('✓ Screenshots saved to', OUTPUT_DIR)
  } finally {
    await browser.close()
  }
}

main().catch(console.error)
