#!/usr/bin/env tsx
/**
 * Screenshot the unlocked Scorecard V3 page at different viewports
 * Usage: tsx scripts/screenshot-unlocked.ts
 */

import { chromium } from 'playwright'
import { join } from 'path'

const FIXTURE_URL = 'http://localhost:3000/scorecard/AUTOFLOW_FIXTURE_ID/v3?unlocked=true'
const OUTPUT_DIR = join(process.cwd(), 'screenshots/paywall')

async function main() {
  const browser = await chromium.launch()
  
  try {
    // Desktop (1440px) - unlocked with booking sections
    const desktopPage = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await desktopPage.goto(FIXTURE_URL)
    
    // At the fold (showing banner)
    await desktopPage.screenshot({ 
      path: join(OUTPUT_DIR, 'desktop-1440-unlocked-fold.png'), 
      fullPage: false 
    })
    
    // Scroll to bottom (showing booking CTA)
    await desktopPage.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await desktopPage.waitForTimeout(500)
    await desktopPage.screenshot({ 
      path: join(OUTPUT_DIR, 'desktop-1440-unlocked-bottom.png'), 
      fullPage: false 
    })
    
    await desktopPage.close()
    
    // Mobile (390px) - unlocked
    const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } })
    await mobilePage.goto(FIXTURE_URL)
    
    // At the fold
    await mobilePage.screenshot({ 
      path: join(OUTPUT_DIR, 'mobile-390-unlocked-fold.png'), 
      fullPage: false 
    })
    
    // Scroll to bottom
    await mobilePage.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await mobilePage.waitForTimeout(500)
    await mobilePage.screenshot({ 
      path: join(OUTPUT_DIR, 'mobile-390-unlocked-bottom.png'), 
      fullPage: false 
    })
    
    await mobilePage.close()
    
    console.log('✓ Unlocked screenshots saved to', OUTPUT_DIR)
  } finally {
    await browser.close()
  }
}

main().catch(console.error)
