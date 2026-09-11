import { env } from '@/lib/env'
import type { Lead } from '@/db/schema'

/**
 * Email a new-lead notification via Resend's REST API (plain fetch,
 * no SDK dependency). Never throws — a failed or skipped email must
 * not fail the form submission; the lead is already in the DB.
 */
export async function notifyNewLead(lead: Lead): Promise<void> {
  if (!env.RESEND_API_KEY) {
    console.log(
      `[leads] RESEND_API_KEY unset — skipping email notification for lead ${lead.id} (${lead.source})`
    )
    return
  }

  const rows: Array<[string, string | null]> = [
    [
      'Source',
      lead.source === 'assessment' || lead.source === 'scorecard'
        ? 'Job Leak Assessment'
        : lead.source === 'redesign'
          ? 'Redesign landing page ($199 offer)'
          : lead.source === 'contact'
            ? 'Contact / Launch Call form'
            : lead.source === 'roof-estimate'
              ? 'Roof estimate calculator (homeowner demo)'
              : lead.source === 'roof-estimate-contractor'
                ? 'Roof Quote Layer (contractor interest)'
                : lead.source === 'namecrawl-audit'
                  ? 'Namecrawl AI Visibility Audit'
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

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.RESEND_FROM,
        to: [env.LEAD_NOTIFY_EMAIL],
        reply_to: lead.email,
        subject: `New ${lead.source} lead: ${lead.name}${lead.businessName ? ` (${lead.businessName})` : ''}`,
        html,
      }),
    })
    if (!res.ok) {
      console.error(`[leads] Resend responded ${res.status}: ${await res.text()}`)
    }
  } catch (err) {
    console.error('[leads] email notification failed', err)
  }
}

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
