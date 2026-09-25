import { env } from '@/lib/env'
import { OFFER } from '@/lib/commerce/offer'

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
export function generateScorecardConfirmationEmail(params: {
  name: string
  website: string
}): { subject: string; html: string } {
  const launchCallUrl = env.NEXT_PUBLIC_LAUNCH_CALL_URL || env.NEXT_PUBLIC_APP_URL + '/book'
  
  return {
    subject: `Your ${OFFER.scorecard.publicName} is being prepared — ${params.website}`,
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
              <h1 style="margin:0;font-size:28px;font-weight:600;color:#111">${escapeHtml(OFFER.scorecard.publicName)} Queued</h1>
            </td>
          </tr>
          
          <!-- Body -->
          <tr>
            <td style="padding:32px 40px">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                Hi ${escapeHtml(params.name)},
              </p>
              
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                Thanks for requesting a ${escapeHtml(OFFER.scorecard.publicName)} for <strong>${escapeHtml(params.website)}</strong>.
              </p>
              
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">
                We're analyzing your site right now to see where leads are slipping through the cracks. 
                You'll get your personalized scorecard in the next 24-48 hours.
              </p>
              
              <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#333">
                In the meantime, want to fast-track this? Book a <strong>Launch Call</strong> and we'll walk 
                through your biggest lead-capture opportunities together.
              </p>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${launchCallUrl}" 
                       style="display:inline-block;padding:16px 32px;background:#111;color:#fff;text-decoration:none;border-radius:6px;font-size:16px;font-weight:600;letter-spacing:-0.01em">
                      Book Your Launch Call →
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
                Service Ghost · Job Capture for Home Service Companies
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
 * Generate the scorecard ready email HTML for prospects (Path A).
 * Includes personalized greeting, private scorecard link, and Launch Call CTA.
 */
export function generateScorecardReadyEmail(params: {
  name: string
  prospectId: string
  appUrl: string
}): { subject: string; html: string } {
  const scorecardUrl = `${params.appUrl}/scorecard/${params.prospectId}`
  const launchCallUrl = env.NEXT_PUBLIC_LAUNCH_CALL_URL || params.appUrl + '/book'
  
  return {
    subject: `Your Job Leak Scorecard is ready — ${params.name}`,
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
                This scorecard shows exactly where you're losing jobs right now — and what to fix first. 
                It's private, not indexed by search engines.
              </p>
              
              <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#333">
                Want to walk through it together? Book a <strong>Launch Call</strong> and we'll go over 
                your biggest opportunities.
              </p>
              
              <!-- Secondary CTA -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 24px">
                    <a href="${launchCallUrl}" 
                       style="display:inline-block;padding:14px 28px;background:#fff;color:#111;text-decoration:none;border-radius:6px;font-size:15px;font-weight:600;border:1.5px solid #e0e0e0">
                      Book Your Launch Call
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
                Service Ghost · Job Capture for Home Service Companies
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
        ? OFFER.scorecard.publicName
        : lead.source === 'redesign'
          ? 'Redesign landing page ($199 offer)'
          : lead.source === 'contact'
            ? 'Contact / Launch Call form'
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
    <h2 style="margin:0 0 12px">New lead: ${escapeHtml(lead.name)}${lead.businessName ? ` — ${escapeHtml(lead.businessName)}` : ''}</h2>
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
