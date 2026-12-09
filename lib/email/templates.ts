import { withEmailTracking, type EmailCampaign } from '@/lib/analytics/email-links'
import { env } from '@/lib/env'

function appOrigin(appUrl = env.NEXT_PUBLIC_APP_URL): string {
  return appUrl.replace(/\/$/, '')
}

function trackedBookUrl(campaign: EmailCampaign, leadId?: string | null, appUrl?: string): string {
  return withEmailTracking(`${appOrigin(appUrl)}/book`, campaign, leadId)
}

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

/**
 * Generate the customer confirmation email HTML for assessment/scorecard submission.
 */
export function generateScorecardOptInEmail(params: {
  name: string
  email: string
  website: string
  confirmUrl: string
  fromJasonReport?: boolean
}): { subject: string; html: string; text: string } {
  const confirmUrl = params.confirmUrl
  const scorecardName = params.fromJasonReport ? 'jason.report Grow scorecard' : 'Job Leak Scorecard'
  const subject = params.fromJasonReport
    ? 'Confirm your email for your jason.report Growth scorecard preview from Service Ghost'
    : `Confirm your email for your ${scorecardName}`
  const nextStep = 'On the page that opens, select “Confirm my email” to start your scorecard.'
  const text = `Hi ${params.name},

Confirm ${params.email} so we can send your ${scorecardName} for ${params.website}.

Confirm my email:
${confirmUrl}${params.fromJasonReport ? `\n\n${nextStep}` : ''}

This link expires in 48 hours and works once. If you did not request a scorecard, you can ignore this email.

Service Ghost`
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;background:#fafafa">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;padding:40px 20px">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px">
          <tr>
            <td style="padding:40px 40px 24px;text-align:center;border-bottom:1px solid #f0f0f0">
              <h1 style="margin:0;font-size:28px;font-weight:600;color:#111">Confirm your email</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 40px">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">Hi ${escapeHtml(params.name)},</p>
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                Confirm <strong>${escapeHtml(params.email)}</strong> so we can send your ${scorecardName} for <strong>${escapeHtml(params.website)}</strong>.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${escapeHtml(confirmUrl)}"
                       style="display:inline-block;padding:16px 32px;background:#111;color:#fff;text-decoration:none;border-radius:6px;font-size:16px;font-weight:600">
                      Confirm my email
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#666">
                ${params.fromJasonReport ? `${nextStep}<br><br>` : ''}This link expires in 48 hours and works once. If you did not request a scorecard, you can ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 40px;background:#fafafa;border-radius:0 0 8px 8px">
              <p style="margin:0;font-size:13px;color:#888;text-align:center">Service Ghost</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
  return { subject, html, text }
}

export function generateScorecardConfirmationEmail(params: {
  name: string
  website: string
  leadId?: string | null
}): { subject: string; html: string; text: string } {
  const launchCallUrl = trackedBookUrl('confirmation', params.leadId)
  const text = `Hi ${params.name},

Thanks for requesting a Job Leak Scorecard for ${params.website}.

We will review the public information we can verify for your business and email your personalized scorecard within 48 hours. No call is required to receive it.

If you want help sooner, book an optional 15-minute call:
${launchCallUrl}

Questions? Just reply to this email.

Service Ghost`

  return {
    subject: `We received your Job Leak Scorecard request for ${params.website}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;background:#fafafa">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;padding:40px 20px">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
          <!-- Header -->
          <tr>
            <td style="padding:40px 40px 24px;text-align:center;border-bottom:1px solid #f0f0f0">
              <h1 style="margin:0;font-size:28px;font-weight:600;color:#111">Scorecard request received</h1>
            </td>
          </tr>
          
          <!-- Body -->
          <tr>
            <td style="padding:32px 40px">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                Hi ${escapeHtml(params.name)},
              </p>
              
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                Thanks for requesting a Job Leak Scorecard for <strong>${escapeHtml(params.website)}</strong>.
              </p>
              
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                We'll review the public information we can verify for your business and email your personalized scorecard within 48 hours. No call is required to receive it.
              </p>
              
              <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#333">
                If you'd like help sooner, book an optional 15-minute call and we can discuss your lead-capture opportunities.
              </p>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${launchCallUrl}" 
                       style="display:inline-block;padding:16px 32px;background:#111;color:#fff;text-decoration:none;border-radius:6px;font-size:16px;font-weight:600;letter-spacing:-0.01em">
                      Fix My Leaks →
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin:0;font-size:14px;line-height:1.6;color:#666;border-top:1px solid #f0f0f0;padding-top:24px">
                Questions? Just reply to this email.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px;background:#fafafa;border-radius:0 0 8px 8px">
              <p style="margin:0;font-size:13px;color:#888;text-align:center">
                Service Ghost · Ghost System for Home Service Companies
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    text,
  }
}

/**
 * Generate the scorecard ready email HTML for prospects (Path A).
 * Includes personalized greeting, private scorecard link, and the free 15-minute call CTA.
 */
export function generateScorecardReadyEmail(params: {
  name: string
  prospectId: string
  appUrl: string
  leadId?: string | null
}): { subject: string; html: string } {
  const lid = params.leadId ?? params.prospectId
  const scorecardUrl = withEmailTracking(
    `${appOrigin(params.appUrl)}/scorecard/${params.prospectId}`,
    'pathA',
    lid
  )
  const launchCallUrl = trackedBookUrl('pathA', lid, params.appUrl)
  
  return {
    subject: `Your Job Leak Scorecard is ready: ${params.name}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;background:#fafafa">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;padding:40px 20px">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
          <!-- Header -->
          <tr>
            <td style="padding:40px 40px 24px;text-align:center;border-bottom:1px solid #f0f0f0">
              <h1 style="margin:0;font-size:28px;font-weight:600;color:#111">Your Job Leak Scorecard is Ready</h1>
            </td>
          </tr>
          
          <!-- Body -->
          <tr>
            <td style="padding:32px 40px">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                Hi ${escapeHtml(params.name)},
              </p>
              
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                We've finished analyzing your site to see where leads are slipping through the cracks. 
                Your personalized Job Leak Scorecard is ready to view.
              </p>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${scorecardUrl}" 
                       style="display:inline-block;padding:16px 32px;background:#111;color:#fff;text-decoration:none;border-radius:6px;font-size:16px;font-weight:600;letter-spacing:-0.01em">
                      View Your Scorecard →
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                This scorecard shows exactly where you're losing jobs right now, and what to fix first. 
                It's private, not indexed by search engines.
              </p>
              
              <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#333">
                Want to walk through it together? <strong>Fix My Leaks</strong> (15 minutes, no obligation) and we'll go over 
                your biggest opportunities.
              </p>
              
              <!-- Secondary CTA -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${launchCallUrl}" 
                       style="display:inline-block;padding:14px 28px;background:#fff;color:#111;text-decoration:none;border-radius:6px;font-size:15px;font-weight:600;border:1.5px solid #e0e0e0">
                      Fix My Leaks
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin:0;font-size:14px;line-height:1.6;color:#666;border-top:1px solid #f0f0f0;padding-top:24px">
                Questions? Just reply to this email.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px;background:#fafafa;border-radius:0 0 8px 8px">
              <p style="margin:0;font-size:13px;color:#888;text-align:center">
                Service Ghost · Ghost System for Home Service Companies
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  }
}

/**
 * Generate the internal notification email HTML for Jason.
 */
export function generateLeadNotificationEmail(lead: {
  id: string
  name: string
  email: string
  phone: string | null
  websiteUrl: string | null
  businessName: string | null
  businessType: string | null
  notes: string | null
  source: string
}): { subject: string; html: string } {
  const rows: Array<[string, string | null]> = [
    [
      'Source',
      lead.source === 'assessment' || lead.source === 'scorecard'
        ? 'Job Leak Assessment'
        : lead.source === 'redesign'
          ? 'Redesign landing page ($199 offer)'
          : lead.source === 'contact'
            ? 'Contact / Fix My Leaks form'
            : lead.source === 'roof-estimate'
              ? 'Roof estimate calculator (homeowner demo)'
              : lead.source === 'roof-estimate-contractor'
                ? 'Roof Quote Layer (contractor interest)'
                : lead.source,
    ],
    ['Name', lead.name],
    ['Email', lead.email],
    ['Phone', lead.phone],
    ['Website', lead.websiteUrl],
    ['Business', lead.businessName],
    ['Industry', lead.businessType],
    ['Notes', lead.notes],
  ]

  const html = `
    <h2 style="margin:0 0 12px">New lead: ${escapeHtml(lead.name)}${lead.businessName ? ` (${escapeHtml(lead.businessName)})` : ''}</h2>
    <table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
      ${rows
        .filter(([, v]) => v)
        .map(
          ([k, v]) =>
            `<tr><td style="color:#888;vertical-align:top">${k}</td><td>${escapeHtml(v as string)}</td></tr>`
        )
        .join('')}
    </table>
    <p style="font-family:sans-serif;font-size:13px;color:#888">
      Work this lead in the dashboard: ${env.NEXT_PUBLIC_APP_URL}/dashboard/leads
    </p>`

  return {
    subject: `New ${lead.source} lead: ${lead.name}${lead.businessName ? ` (${lead.businessName})` : ''}`,
    html,
  }
}

/**
 * Teaser of a generated Scorecard 3.0, sent only to the person who submitted the form.
 * No em dashes. No private full-report URL (that stays on the walkthrough).
 */
export function generateScorecardTeaserEmail(params: {
  name: string
  businessName: string
  website: string
  score: number
  verdict: string
  findings: string[]
  teaserUrl: string
  bookUrl: string
  leadId?: string | null
}): { subject: string; html: string } {
  const teaserUrl = withEmailTracking(params.teaserUrl, 'teaser', params.leadId)
  const bookUrl = withEmailTracking(params.bookUrl, 'teaser', params.leadId)
  const findings = params.findings
    .slice(0, 3)
    .map((f, i) => `<li style="margin:0 0 8px">${i + 1}. ${escapeHtml(f)}</li>`)
    .join('')

  return {
    subject: `Your Job Leak Scorecard teaser for ${params.website}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;background:#fafafa">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;padding:40px 20px">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
          <tr>
            <td style="padding:40px 40px 24px;text-align:center;border-bottom:1px solid #f0f0f0">
              <h1 style="margin:0;font-size:26px;font-weight:600;color:#111">Your score is ${params.score} / 100</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 40px">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                Hi ${escapeHtml(params.name)},
              </p>
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                We finished a first pass on <strong>${escapeHtml(params.website)}</strong>.
              </p>
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                ${escapeHtml(params.verdict)}
              </p>
              ${findings ? `<p style="margin:0 0 8px;font-size:16px;line-height:1.6;color:#333">Fix these first:</p><ol style="margin:0 0 24px;padding-left:20px;font-size:16px;line-height:1.5;color:#333">${findings}</ol>` : ''}
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 16px">
                    <a href="${teaserUrl}"
                       style="display:inline-block;padding:16px 32px;background:#111;color:#fff;text-decoration:none;border-radius:6px;font-size:16px;font-weight:600">
                      See the teaser
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${bookUrl}"
                       style="display:inline-block;padding:14px 28px;background:#fff;color:#111;text-decoration:none;border-radius:6px;font-size:15px;font-weight:600;border:1.5px solid #e0e0e0">
                      Book 15 min
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#666;border-top:1px solid #f0f0f0;padding-top:24px">
                Rather talk now? Call <a href="tel:+17744467821">(774) 446-7821</a> or
                <a href="sms:+17744467821">text Jason</a>. This email only goes to the address you submitted.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 40px;background:#fafafa;border-radius:0 0 8px 8px">
              <p style="margin:0;font-size:13px;color:#888;text-align:center">
                Service Ghost · Ghost System for Home Service Companies
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  }
}
