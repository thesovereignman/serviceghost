#!/usr/bin/env tsx
/**
 * Render email previews at desktop (600px) and mobile (375px) using Playwright.
 * Generates PNGs for teaser and unlock emails using fixture report data.
 * 
 * Usage: npx tsx scripts/render-email-previews.ts
 * 
 * Note: This script loads the template functions directly to avoid env validation.
 */

import { chromium } from 'playwright'
import { mkdirSync, writeFileSync, readFileSync } from 'fs'
import { join } from 'path'

// Mock environment to avoid validation errors in non-production scripts
process.env.DATABASE_URL = 'postgresql://mock'
process.env.APP_PASSWORD = 'mock'
process.env.SESSION_SECRET = 'mock'
process.env.NEXT_PUBLIC_APP_URL = 'https://serviceghost.ai'
process.env.APIFY_TOKEN = 'mock'
process.env.APIFY_WEBHOOK_SECRET = 'mock'
process.env.CRON_SECRET = 'mock'

import { fixtureReport } from '@/lib/scorecard/autoflow/fixture-report'
import { generateScorecardTeaserEmailV3, generateUnlockReceiptEmailV3 } from '@/lib/email/templates-v3'

const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'email-previews')

async function renderEmailPreview(
  html: string,
  filename: string,
  width: number,
  height = 1200
) {
  const browser = await chromium.launch()
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2, // Retina
  })

  await page.setContent(html, { waitUntil: 'networkidle' })
  
  // Wait for images to load
  await page.evaluate(() => {
    return Promise.all(
      Array.from(document.images)
        .filter((img) => !img.complete)
        .map(
          (img) =>
            new Promise((resolve) => {
              img.addEventListener('load', resolve)
              img.addEventListener('error', resolve)
            })
        )
    )
  })

  const outputPath = join(OUTPUT_DIR, filename)
  await page.screenshot({ path: outputPath, fullPage: true })
  
  await browser.close()
  console.log(`✓ Rendered ${filename} at ${width}px`)
}

async function main() {
  mkdirSync(OUTPUT_DIR, { recursive: true })
  
  const payload = fixtureReport.payload
  const leadId = fixtureReport.id
  const name = 'Marcus Chen'
  const businessName = payload.businessName
  const score = payload.result.scores.total
  const verdict = payload.verdict
  const teaserUrl = `https://serviceghost.ai/scorecard/${leadId}/v3`
  const reportUrl = `https://serviceghost.ai/scorecard/${leadId}/v3?unlocked=true`
  const bookUrl = 'https://serviceghost.ai/book'

  // Top 3 leaks with title and comparison
  const leaks = payload.findings.slice(0, 3).map((f) => ({
    title: f.title,
    comparison: f.fact,
  }))

  console.log('\nRendering email previews using fixture report...\n')

  // 1. Teaser email
  const { html: teaserHtml } = generateScorecardTeaserEmailV3({
    name,
    businessName,
    website: payload.websiteLabel,
    score,
    verdict,
    leaks,
    teaserUrl,
    bookUrl,
    leadId,
  })

  await renderEmailPreview(teaserHtml, 'teaser-desktop-600px.png', 600)
  await renderEmailPreview(teaserHtml, 'teaser-mobile-375px.png', 375)

  // 2. Unlock/Receipt email
  const { html: unlockHtml } = generateUnlockReceiptEmailV3({
    name,
    businessName,
    score,
    reportUrl,
    bookUrl,
    leadId,
  })

  await renderEmailPreview(unlockHtml, 'unlock-desktop-600px.png', 600)
  await renderEmailPreview(unlockHtml, 'unlock-mobile-375px.png', 375)

  // Write HTML samples
  writeFileSync(join(OUTPUT_DIR, 'teaser.html'), teaserHtml, 'utf-8')
  writeFileSync(join(OUTPUT_DIR, 'unlock.html'), unlockHtml, 'utf-8')

  console.log(`\n✓ All previews saved to ${OUTPUT_DIR}\n`)
}

main().catch((err) => {
  console.error('Failed to render email previews:', err)
  process.exit(1)
})
