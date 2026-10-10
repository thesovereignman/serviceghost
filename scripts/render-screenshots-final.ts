#!/usr/bin/env tsx
import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'

// Read image files and convert to data URIs
const jasonJpg = readFileSync(join(process.cwd(), 'public/images/jason-headshot.jpg'))
const jasonDataUri = `data:image/jpeg;base64,${jasonJpg.toString('base64')}`

const logoSvg = readFileSync(join(process.cwd(), 'public/brand/lockup-horizontal.svg'), 'utf-8')
const logoDataUri = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`

// Fix the email HTML to use data URIs
const teaserHtml = readFileSync(join(process.cwd(), 'artifacts/email-html/teaser.html'), 'utf-8')
  .replace(/http:\/\/localhost:3000\/brand\/lockup-horizontal\.svg/g, logoDataUri)
  .replace(/http:\/\/localhost:3000\/images\/jason-headshot\.jpg/g, jasonDataUri)

const unlockHtml = readFileSync(join(process.cwd(), 'artifacts/email-html/unlock.html'), 'utf-8')
  .replace(/http:\/\/localhost:3000\/brand\/lockup-horizontal\.svg/g, logoDataUri)
  .replace(/http:\/\/localhost:3000\/images\/jason-headshot\.jpg/g, jasonDataUri)

const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'email-previews-final')
mkdirSync(OUTPUT_DIR, { recursive: true})

async function screenshot(html: string, filename: string, width: number) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width, height: 1400 }, deviceScaleFactor: 2 })
  await page.setContent(html, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2000) // Wait for fonts
  const path = join(OUTPUT_DIR, filename)
  await page.screenshot({ path, fullPage: true })
  await browser.close()
  const stats = require('fs').statSync(path)
  console.log(`✓ ${filename} (${width}px) - ${(stats.size/1024).toFixed(1)}KB`)
  if (stats.size < 50000) {
    console.warn(`  ⚠ WARNING: File is <50KB, may be blank!`)
  }
}

(async () => {
  console.log('\nRendering email previews with embedded images...\n')
  await screenshot(teaserHtml, 'teaser-desktop-600px.png', 600)
  await screenshot(teaserHtml, 'teaser-mobile-375px.png', 375)
  await screenshot(unlockHtml, 'unlock-desktop-600px.png', 600)
  await screenshot(unlockHtml, 'unlock-mobile-375px.png', 375)
  console.log(`\n✓ All email previews saved to ${OUTPUT_DIR}\n`)
})()
