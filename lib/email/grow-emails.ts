/**
 * Plain transactional copy for the confirmed-scorecard lane. No price, no checkout
 * link, no delivery time beyond "after Jason reviews it". Deterministic per job so a
 * provider replay with the same idempotency key carries an identical body.
 */

export const GROW_EMAIL_SIGNATURE = 'Jason Rashidnia'
export const GROW_EMAIL_FOOTER_ADDRESS = '5411 Doc Pricher Rd. Plant City, FL 33565'

export type GrowEmailMessage = { subject: string; html: string; text: string }
export type GrowEmailBrand = 'jason.report' | 'Service Ghost'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

function layout(paragraphs: string[], brand: GrowEmailBrand): string {
  const body = paragraphs.map(p => `<p style="margin:0 0 16px">${p}</p>`).join('\n')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(brand)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;color:#111111;font:16px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
${body}
<p style="margin:24px 0 0">${GROW_EMAIL_SIGNATURE}<br>${escapeHtml(brand)}</p>
<hr style="border:0;border-top:1px solid #e5e5e5;margin:32px 0 16px">
<p style="margin:0;color:#666666;font-size:13px">You're getting this one email because you asked for a scorecard and confirmed your address. It is not a mailing list.<br>${GROW_EMAIL_FOOTER_ADDRESS}</p>
</div>
</body></html>`
}

function textFooter(brand: GrowEmailBrand): string {
  return `${GROW_EMAIL_SIGNATURE}\n${brand}\n\n--\nYou're getting this one email because you asked for a scorecard and confirmed your address. It is not a mailing list.\n${GROW_EMAIL_FOOTER_ADDRESS}`
}

/** Sent once after the owner confirms and the job is queued (never for a held request). */
export function growBuildingEmail(params: { businessHost: string; brand: GrowEmailBrand }): GrowEmailMessage {
  const host = params.businessHost
  const subject = `Got it. I'm building your scorecard for ${host}`
  const lines = [
    'Hi,',
    `Thanks for confirming your email. I'm building your scorecard for ${host} now.`,
    "I check every scorecard myself before it goes out. After I've reviewed yours, I'll email you a private link to it.",
    "You don't need to do anything else. If you have a question, just reply to this email.",
  ]
  return {
    subject,
    html: layout(lines.map(escapeHtml), params.brand),
    text: `${lines.join('\n\n')}\n\n${textFooter(params.brand)}`,
  }
}

/** Sent only after Jason publishes the reviewed teaser and its live bytes are verified. */
export function growPreviewReadyEmail(params: { businessHost: string; previewUrl: string; brand: GrowEmailBrand }): GrowEmailMessage {
  const host = params.businessHost
  const subject = `Your scorecard for ${host} is ready`
  const intro = [`Hi,`, `I've reviewed your scorecard for ${host}. You can read it here:`]
  const after = ["If you have a question about anything in it, just reply to this email."]
  const link = `<a href="${escapeHtml(params.previewUrl)}" style="color:#0b57d0">Read your scorecard</a>`
  return {
    subject,
    html: layout([...intro.map(escapeHtml), link, ...after.map(escapeHtml)], params.brand),
    text: `${intro.join('\n\n')}\n${params.previewUrl}\n\n${after.join('\n\n')}\n\n${textFooter(params.brand)}`,
  }
}

/** First character of the local part, then the domain: j***@example.com. */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@')
  if (at < 1) return '***'
  return `${email[0]}***@${email.slice(at + 1).toLowerCase()}`
}

export type GrowAlertInput = {
  leadId: string
  source: 'jason-report-grow' | 'assessment'
  businessHost: string
  state: string
  skipReason: string | null
  maskedEmail: string
  createdAt: Date
  todayCount: number
  dailyCap: number
}

/** Internal alert for Jason. Masked address only; no full email in the alert. */
export function growRequestAlertEmail(a: GrowAlertInput): GrowEmailMessage {
  const from = a.source === 'assessment' ? 'serviceghost.ai assessment' : 'jason.report Grow'
  const outcome = a.state === 'skipped'
    ? `SKIPPED (${a.skipReason === 'host_30d' ? 'this business already had a scorecard job in the last 30 days' : `daily cap of ${a.dailyCap} reached`}). No build was started and the prospect was not promised one.`
    : `QUEUED for the scorecard routine (${a.todayCount} of ${a.dailyCap} today, Pacific time). The prospect gets a "we're building it" email and nothing else until you publish the reviewed teaser.`
  const when = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(a.createdAt)
  const lines = [
    `Source: ${from}`,
    `Business: ${a.businessHost}`,
    `Outcome: ${outcome}`,
    `Contact: ${a.maskedEmail} (masked)`,
    `Confirmed: ${when}`,
    `Job ID: ${a.leadId}`,
  ]
  return {
    subject: `[Scorecard request] ${a.businessHost}: ${a.state === 'skipped' ? 'skipped' : 'queued'}`,
    html: `<div style="font:14px/1.5 -apple-system,Segoe UI,Arial,sans-serif">${lines.map(l => `<p style="margin:0 0 8px">${escapeHtml(l)}</p>`).join('')}</div>`,
    text: lines.join('\n'),
  }
}
