import {
  addTags,
  isGhlSyncEnabled,
  listContactCustomFields,
  upsertContact,
  type GhlCustomField,
} from '@/lib/ghl/client'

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

type FieldIdMap = Record<string, string>

let cachedFieldIds: Promise<FieldIdMap> | null = null

/** Test hook: forget the cached custom field ids. */
export function resetUnlockFieldCache() {
  cachedFieldIds = null
}

/**
 * Look up contact custom field ids by fieldKey (e.g. `contact.scorecard_url`)
 * once per server instance. Returns {} on failure (missing scope etc.).
 */
async function lookupFieldIds(): Promise<FieldIdMap> {
  if (!cachedFieldIds) {
    cachedFieldIds = listContactCustomFields()
      .then((fields) => {
        const map: FieldIdMap = {}
        for (const f of fields) {
          if (f.id && f.fieldKey) map[f.fieldKey.replace(/^contact\./, '')] = f.id
        }
        return map
      })
      .catch((err) => {
        console.warn('[ghl-unlock-sync] custom field lookup failed; using field keys', err)
        cachedFieldIds = null
        return {}
      })
  }
  return cachedFieldIds
}

/**
 * Custom fields for the upsert. GHL accepts either a field `id` or `key`.
 * Order of preference per field:
 *   1. env override (GHL_FIELD_SCORECARD_URL_ID / GHL_FIELD_SCORECARD_PROSPECT_ID)
 *   2. id looked up at runtime by fieldKey `contact.scorecard_url` / `contact.scorecard_prospect`
 *   3. scorecard_url only: fall back to `key: 'scorecard_url'`
 * scorecard_prospect is optional and only sent when the field is known to exist,
 * so a missing field can never make GHL reject the whole upsert.
 */
export function buildUnlockCustomFields(
  buyer: Pick<ScorecardUnlockBuyer, 'scorecardUrl' | 'prospect'>,
  env: Record<string, string | undefined> = process.env,
  lookedUpIds: FieldIdMap = {}
): GhlCustomField[] {
  const urlId = env.GHL_FIELD_SCORECARD_URL_ID?.trim() || lookedUpIds.scorecard_url
  const fields: GhlCustomField[] = [
    urlId
      ? { id: urlId, fieldValue: buyer.scorecardUrl }
      : { key: 'scorecard_url', fieldValue: buyer.scorecardUrl },
  ]
  const prospectId = env.GHL_FIELD_SCORECARD_PROSPECT_ID?.trim() || lookedUpIds.scorecard_prospect
  if (buyer.prospect && prospectId) {
    fields.push({ id: prospectId, fieldValue: buyer.prospect })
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
      customFields: buildUnlockCustomFields(
        buyer,
        process.env,
        process.env.GHL_FIELD_SCORECARD_URL_ID?.trim() ? {} : await lookupFieldIds()
      ),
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
