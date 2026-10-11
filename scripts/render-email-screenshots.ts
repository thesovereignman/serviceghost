#!/usr/bin/env tsx
/**
 * Render email HTML files as PNG screenshots at desktop (600px) and mobile (375px).
 */

import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'fs'
import { join } from 'path'

const HTML_DIR = join(process.cwd(), 'artifacts', 'email-html')
const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'email-previews')

mkdirSync(OUTPUT_DIR, { recursive: true })

async function renderScreenshot(htmlPath: string, outputFilename: string, width: number) {
  const html = readFileSync(htmlPath, 'utf-8')
  const browser = await chromium.launch()
  const page = await browser.newPage({
    viewport: { width, height: 1200 },
    deviceScaleFactor: 2,
  })

  await page.setContent(html, { waitUntil: 'networkidle' })
  
  // Wait for images to load
  await page.waitForTimeout(2000)

  const outputPath = join(OUTPUT_DIR, outputFilename)
  await page.screenshot({ path: outputPath, fullPage: true })
  
  await browser.close()
  console.log(`✓ Rendered ${outputFilename} at ${width}px`)
}

async function main() {
  console.log('\nRendering email screenshots...\n')

  // Teaser email
  await renderScreenshot(
    join(HTML_DIR, 'teaser.html'),
    'teaser-desktop-600px.png',
    600
  )
  await renderScreenshot(
    join(HTML_DIR, 'teaser.html'),
    'teaser-mobile-375px.png',
    375
  )

  // Unlock email
  await renderScreenshot(
    join(HTML_DIR, 'unlock.html'),
    'unlock-desktop-600px.png',
    600
  )
  await renderScreenshot(
    join(HTML_DIR, 'unlock.html'),
    'unlock-mobile-375px.png',
    375
  )

  console.log(`\n✓ All screenshots saved to ${OUTPUT_DIR}\n`)
}

main().catch((err) => {
  console.error('Failed to render screenshots:', err)
  process.exit(1)
})
