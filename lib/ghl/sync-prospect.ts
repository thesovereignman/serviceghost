import { addTags, isGhlSyncEnabled, upsertContact } from '@/lib/ghl/client'

export type SyncableProspect = {
  id: string
  name: string
  phone: string | null
  email?: string | null
  address?: string | null
  city: string
  niche: string
  websiteUrl?: string | null
  qualificationScore: number | null
  qualificationTier: string | null
}

/**
 * Upsert a Hub gold/silver prospect into the SG **sales** GHL location.
 * No-ops when sync disabled, tier is skip/null, or phone missing.
 */
export async function syncQualifiedProspectToGhl(
  prospect: SyncableProspect
): Promise<{ synced: boolean; contactId?: string; reason?: string }> {
  if (!isGhlSyncEnabled()) {
    return { synced: false, reason: 'sync_disabled' }
  }

  const tier = (prospect.qualificationTier ?? '').toLowerCase()
  if (tier !== 'gold' && tier !== 'silver') {
    return { synced: false, reason: 'tier_not_dialable' }
  }

  const phone = (prospect.phone ?? '').trim()
  if (!phone) {
    return { synced: false, reason: 'missing_phone' }
  }

  const tag = tier === 'gold' ? 'Gold' : 'Silver'

  const contact = await upsertContact({
    name: prospect.name,
    phone,
    email: prospect.email ?? undefined,
    address1: prospect.address ?? undefined,
    city: prospect.city,
    website: prospect.websiteUrl ?? undefined,
    companyName: prospect.name,
    customFields: [
      { key: 'presence_score', fieldValue: String(prospect.qualificationScore ?? '') },
      { key: 'qualification_tier', fieldValue: tier },
      { key: 'hub_prospect_id', fieldValue: prospect.id },
      { key: 'niche', fieldValue: prospect.niche },
      { key: 'source_city', fieldValue: prospect.city },
    ],
  })

  if (!contact?.id) {
    throw new Error('GHL upsert returned no contact id')
  }

  await addTags(contact.id, [tag])

  return { synced: true, contactId: contact.id }
}
