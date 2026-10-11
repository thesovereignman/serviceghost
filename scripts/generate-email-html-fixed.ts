#!/usr/bin/env tsx
/**
 * Generate email HTML files with real fixture data and proper images.
 */

import { mkdirSync, writeFileSync, readFileSync } from 'fs'
import { join } from 'path'

// Set mock env before imports
process.env.DATABASE_URL = 'postgresql://mock'
process.env.APP_PASSWORD = 'mock'
process.env.SESSION_SECRET = 'mock'
process.env.NEXT_PUBLIC_APP_URL = 'https://serviceghost.ai'
process.env.APIFY_TOKEN = 'mock'
process.env.APIFY_WEBHOOK_SECRET = 'mock'
process.env.CRON_SECRET = 'mock'

import { fixtureV3Report } from '../lib/scorecard/autoflow/fixture-report'

const OUTPUT_DIR = join(process.cwd(), 'artifacts', 'email-html')
mkdirSync(OUTPUT_DIR, { recursive: true })

// Brand colors
const BRAND = '#1F6A96'
const CANVAS = '#FAFAF7'
const CARD = '#FFFFFF'
const INK = '#16181D'
const BODY = '#3F4450'
const MUTED = '#6B7180'
const LINE = '#E7E6E1'

// Images will be served locally during preview
const JASON_HEADSHOT_URL = 'http://localhost:3000/images/jason-headshot.jpg'
const LOGO_URL = 'http://localhost:3000/brand/lockup-horizontal.svg'

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

// Get real fixture data
const fixtureReport = fixtureV3Report()
const payload = fixtureReport
const name = 'Marcus Chen'
const businessName = payload.businessName
const score = payload.result.scores.total
const verdict = payload.verdict

// Real leaks with measured facts
const leaks = payload.findings.slice(0, 3).map((f) => ({
  title: f.title,
  comparison: f.fact,
}))

const teaserUrl = 'https://serviceghost.ai/scorecard/fixture/v3'
const reportUrl = 'https://serviceghost.ai/scorecard/fixture/v3?unlocked=true'
const bookUrl = 'https://serviceghost.ai/book'

console.log('Using real fixture leaks:')
leaks.forEach((leak, i) => console.log(`  ${i+1}. ${leak.title}\n     ${leak.comparison}`))

// Generate teaser email HTML
const teaserHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <style>
    @media (prefers-color-scheme: dark) {
      .body-bg { background-color: #1a1a1a !important; }
      .card-bg { background-color: #2a2a2a !important; }
      .card-border { border-color: #3a3a3a !important; }
      .text-ink { color: #ffffff !important; }
      .text-body { color: #d1d1d1 !important; }
      .text-muted { color: #999999 !important; }
      .leak-card { background-color: #333333 !important; border-color: #444444 !important; }
    }
  </style>
</head>
<body class="body-bg" style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:${CANVAS};-webkit-font-smoothing:antialiased">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background:${CANVAS}">
    <tr>
      <td align="center" style="padding:40px 20px">
        <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" class="card-bg" style="background:${CARD};border-radius:8px;box-shadow:0 1px 3px rgba(16,24,40,0.08)">
          
          <tr>
            <td style="padding:32px 32px 24px;text-align:center;border-bottom:1px solid ${LINE}" class="card-border">
              <img src="${LOGO_URL}" alt="Service Ghost" width="160" style="height:auto;display:inline-block;margin-bottom:16px">
            </td>
          </tr>

          <tr>
            <td style="padding:32px 32px 24px;text-align:center">
              <h1 class="text-ink" style="margin:0 0 8px;font-size:32px;font-weight:600;color:${INK};letter-spacing:-0.01em">${escapeHtml(businessName)}</h1>
              <div style="display:inline-block;background:${BRAND};color:#ffffff;padding:12px 24px;border-radius:8px;font-size:42px;font-weight:700;letter-spacing:-0.02em;margin:16px 0">${score}<span style="font-size:28px;font-weight:500;opacity:0.8">/100</span></div>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px 32px">
              <p class="text-body" style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${BODY}">
                Hi ${escapeHtml(name)},
              </p>
              
              <p class="text-body" style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${BODY}">
                ${escapeHtml(verdict)}
              </p>

              <h2 class="text-ink" style="margin:0 0 16px;font-size:18px;font-weight:600;color:${INK}">Top 3 leaks:</h2>
              ${leaks.map((leak) => `
              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" class="leak-card" style="background:${CANVAS};border:1px solid ${LINE};border-radius:8px;margin-bottom:12px">
                <tr>
                  <td style="padding:16px">
                    <p class="text-ink" style="margin:0 0 8px;font-size:16px;font-weight:600;color:${INK}">${escapeHtml(leak.title)}</p>
                    <p class="text-muted" style="margin:0;padding-left:16px;font-size:15px;color:${MUTED};line-height:1.5">${escapeHtml(leak.comparison)}</p>
                  </td>
                </tr>
              </table>
              `).join('')}

              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td align="center" style="padding:24px 0 8px">
                    <a href="${teaserUrl}" style="display:inline-block;padding:16px 32px;background:${BRAND};color:#ffffff;text-decoration:none;border-radius:8px;font-size:16px;font-weight:600;letter-spacing:-0.01em">Unlock the full report: $97</a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <p class="text-muted" style="margin:0 0 16px;font-size:13px;color:${MUTED}">Credited toward Ghost System within 30 days</p>
                  </td>
                </tr>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${bookUrl}" style="display:inline-block;padding:14px 28px;background:${CARD};color:${INK};text-decoration:none;border-radius:8px;font-size:15px;font-weight:600;border:2px solid ${BRAND}">Fix My Leaks</a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <p class="text-muted" style="margin:0;font-size:13px;color:${MUTED}">15 minutes, no obligation</p>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <tr>
            <td style="padding:32px;border-top:1px solid ${LINE}" class="card-border">
              <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td style="padding-right:16px;vertical-align:middle">
                    <img src="${JASON_HEADSHOT_URL}" alt="Jason" width="64" height="64" style="border-radius:50%;display:block">
                  </td>
                  <td style="vertical-align:middle">
                    <p class="text-body" style="margin:0;font-size:15px;font-weight:600;color:${INK}">Jason, Service Ghost</p>
                    <p class="text-muted" style="margin:4px 0 0;font-size:14px;color:${MUTED}">Questions? Just reply to this email.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

// Generate unlock email HTML
const unlockHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <style>
    @media (prefers-color-scheme: dark) {
      .body-bg { background-color: #1a1a1a !important; }
      .card-bg { background-color: #2a2a2a !important; }
      .card-border { border-color: #3a3a3a !important; }
      .text-ink { color: #ffffff !important; }
      .text-body { color: #d1d1d1 !important; }
      .text-muted { color: #999999 !important; }
      .cta-bg { background-color: #2a4a5a !important; }
    }
  </style>
</head>
<body class="body-bg" style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:${CANVAS};-webkit-font-smoothing:antialiased">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background:${CANVAS}">
    <tr>
      <td align="center" style="padding:40px 20px">
        <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" class="card-bg" style="background:${CARD};border-radius:8px;box-shadow:0 1px 3px rgba(16,24,40,0.08)">
          
          <tr>
            <td style="padding:32px 32px 24px;text-align:center;border-bottom:1px solid ${LINE}" class="card-border">
              <img src="${LOGO_URL}" alt="Service Ghost" width="160" style="height:auto;display:inline-block;margin-bottom:16px">
              <h1 class="text-ink" style="margin:0;font-size:28px;font-weight:600;color:${INK}">Your Full Scorecard is Ready</h1>
            </td>
          </tr>

          <tr>
            <td style="padding:32px">
              <p class="text-body" style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${BODY}">
                Hi ${escapeHtml(name)},
              </p>
              
              <p class="text-body" style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${BODY}">
                Your full Job Leak Scorecard for <strong>${escapeHtml(businessName)}</strong> is now unlocked. You can see:
              </p>

              <ul class="text-body" style="margin:0 0 24px;padding-left:24px;font-size:16px;line-height:1.8;color:${BODY}">
                <li>Complete AI search rankings across all engines</li>
                <li>Your Maps grid position in every neighborhood</li>
                <li>Detailed speed breakdown by device</li>
                <li>Head-to-head competitor analysis</li>
                <li>All the job leak findings with evidence</li>
              </ul>

              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${reportUrl}" style="display:inline-block;padding:16px 32px;background:${BRAND};color:#ffffff;text-decoration:none;border-radius:8px;font-size:16px;font-weight:600">View Your Full Report</a>
                  </td>
                </tr>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" class="cta-bg" style="background:${CANVAS};border-radius:8px;margin:24px 0">
                <tr>
                  <td style="padding:24px">
                    <p class="text-ink" style="margin:0 0 12px;font-size:16px;font-weight:600;color:${INK}">Ready to fix these?</p>
                    <p class="text-body" style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${BODY}">
                      Book a 15-minute call with Jason to walk through your scorecard and map out the fix plan. No pitch deck, no obligation.
                    </p>
                    <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                      <tr>
                        <td align="center">
                          <a href="${bookUrl}" style="display:inline-block;padding:14px 28px;background:${BRAND};color:#ffffff;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600">Fix My Leaks</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p class="text-body" style="margin:24px 0 0;padding-top:24px;border-top:1px solid ${LINE};font-size:14px;line-height:1.6;color:${BODY}" class="card-border">
                <strong>Your $97 credit:</strong><br>
                Your payment will be credited toward the Ghost System ($4,997) within 30 days of purchase.
              </p>

            </td>
          </tr>

          <tr>
            <td style="padding:32px;border-top:1px solid ${LINE}" class="card-border">
              <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td style="padding-right:16px;vertical-align:middle">
                    <img src="${JASON_HEADSHOT_URL}" alt="Jason" width="64" height="64" style="border-radius:50%;display:block">
                  </td>
                  <td style="vertical-align:middle">
                    <p class="text-body" style="margin:0;font-size:15px;font-weight:600;color:${INK}">Jason, Service Ghost</p>
                    <p class="text-muted" style="margin:4px 0 0;font-size:14px;color:${MUTED}">Questions? Just reply to this email.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

writeFileSync(join(OUTPUT_DIR, 'teaser.html'), teaserHtml, 'utf-8')
writeFileSync(join(OUTPUT_DIR, 'unlock.html'), unlockHtml, 'utf-8')

console.log(`✓ Generated email HTML in ${OUTPUT_DIR}`)
