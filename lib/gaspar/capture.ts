import { z } from 'zod'
import { captureServerEvent } from '@/lib/analytics/posthog-server'
import { isGasparLiveWrites } from '@/lib/gaspar/enabled'
import { GASPAR_POSTHOG_EVENTS } from '@/lib/gaspar/facts'

export const gasparLeadSchema = z.object({
  name: z.string().min(1).max(120).trim(),
  phone: z.string().min(7).max(40).trim(),
  email: z.string().email().max(200).trim(),
  trade: z.string().max(80).trim().optional().default(''),
  monthlyCalls: z.string().max(120).trim().optional().default(''),
  leadSpend: z.string().max(120).trim().optional().default(''),
  summary: z.string().max(4000).trim().optional().default(''),
  sourcePage: z.string().max(500).trim().optional().default(''),
  consent: z.boolean().optional().default(false),
})

export type GasparLeadInput = z.infer<typeof gasparLeadSchema>

function buildNotes(data: GasparLeadInput): string {
  const lines = [
    'Gaspar voice lead',
    data.trade ? `Trade: ${data.trade}` : null,
    data.monthlyCalls ? `Monthly calls: ${data.monthlyCalls}` : null,
    data.leadSpend ? `Lead spend: ${data.leadSpend}` : null,
    data.sourcePage ? `Source page: ${data.sourcePage}` : null,
    data.summary ? `Summary: ${data.summary}` : null,
  ]
  return lines.filter(Boolean).join('\n')
}

export type CaptureGasparLeadResult =
  | {
      ok: true
      dryRun: true
      liveWrites: false
      lead: GasparLeadInput
    }
  | {
      ok: true
      dryRun: false
      liveWrites: true
      leadId: string
      ghl: { synced: boolean; contactId?: string; reason?: string }
    }
  | { ok: false; error: string }

/**
 * Persist a Gaspar-qualified lead.
 * Default is dry-run (no DB / SES / GHL). Set GASPAR_LIVE_WRITES=true to write.
 * Preview deploys must leave that flag unset — they share the live DB.
 */
export async function captureGasparLead(
  raw: unknown
): Promise<CaptureGasparLeadResult> {
  const parsed = gasparLeadSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues.map((i) => i.message).join('; ') }
  }
  const data = parsed.data
  if (!data.consent) {
    return { ok: false, error: 'consent_required' }
  }

  if (!isGasparLiveWrites()) {
    console.info('[gaspar] dry-run capture_lead (GASPAR_LIVE_WRITES≠true)', {
      email: data.email,
      trade: data.trade,
      sourcePage: data.sourcePage,
    })
    try {
      await captureServerEvent(data.email.toLowerCase(), GASPAR_POSTHOG_EVENTS.leadCaptured, {
        dry_run: true,
        trade: data.trade || undefined,
        source_page: data.sourcePage || undefined,
      })
    } catch (err) {
      console.error('[gaspar] posthog dry-run failed', err)
    }
    return { ok: true, dryRun: true, liveWrites: false, lead: data }
  }

  try {
    const { db } = await import('@/db')
    const { leads } = await import('@/db/schema')
    const { notifyNewLead } = await import('@/lib/leads/notify')
    const { syncMarketingLeadToGhl } = await import('@/lib/ghl/sync-lead')

    const [lead] = await db
      .insert(leads)
      .values({
        name: data.name,
        email: data.email,
        phone: data.phone,
        businessType: data.trade || null,
        notes: buildNotes(data),
        source: 'gaspar',
      })
      .returning()

    if (!lead) {
      return { ok: false, error: 'insert_failed' }
    }

    await notifyNewLead(lead)

    const extraTags = ['Gaspar', 'gaspar']
    if (data.trade) extraTags.push(`trade:${data.trade.toLowerCase().replace(/\s+/g, '-')}`)
    if (/this week|asap|ready to buy|ghost system/i.test(data.summary)) {
      extraTags.push('hot')
    }

    const ghl = await syncMarketingLeadToGhl(lead, { extraTags })

    try {
      await captureServerEvent(data.email.toLowerCase(), GASPAR_POSTHOG_EVENTS.leadCaptured, {
        dry_run: false,
        lead_id: lead.id,
        trade: data.trade || undefined,
        ghl_synced: ghl.synced,
      })
    } catch (err) {
      console.error('[gaspar] posthog failed', err)
    }

    return {
      ok: true,
      dryRun: false,
      liveWrites: true,
      leadId: lead.id,
      ghl,
    }
  } catch (err) {
    console.error('[gaspar] capture_lead failed', err)
    return { ok: false, error: 'write_failed' }
  }
}
