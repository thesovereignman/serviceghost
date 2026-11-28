import { drainWebsiteForms } from './forms-outbox'

export type SyncableLead = {
  id: string
  name: string
  email: string
  phone?: string | null
  websiteUrl?: string | null
  businessName?: string | null
  businessType?: string | null
  source: string
}

// The intake transaction has already queued this website lead. This is a best-effort
// fast delivery. During an outage the independent cron owns the retry.
export async function syncMarketingLeadToGhl(
  lead: SyncableLead,
): Promise<{ synced: boolean; reason?: string }> {
  if (process.env.VERCEL_ENV !== 'production') return { synced: false, reason: 'sync_disabled' }
  try {
    const result = await drainWebsiteForms(lead.id)
    if (result.delivered) return { synced: true }
    return {
      synced: false,
      reason: result.failed ? 'retry_pending' : result.suppressed ? 'suppressed' : 'no_due_delivery',
    }
  } catch {
    console.warn('[growthos-website-forms] immediate delivery deferred')
    return { synced: false, reason: 'retry_pending' }
  }
}
