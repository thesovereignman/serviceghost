import { OFFER } from '@/lib/commerce/offer'
import { campaignSubject } from './campaigns'
import { emailFooter, escapeHtml } from './footer'

/**
 * Templates for main's senders. Pure functions (no app env) so they can be
 * unit tested; callers pass the URLs. docs/email/SES-RULES.md applies.
 */

/**
 * What the legacy confirmation needs to carry the Launch Call CTA. It is
 * commercial content (S5, S7), so it rides only with the founder's postal
 * address (C1) and a working "stop all" link (U4); without either, the
 * confirmation is purely transactional.
 */
export interface ConfirmationCta {
  postalAddress: string
  optOutUrl: string
  launchCallUrl: string
}

/**
 * Legacy /assessment and hero form confirmation (campaign sg-lead-confirmation,
 * tx, SES-RULES §3 row 1). It takes no submitter text at all (P6, violation
 * #3): no name, no website, a fixed subject that names the deliverable (C3).
 *
 * - Without `cta` (no SG_SENDER_POSTAL_ADDRESS or no opt-out link): kind
 *   'scorecard_request', purely transactional, no sales CTA, so the live
 *   lead confirmation keeps working while the address is unset.
 * - With `cta`: kind 'scorecard_request_cta'. The requested content comes
 *   first; one secondary Launch Call link sits below it (S4); the footer adds
 *   the postal address and the stop-all link. The guard refuses it if
 *   either is missing.
 *
 * No "just reply" line until a Reply-To mailbox receives mail (F4).
 */
export function generateScorecardConfirmationEmail(params: { origin: string; cta?: ConfirmationCta | null }): {
  subject: string; text: string; html: string; kind: 'scorecard_request' | 'scorecard_request_cta'; optOutUrl?: string
} {
  const name = OFFER.scorecard.publicName
  const cta = params.cta ?? null
  const kind = cta ? 'scorecard_request_cta' as const : 'scorecard_request' as const
  const footer = emailFooter({ origin: params.origin, ...(cta ? { postalAddress: cta.postalAddress, optOutUrl: cta.optOutUrl } : {}) })
  const paragraphs = [
    'Hi,',
    `Thanks for requesting a ${name}.`,
    `We're analyzing your site right now to see where leads are slipping through the cracks. You'll get your personalized scorecard in the next 24-48 hours.`,
  ]
  const ctaLine = 'In the meantime, want to fast-track this? Book a Launch Call and we\'ll walk through your biggest lead-capture opportunities together.'
  const notRequested = cta
    ? 'If you did not request this, you can ignore this email, or use the link at the bottom to stop all email from Service Ghost.'
    : 'If you did not request this, you can ignore this email.'
  const p = (text: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333">${escapeHtml(text)}</p>`
  return {
    subject: campaignSubject('sg-lead-confirmation', kind),
    kind,
    ...(cta ? { optOutUrl: cta.optOutUrl } : {}),
    text: [
      ...paragraphs,
      ...(cta ? [`${ctaLine}\nBook your Launch Call: ${cta.launchCallUrl}`] : []),
      notRequested,
    ].join('\n\n') + `\n\nService Ghost · Job Capture for Home Service Companies${footer.text}`,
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
              <h1 style="margin:0;font-size:28px;font-weight:600;color:#111">${escapeHtml(name)} Queued</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 40px">
              ${paragraphs.map(p).join('\n              ')}
              ${cta ? `${p(ctaLine)}
              <p style="margin:0 0 24px"><a href="${escapeHtml(cta.launchCallUrl)}" style="display:inline-block;padding:12px 24px;background:#fff;color:#111;text-decoration:none;border-radius:6px;font-size:15px;font-weight:600;border:1.5px solid #e0e0e0">Book your Launch Call</a></p>` : ''}
              ${p(notRequested)}
            </td>
          </tr>
          <tr>
            <td style="padding:24px 40px;background:#fafafa;border-radius:0 0 8px 8px">
              <p style="margin:0;font-size:13px;color:#888;text-align:center">
                Service Ghost · Job Capture for Home Service Companies
              </p>
              ${footer.html}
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
 * Path A "Email scorecard link" (campaign sg-path-a-ready). FOUNDER DECISION
 * 2026-09-25 (docs/email/SES-RULES.md §6 row 1): what this email says and who
 * it goes to are the founder's call and are unchanged here. The plain-text
 * part repeats the same content, because the transport requires one.
 */
export function generateScorecardReadyEmail(params: {
  name: string
  prospectId: string
  appUrl: string
  launchCallUrl: string
}): { subject: string; text: string; html: string } {
  const scorecardUrl = `${params.appUrl}/scorecard/${params.prospectId}`
  const launchCallUrl = params.launchCallUrl
  // One line, at most 150 characters of the name, so the subject stays within
  // the transport's 200-character, no-CR/LF rule. Names that worked before
  // come out unchanged.
  const subjectName = params.name.replace(/\s+/g, ' ').trim().slice(0, 150)

  return {
    subject: `Your Job Leak Scorecard is ready — ${subjectName}`,
    text: [
      `Hi ${params.name},`,
      `We've finished analyzing your site to see where leads are slipping through the cracks. Your personalized Job Leak Scorecard is ready to view.`,
      `View your scorecard: ${scorecardUrl}`,
      `This scorecard shows exactly where you're losing jobs right now — and what to fix first. It's private, not indexed by search engines.`,
      `Want to walk through it together? Book a Launch Call and we'll go over your biggest opportunities: ${launchCallUrl}`,
      'Questions? Just reply to this email.',
      'Service Ghost · Job Capture for Home Service Companies',
    ].join('\n\n'),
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
 * The internal new-lead alert to Service Ghost staff (campaign
 * sg-internal-alerts). It is the one template that shows submitted values,
 * because it only ever goes to the staff allowlist.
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
}, urls: { appUrl: string; origin: string }): { subject: string; text: string; html: string } {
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
  const present = rows.filter((row): row is [string, string] => Boolean(row[1]))
  const dashboard = `${urls.appUrl}/dashboard/leads`
  const footer = emailFooter({ origin: urls.origin })
  // Header injection is impossible (the transport refuses CR/LF), but a
  // submitted name must not break the subject line either.
  const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim()

  const html = `
    <h2 style="margin:0 0 12px">New lead: ${escapeHtml(lead.name)}${lead.businessName ? ` — ${escapeHtml(lead.businessName)}` : ''}</h2>
    <table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
      ${present
        .map(([k, v]) => `<tr><td style="color:#888;vertical-align:top">${k}</td><td>${escapeHtml(v)}</td></tr>`)
        .join('')}
    </table>
    <p style="font-family:sans-serif;font-size:13px;color:#888">
      Work this lead in the dashboard: ${escapeHtml(dashboard)}
    </p>${footer.html}`

  return {
    subject: oneLine(`New ${lead.source} lead: ${lead.name}${lead.businessName ? ` (${lead.businessName})` : ''}`).slice(0, 200),
    text: `New lead: ${lead.name}${lead.businessName ? ` — ${lead.businessName}` : ''}\n\n${present.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nWork this lead in the dashboard: ${dashboard}${footer.text}`,
    html,
  }
}
