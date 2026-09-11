import { env } from '@/lib/env'
import type { Lead } from '@/db/schema'

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

/**
 * Send prospect teaser via Resend. Never throws — caller handles status.
 */
export async function sendScorecardTeaser(
  lead: Lead,
  teaserHtml: string,
  overallScore: number
): Promise<{ ok: boolean; error?: string }> {
  if (!env.RESEND_API_KEY) {
    return { ok: false, error: 'RESEND_API_KEY unset' }
  }

  const domain = lead.websiteUrl?.replace(/^https?:\/\//, '').split('/')[0] ?? 'your site'
  const subject = `Your Job Leak Scorecard — ${domain} (${overallScore}/100)`

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.RESEND_FROM,
        to: [lead.email],
        reply_to: env.LEAD_NOTIFY_EMAIL,
        subject,
        html: teaserHtml,
      }),
    })
    if (!res.ok) {
      const text = await res.text()
      return { ok: false, error: `Resend ${res.status}: ${text}` }
    }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'send failed' }
  }
}

/**
 * Notify operator when scorecard is held for review.
 */
export async function notifyScorecardHeld(
  lead: Lead,
  runId: string,
  reasons: string[]
): Promise<void> {
  if (!env.RESEND_API_KEY) return

  const html = `
    <p>Scorecard held for <strong>${escapeHtml(lead.name)}</strong> (${escapeHtml(lead.email)})</p>
    <p>Site: ${escapeHtml(lead.websiteUrl ?? '—')}</p>
    <p>Reasons:</p><ul>${reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
    <p><a href="${env.NEXT_PUBLIC_APP_URL}/dashboard/leads">Review in dashboard</a></p>`

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.RESEND_FROM,
        to: [env.LEAD_NOTIFY_EMAIL],
        subject: `Scorecard held: ${lead.name}`,
        html,
      }),
    })
  } catch (err) {
    console.error('[scorecard] held notification failed', err)
  }
}
