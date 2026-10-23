import { addTags, isGhlSyncEnabled, upsertContact } from '@/lib/ghl/client'
import type { GhlCustomField } from '@/lib/ghl/client'
import {
  GHL_FIELD_NICHE_TRADE,
  GHL_FIELD_SCORECARD_BIGGEST_LEAK,
  GHL_FIELD_SCORECARD_DATE,
  GHL_FIELD_SCORECARD_FULL_REPORT_URL,
  GHL_FIELD_SCORECARD_NEXT_STEP,
  GHL_FIELD_SCORECARD_SCORE,
  GHL_FIELD_SCORECARD_STAGE,
  GHL_FIELD_SCORECARD_STATUS_DO_NOT_WRITE,
  GHL_FIELD_SCORECARD_STRIPE_LINK,
  GHL_FIELD_SCORECARD_TEASER_URL,
} from '@/lib/ghl/fields'

export type ScorecardSyncStage = 'built' | 'sent' | 'opened' | 'paid' | 'delivered'

export type ScorecardSync = {
  email: string
  name?: string
  website?: string
  teaserUrl?: string
  fullUrl?: string
  score?: number
  topLeak?: string
  trade?: string
  date?: string
  stripeLink?: string
  stage: ScorecardSyncStage
  nextStep?: string
}

export const SCORECARD_NEXT_STEP: Record<ScorecardSyncStage, string> = {
  built: 'Send teaser',
  sent: 'Follow up on teaser; offer 15-min fix call',
  opened: '',
  paid: 'Jason verifies full report, then deliver',
  delivered: 'Book fix call / Ghost Care offer',
}

function tagsForStage(stage: ScorecardSyncStage): string[] {
  if (stage === 'built') return ['scorecard-built']
  if (stage === 'sent') return ['scorecard-sent']
  if (stage === 'paid' || stage === 'delivered') return ['scorecard-unlocked']
  return []
}

function pushField(
  fields: GhlCustomField[],
  id: string,
  value: string | number | undefined
): void {
  if (value === undefined) return
  if (typeof value === 'string' && value.length === 0) return
  fields.push({ id, fieldValue: value })
}

function toDateOnly(value: string): string {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/)
  return match?.[1] ?? value
}

/**
 * Upsert scorecard fields + stage tags on the SG sales GHL contact.
 * Only writes fields that were passed. Never throws.
 */
export async function syncScorecardToGhl(
  s: ScorecardSync
): Promise<{ synced: boolean; contactId?: string; reason?: string }> {
  if (!isGhlSyncEnabled()) {
    return { synced: false, reason: 'sync_disabled' }
  }

  const email = s.email.trim()
  if (!email) {
    return { synced: false, reason: 'missing_email' }
  }

  try {
    const nextStep = s.nextStep ?? SCORECARD_NEXT_STEP[s.stage]
    const customFields: GhlCustomField[] = []

    pushField(customFields, GHL_FIELD_SCORECARD_TEASER_URL, s.teaserUrl)
    pushField(customFields, GHL_FIELD_SCORECARD_FULL_REPORT_URL, s.fullUrl)
    pushField(customFields, GHL_FIELD_SCORECARD_SCORE, s.score)
    pushField(customFields, GHL_FIELD_SCORECARD_BIGGEST_LEAK, s.topLeak)
    pushField(customFields, GHL_FIELD_NICHE_TRADE, s.trade)
    pushField(customFields, GHL_FIELD_SCORECARD_DATE, s.date ? toDateOnly(s.date) : undefined)
    pushField(customFields, GHL_FIELD_SCORECARD_STRIPE_LINK, s.stripeLink)
    pushField(customFields, GHL_FIELD_SCORECARD_STAGE, s.stage)
    pushField(customFields, GHL_FIELD_SCORECARD_NEXT_STEP, nextStep || undefined)

    if (customFields.some((f) => f.id === GHL_FIELD_SCORECARD_STATUS_DO_NOT_WRITE)) {
      throw new Error('refusing to write old Scorecard Status field')
    }

    const contact = await upsertContact({
      email,
      name: s.name,
      website: s.website,
      customFields,
    })

    if (!contact?.id) {
      throw new Error('GHL upsert returned no contact id')
    }

    const tags = tagsForStage(s.stage)
    if (tags.length) {
      await addTags(contact.id, tags)
    }

    return { synced: true, contactId: contact.id }
  } catch (err) {
    console.error('[ghl-scorecard-sync] failed', { email, stage: s.stage }, err)
    return { synced: false, reason: err instanceof Error ? err.message : 'unknown_error' }
  }
}
