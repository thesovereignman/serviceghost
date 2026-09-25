import { env } from '@/lib/env'
import type { Lead } from '@/db/schema'

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

/** Legacy runs are retained for history. All prospect delivery now requires the
 * assessment outbox, consent and suppression checks, and SES tracking. */
export async function sendScorecardTeaser(
  _lead: Lead,
  _teaserHtml: string,
  _overallScore: number
): Promise<{ ok: boolean; error?: string }> {
  void [_lead, _teaserHtml, _overallScore]
  return { ok: false, error: 'Legacy prospect delivery disabled. Use the assessment workspace and SES outbox.' }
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
