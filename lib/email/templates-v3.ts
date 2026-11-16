/**
 * V3 Scorecard Email Templates - Daylight Branding
 * Email-safe HTML (tables, inline CSS, 600px, dark-mode safe)
 * 
 * Brand colors from V3_STYLES:
 * - Brand: #D84315 (warm orange CTA accent)
 * - Canvas: #FAFAF7
 * - Card: #FFFFFF
 * - Ink: #16181D
 * - Body: #3F4450
 * - Muted: #6B7180
 * - Line: #E7E6E1
 */

import { withEmailTracking } from '@/lib/analytics/email-links'

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

// Absolute URLs for email (Outlook/Gmail have poor WebP support)
const JASON_HEADSHOT_URL = 'https://serviceghost.ai/images/jason-headshot.jpg'
const LOGO_URL = 'https://serviceghost.ai/logo.svg'

/**
 * V3 Teaser Email - delivers the free score and top findings, with an optional full-report link.
 */
export function generateScorecardTeaserEmailV3(params: {
  name: string
  businessName: string
  website: string
  score: number
  verdict: string
  leaks: Array<{ title: string; comparison: string }>
  teaserUrl: string
  fullReportUrl: string
  bookUrl: string
  leadId?: string | null
}): { subject: string; html: string; text: string } {
  const teaserUrl = withEmailTracking(params.teaserUrl, 'teaser', params.leadId)
  const fullReportUrl = withEmailTracking(params.fullReportUrl, 'teaser', params.leadId)
  const bookUrl = withEmailTracking(params.bookUrl, 'teaser', params.leadId)
  const leaks = params.leaks.slice(0, 3)

  const subject = `${params.businessName}: your Job Leak Scorecard is ready`

  const html = `<!DOCTYPE html>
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
<body class="body-bg" style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:#FAFAF7;-webkit-font-smoothing:antialiased">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background:#FAFAF7">
    <tr>
      <td align="center" style="padding:40px 20px">
        <!-- Main container -->
        <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" class="card-bg" style="background:#FFFFFF;border-radius:8px;box-shadow:0 1px 3px rgba(16,24,40,0.08)">
          
          <!-- Header with logo -->
          <tr>
            <td style="padding:32px 32px 24px;text-align:center;border-bottom:1px solid #E7E6E1" class="card-border">
              <img src="${LOGO_URL}" alt="Service Ghost" width="160" style="height:auto;display:inline-block;margin-bottom:16px">
            </td>
          </tr>

          <!-- Score hero -->
          <tr>
            <td style="padding:32px 32px 24px;text-align:center">
              <h1 class="text-ink" style="margin:0 0 8px;font-size:32px;font-weight:600;color:#16181D;letter-spacing:-0.01em">${escapeHtml(params.businessName)}</h1>
              <div style="display:inline-block;background:#D84315;color:#ffffff;padding:12px 24px;border-radius:8px;font-size:42px;font-weight:700;letter-spacing:-0.02em;margin:16px 0">${params.score}<span style="font-size:28px;font-weight:500;opacity:0.8">/100</span></div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:0 32px 32px">
              <p class="text-body" style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#3F4450">
                Hi ${escapeHtml(params.name)},
              </p>
              
              <p class="text-body" style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#3F4450">
                ${escapeHtml(params.verdict)}
              </p>

              ${leaks.length > 0 ? `
              <h2 class="text-ink" style="margin:0 0 16px;font-size:18px;font-weight:600;color:#16181D">Top 3 leaks:</h2>
              ${leaks.map((leak) => `
              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" class="leak-card" style="background:#FAFAF7;border:1px solid #E7E6E1;border-radius:8px;margin-bottom:12px">
                <tr>
                  <td style="padding:16px">
                    <p class="text-ink" style="margin:0 0 8px;font-size:16px;font-weight:600;color:#16181D">${escapeHtml(leak.title)}</p>
                    <p class="text-muted" style="margin:0;padding-left:16px;font-size:15px;color:#6B7180;line-height:1.5">${escapeHtml(leak.comparison)}</p>
                  </td>
                </tr>
              </table>
              `).join('')}
              ` : ''}

              <!-- Primary CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td align="center" style="padding:24px 0 8px">
                    <a href="${teaserUrl}" style="display:inline-block;padding:16px 32px;background:#D84315;color:#ffffff;text-decoration:none;border-radius:8px;font-size:16px;font-weight:600;letter-spacing:-0.01em">View your free scorecard</a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <p class="text-muted" style="margin:0 0 16px;font-size:13px;color:#6B7180">No call or purchase required.</p>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <a href="${fullReportUrl}" style="display:inline-block;padding:12px 24px;color:#D84315;text-decoration:underline;font-size:15px;font-weight:600">See the full report option: $97</a>
                    <p class="text-muted" style="margin:8px 0 16px;font-size:13px;color:#6B7180">Credited toward Ghost System within 30 days</p>
                  </td>
                </tr>
              </table>

              <!-- Secondary CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${bookUrl}" style="display:inline-block;padding:14px 28px;background:#FFFFFF;color:#3F4450;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600;border:1px solid #D9D8D2">Fix My Leaks</a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <p class="text-muted" style="margin:0;font-size:13px;color:#6B7180">15 minutes, no obligation</p>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Sign-off with Jason's headshot -->
          <tr>
            <td style="padding:32px;border-top:1px solid #E7E6E1" class="card-border">
              <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td style="padding-right:16px;vertical-align:middle">
                    <img src="${JASON_HEADSHOT_URL}" alt="Jason" width="64" height="64" style="border-radius:50%;display:block">
                  </td>
                  <td style="vertical-align:middle">
                    <p class="text-body" style="margin:0;font-size:15px;font-weight:600;color:#16181D">Jason, Service Ghost</p>
                    <p class="text-muted" style="margin:4px 0 0;font-size:14px;color:#6B7180">Questions? Just reply to this email.</p>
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

  const text = `${params.businessName} scored ${params.score}/100

Hi ${params.name},

${params.verdict}

${leaks.length > 0 ? `Top 3 leaks:\n\n${leaks.map((leak, i) => `${i + 1}. ${leak.title}\n   ${leak.comparison}`).join('\n\n')}` : ''}

View your free scorecard:
${teaserUrl}

Full report option: $97
${fullReportUrl}
(Credited toward Ghost System within 30 days)

Fix My Leaks - 15 minutes, no obligation:
${bookUrl}

Jason, Service Ghost
Questions? Just reply to this email.`

  return { subject, html, text }
}

/**
 * V3 Unlock/Receipt Email - sent after $97 payment with booking CTA
 */
export function generateUnlockReceiptEmailV3(params: {
  name: string
  businessName: string
  score: number
  reportUrl: string
  bookUrl: string
  leadId?: string | null
}): { subject: string; html: string; text: string } {
  const reportUrl = withEmailTracking(params.reportUrl, 'teaser', params.leadId)
  const bookUrl = withEmailTracking(params.bookUrl, 'teaser', params.leadId)

  const subject = `Your full Job Leak Scorecard is unlocked`

  const html = `<!DOCTYPE html>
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
<body class="body-bg" style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:#FAFAF7;-webkit-font-smoothing:antialiased">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background:#FAFAF7">
    <tr>
      <td align="center" style="padding:40px 20px">
        <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" class="card-bg" style="background:#FFFFFF;border-radius:8px;box-shadow:0 1px 3px rgba(16,24,40,0.08)">
          
          <!-- Header -->
          <tr>
            <td style="padding:32px 32px 24px;text-align:center;border-bottom:1px solid #E7E6E1" class="card-border">
              <img src="${LOGO_URL}" alt="Service Ghost" width="160" style="height:auto;display:inline-block;margin-bottom:16px">
              <h1 class="text-ink" style="margin:0;font-size:28px;font-weight:600;color:#16181D">Your Full Scorecard is Ready</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px">
              <p class="text-body" style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#3F4450">
                Hi ${escapeHtml(params.name)},
              </p>
              
              <p class="text-body" style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#3F4450">
                Your full Job Leak Scorecard for <strong>${escapeHtml(params.businessName)}</strong> is now unlocked. You can see:
              </p>

              <ul class="text-body" style="margin:0 0 24px;padding-left:24px;font-size:16px;line-height:1.8;color:#3F4450">
                <li>Complete AI search rankings across all engines</li>
                <li>Your Maps grid position in every neighborhood</li>
                <li>Detailed speed breakdown by device</li>
                <li>Head-to-head competitor analysis</li>
                <li>All the job leak findings with evidence</li>
              </ul>

              <!-- View Report CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${reportUrl}" style="display:inline-block;padding:16px 32px;background:#D84315;color:#ffffff;text-decoration:none;border-radius:8px;font-size:16px;font-weight:600">View Your Full Report</a>
                  </td>
                </tr>
              </table>

              <!-- Booking CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" class="cta-bg" style="background:#FAFAF7;border-radius:8px;margin:24px 0">
                <tr>
                  <td style="padding:24px">
                    <p class="text-ink" style="margin:0 0 12px;font-size:16px;font-weight:600;color:#16181D">Ready to fix these?</p>
                    <p class="text-body" style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3F4450">
                      Book a 15-minute call with Jason to walk through your scorecard and map out the fix plan. No pitch deck, no obligation.
                    </p>
                    <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                      <tr>
                        <td align="center">
                          <a href="${bookUrl}" style="display:inline-block;padding:14px 28px;background:#D84315;color:#ffffff;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600">Fix My Leaks</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p class="text-body" style="margin:24px 0 0;padding-top:24px;border-top:1px solid #E7E6E1;font-size:14px;line-height:1.6;color:#3F4450" class="card-border">
                <strong>Your $97 credit:</strong><br>
                Your payment will be credited toward the Ghost System ($4,997) within 30 days of purchase.
              </p>

            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td style="padding:32px;border-top:1px solid #E7E6E1" class="card-border">
              <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td style="padding-right:16px;vertical-align:middle">
                    <img src="${JASON_HEADSHOT_URL}" alt="Jason" width="64" height="64" style="border-radius:50%;display:block">
                  </td>
                  <td style="vertical-align:middle">
                    <p class="text-body" style="margin:0;font-size:15px;font-weight:600;color:#16181D">Jason, Service Ghost</p>
                    <p class="text-muted" style="margin:4px 0 0;font-size:14px;color:#6B7180">Questions? Just reply to this email.</p>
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

  const text = `Your Full Scorecard is Ready

Hi ${params.name},

Your full Job Leak Scorecard for ${params.businessName} is now unlocked. You can see:

- Complete AI search rankings across all engines
- Your Maps grid position in every neighborhood
- Detailed speed breakdown by device
- Head-to-head competitor analysis
- All the job leak findings with evidence

View your full report:
${reportUrl}

Ready to fix these?
Book a 15-minute call with Jason to walk through your scorecard and map out the fix plan:
${bookUrl}

Your $97 credit:
Your payment will be credited toward the Ghost System ($4,997) within 30 days of purchase.

Jason, Service Ghost
Questions? Just reply to this email.`

  return { subject, html, text }
}
