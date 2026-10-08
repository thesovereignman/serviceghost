import { firstTouchUtmProps, type FirstTouchAttribution } from '@/lib/analytics/first-touch'
import { addTags, isGhlSyncEnabled, upsertContact } from '@/lib/ghl/client'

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

function ghlAttributionFields(firstTouch?: FirstTouchAttribution | null) {
  const utm = firstTouchUtmProps(firstTouch)
  if (!Object.keys(utm).length) return []
  const fields: Array<{ key: string; fieldValue: string }> = [
    { key: 'first_touch', fieldValue: JSON.stringify(utm) },
  ]
  if (utm.utm_source) fields.push({ key: 'utm_source', fieldValue: utm.utm_source })
  if (utm.utm_campaign) fields.push({ key: 'utm_campaign', fieldValue: utm.utm_campaign })
  return fields
}

/**
 * Upsert a marketing lead (assessment/contact form) into the SG **sales** GHL location.
 * No-ops when sync disabled. Never throws to the caller — logs and returns error status.
 */
export async function syncMarketingLeadToGhl(
  lead: SyncableLead,
  firstTouch?: FirstTouchAttribution | null
): Promise<{ synced: boolean; contactId?: string; reason?: string }> {
  if (!isGhlSyncEnabled()) {
    return { synced: false, reason: 'sync_disabled' }
  }

  try {
    // Upsert contact (without tags — upsert replaces all tags if present)
    const contact = await upsertContact({
      name: lead.name,
      email: lead.email,
      phone: lead.phone ?? undefined,
      website: lead.websiteUrl ?? undefined,
      companyName: lead.businessName ?? lead.websiteUrl ?? undefined,
      customFields: [
        { key: 'hub_lead_id', fieldValue: lead.id },
        { key: 'source', fieldValue: lead.source },
        ...(lead.businessType ? [{ key: 'business_type', fieldValue: lead.businessType }] : []),
        ...ghlAttributionFields(firstTouch),
      ],
    })

    if (!contact?.id) {
      throw new Error('GHL upsert returned no contact id')
    }

    // Add tags (separate call — never overwrite existing tags)
    const tags = ['serviceghost.ai']
    
    // Add source-specific tag
    if (lead.source === 'assessment') {
      tags.push('Assessment')
    } else if (lead.source === 'contact') {
      tags.push('Contact Form')
    }

    await addTags(contact.id, tags)

    return { synced: true, contactId: contact.id }
  } catch (err) {
    console.error('[ghl-lead-sync] failed', { leadId: lead.id, source: lead.source }, err)
    return { synced: false, reason: err instanceof Error ? err.message : 'unknown_error' }
  }
}
