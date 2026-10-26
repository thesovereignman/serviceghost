import { beforeEach, describe, expect, it, vi } from 'vitest'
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
import { SCORECARD_NEXT_STEP } from '@/lib/ghl/sync-scorecard'

const upsertContact = vi.fn()
const addTags = vi.fn()
const isGhlSyncEnabled = vi.fn()

vi.mock('@/lib/ghl/client', () => ({
  upsertContact: (...args: unknown[]) => upsertContact(...args),
  addTags: (...args: unknown[]) => addTags(...args),
  isGhlSyncEnabled: (...args: unknown[]) => isGhlSyncEnabled(...args),
}))

const { syncScorecardToGhl } = await import('@/lib/ghl/sync-scorecard')

const built = {
  email: 'owner@harborhvac.com',
  name: 'Pat Harbor',
  website: 'https://harborhvac.com',
  teaserUrl: 'https://serviceghost.ai/scorecard/lead-1/teaser',
  fullUrl: 'https://serviceghost.ai/scorecard/lead-1/v3',
  score: 41,
  topLeak: 'Missed after-hours calls',
  trade: 'hvac',
  date: '2026-10-21T15:04:05.000Z',
  stripeLink: 'https://serviceghost.ai/api/scorecard/unlock?id=lead-1',
  stage: 'built' as const,
}

function fieldMap(fields: Array<{ id?: string; fieldValue?: string | number }>) {
  return Object.fromEntries(fields.map((f) => [f.id, f.fieldValue]))
}

describe('syncScorecardToGhl', () => {
  beforeEach(() => {
    upsertContact.mockReset()
    addTags.mockReset()
    isGhlSyncEnabled.mockReset()
    isGhlSyncEnabled.mockReturnValue(true)
    upsertContact.mockResolvedValue({ id: 'ghl-1' })
    addTags.mockResolvedValue(undefined)
  })

  it('writes built-stage field ids and values without replacing tags', async () => {
    const result = await syncScorecardToGhl(built)
    expect(result).toEqual({ synced: true, contactId: 'ghl-1' })

    const body = upsertContact.mock.calls[0][0]
    expect(body.email).toBe(built.email)
    expect(body.name).toBe(built.name)
    expect(body.website).toBe(built.website)
    expect(body.tags).toBeUndefined()

    const fields = fieldMap(body.customFields)
    expect(fields[GHL_FIELD_SCORECARD_TEASER_URL]).toBe(built.teaserUrl)
    expect(fields[GHL_FIELD_SCORECARD_FULL_REPORT_URL]).toBe(built.fullUrl)
    expect(fields[GHL_FIELD_SCORECARD_SCORE]).toBe(41)
    expect(fields[GHL_FIELD_SCORECARD_BIGGEST_LEAK]).toBe(built.topLeak)
    expect(fields[GHL_FIELD_NICHE_TRADE]).toBe('hvac')
    expect(fields[GHL_FIELD_SCORECARD_DATE]).toBe('2026-10-21')
    expect(fields[GHL_FIELD_SCORECARD_STRIPE_LINK]).toBe(built.stripeLink)
    expect(fields[GHL_FIELD_SCORECARD_STAGE]).toBe('built')
    expect(fields[GHL_FIELD_SCORECARD_NEXT_STEP]).toBe(SCORECARD_NEXT_STEP.built)
    expect(fields[GHL_FIELD_SCORECARD_STATUS_DO_NOT_WRITE]).toBeUndefined()

    expect(addTags).toHaveBeenCalledWith('ghl-1', ['scorecard-built'])
  })

  it('sent writes only passed fields and adds scorecard-sent', async () => {
    await syncScorecardToGhl({
      email: built.email,
      teaserUrl: built.teaserUrl,
      stage: 'sent',
    })

    const fields = fieldMap(upsertContact.mock.calls[0][0].customFields)
    expect(Object.keys(fields)).toEqual([
      GHL_FIELD_SCORECARD_TEASER_URL,
      GHL_FIELD_SCORECARD_STAGE,
      GHL_FIELD_SCORECARD_NEXT_STEP,
    ])
    expect(fields[GHL_FIELD_SCORECARD_STAGE]).toBe('sent')
    expect(fields[GHL_FIELD_SCORECARD_NEXT_STEP]).toBe(SCORECARD_NEXT_STEP.sent)
    expect(fields[GHL_FIELD_SCORECARD_SCORE]).toBeUndefined()
    expect(addTags).toHaveBeenCalledWith('ghl-1', ['scorecard-sent'])
  })

  it('paid and delivered add scorecard-unlocked and default next steps', async () => {
    await syncScorecardToGhl({ email: built.email, stage: 'paid' })
    await syncScorecardToGhl({
      email: built.email,
      fullUrl: built.fullUrl,
      score: 41,
      stage: 'delivered',
    })

    expect(addTags.mock.calls[0][1]).toEqual(['scorecard-unlocked'])
    expect(addTags.mock.calls[1][1]).toEqual(['scorecard-unlocked'])

    const paid = fieldMap(upsertContact.mock.calls[0][0].customFields)
    const delivered = fieldMap(upsertContact.mock.calls[1][0].customFields)
    expect(paid[GHL_FIELD_SCORECARD_STAGE]).toBe('paid')
    expect(paid[GHL_FIELD_SCORECARD_NEXT_STEP]).toBe(SCORECARD_NEXT_STEP.paid)
    expect(delivered[GHL_FIELD_SCORECARD_STAGE]).toBe('delivered')
    expect(delivered[GHL_FIELD_SCORECARD_NEXT_STEP]).toBe(SCORECARD_NEXT_STEP.delivered)
    expect(delivered[GHL_FIELD_SCORECARD_FULL_REPORT_URL]).toBe(built.fullUrl)
    expect(delivered[GHL_FIELD_SCORECARD_SCORE]).toBe(41)
  })

  it('does not throw when GHL fails', async () => {
    upsertContact.mockRejectedValue(new Error('timeout'))
    await expect(syncScorecardToGhl(built)).resolves.toEqual({
      synced: false,
      reason: 'sync_failed',
    })
    expect(addTags).not.toHaveBeenCalled()
  })

  it('does not throw when addTags fails', async () => {
    addTags.mockRejectedValue(new Error('tag failed'))
    await expect(syncScorecardToGhl(built)).resolves.toEqual({
      synced: false,
      reason: 'sync_failed',
    })
  })

  it('skips when sync is disabled or email is blank', async () => {
    isGhlSyncEnabled.mockReturnValue(false)
    await expect(syncScorecardToGhl(built)).resolves.toEqual({
      synced: false,
      reason: 'sync_disabled',
    })

    isGhlSyncEnabled.mockReturnValue(true)
    await expect(syncScorecardToGhl({ ...built, email: '  ' })).resolves.toEqual({
      synced: false,
      reason: 'missing_email',
    })
    expect(upsertContact).not.toHaveBeenCalled()
  })
})
