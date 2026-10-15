import { addTags, isGhlSyncEnabled, upsertContact, type GhlCustomField } from '@/lib/ghl/client'

/** GHL workflow trigger: Tag Added = scorecard-unlocked -> email + SMS {{contact.scorecard_url}}. */
export const SCORECARD_UNLOCKED_TAG = 'scorecard-unlocked'

export type ScorecardUnlockBuyer = {
  email?: string | null
  name?: string | null
  phone?: string | null
  scorecardUrl: string
  prospect?: string | null
  scorecardId?: string | null
  sessionId?: string | null
}

export function splitName(name?: string | null): { firstName?: string; lastName?: string } {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return {}
  const [firstName, ...rest] = parts
  return rest.length ? { firstName, lastName: rest.join(' ') } : { firstName }
}

/**
 * Custom fields for the upsert. GHL accepts either a field `id` or `key`.
 * Default to the field keys (scorecard_url / scorecard_prospect); set
 * GHL_FIELD_SCORECARD_URL_ID / GHL_FIELD_SCORECARD_PROSPECT_ID to pin ids.
 */
export function buildUnlockCustomFields(
  buyer: Pick<ScorecardUnlockBuyer, 'scorecardUrl' | 'prospect'>,
  env: Record<string, string | undefined> = process.env
): GhlCustomField[] {
  const field = (idEnv: string | undefined, key: string, value: string): GhlCustomField =>
    idEnv?.trim() ? { id: idEnv.trim(), fieldValue: value } : { key, fieldValue: value }

  const fields = [field(env.GHL_FIELD_SCORECARD_URL_ID, 'scorecard_url', buyer.scorecardUrl)]
  if (buyer.prospect) {
    fields.push(field(env.GHL_FIELD_SCORECARD_PROSPECT_ID, 'scorecard_prospect', buyer.prospect))
  }
  return fields
}

/**
 * Upsert the paying buyer into the SG sales GHL location, store their
 * scorecard link, and add the `scorecard-unlocked` tag so the GHL workflow
 * emails + texts it. Never throws; logs and returns a status.
 */
export async function syncScorecardUnlockToGhl(
  buyer: ScorecardUnlockBuyer
): Promise<{ synced: boolean; contactId?: string; reason?: string }> {
  if (!isGhlSyncEnabled()) {
    console.warn('[ghl-unlock-sync] skipped: GHL sync disabled', { sessionId: buyer.sessionId })
    return { synced: false, reason: 'sync_disabled' }
  }
  const email = buyer.email?.trim() || undefined
  const phone = buyer.phone?.trim() || undefined
  if (!email && !phone) {
    console.warn('[ghl-unlock-sync] skipped: no email or phone on session', { sessionId: buyer.sessionId })
    return { synced: false, reason: 'no_contact_details' }
  }

  try {
    const contact = await upsertContact({
      ...splitName(buyer.name),
      email,
      phone,
      customFields: buildUnlockCustomFields(buyer),
    })
    if (!contact?.id) throw new Error('GHL upsert returned no contact id')

    await addTags(contact.id, [SCORECARD_UNLOCKED_TAG])

    console.log('[ghl-unlock-sync] synced', {
      contactId: contact.id,
      sessionId: buyer.sessionId,
      scorecardId: buyer.scorecardId ?? null,
      prospect: buyer.prospect ?? null,
    })
    return { synced: true, contactId: contact.id }
  } catch (err) {
    console.error('[ghl-unlock-sync] failed', { sessionId: buyer.sessionId }, err)
    return { synced: false, reason: err instanceof Error ? err.message : 'unknown_error' }
  }
}
