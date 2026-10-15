import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const upsertContact = vi.fn()
const addTags = vi.fn()
const isGhlSyncEnabled = vi.fn()
const listContactCustomFields = vi.fn()

vi.mock('@/lib/ghl/client', () => ({
  upsertContact: (...args: unknown[]) => upsertContact(...args),
  addTags: (...args: unknown[]) => addTags(...args),
  isGhlSyncEnabled: () => isGhlSyncEnabled(),
  listContactCustomFields: () => listContactCustomFields(),
}))

import {
  SCORECARD_UNLOCKED_TAG,
  buildUnlockCustomFields,
  resetUnlockFieldCache,
  splitName,
  syncScorecardUnlockToGhl,
} from '../sync-unlock'

const URL_ = 'https://serviceghost.ai/scorecard/3a6bc142-42f8-410e-836e-1f6306191df7/v3'

describe('syncScorecardUnlockToGhl', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
    isGhlSyncEnabled.mockReturnValue(true)
    upsertContact.mockResolvedValue({ id: 'c_1' })
    addTags.mockResolvedValue(undefined)
    listContactCustomFields.mockResolvedValue([
      { id: 'fld_url', fieldKey: 'contact.scorecard_url' },
      { id: 'fld_prospect', fieldKey: 'contact.scorecard_prospect' },
    ])
    resetUnlockFieldCache()
  })
  afterEach(() => vi.clearAllMocks())

  it('upserts the buyer with scorecard_url and adds the scorecard-unlocked tag', async () => {
    const res = await syncScorecardUnlockToGhl({
      email: 'buyer@example.com',
      name: 'Pat Q Buyer',
      phone: '+15555550100',
      scorecardUrl: URL_,
      prospect: 'advanced-prop-tech',
      sessionId: 'cs_test_1',
    })
    expect(res).toEqual({ synced: true, contactId: 'c_1' })
    expect(upsertContact).toHaveBeenCalledWith({
      firstName: 'Pat',
      lastName: 'Q Buyer',
      email: 'buyer@example.com',
      phone: '+15555550100',
      customFields: [
        { id: 'fld_url', fieldValue: URL_ },
        { id: 'fld_prospect', fieldValue: 'advanced-prop-tech' },
      ],
    })
    expect(addTags).toHaveBeenCalledWith('c_1', [SCORECARD_UNLOCKED_TAG])
  })

  it('falls back to the scorecard_url key when field lookup fails', async () => {
    listContactCustomFields.mockRejectedValue(new Error('GHL 403 scope'))
    await syncScorecardUnlockToGhl({ email: 'a@b.co', scorecardUrl: URL_, prospect: 'apt' })
    expect(upsertContact.mock.calls[0][0].customFields).toEqual([{ key: 'scorecard_url', fieldValue: URL_ }])
    expect(addTags).toHaveBeenCalledWith('c_1', [SCORECARD_UNLOCKED_TAG])
  })

  it('never throws when GHL fails', async () => {
    upsertContact.mockRejectedValue(new Error('GHL /contacts/upsert 401'))
    const res = await syncScorecardUnlockToGhl({ email: 'a@b.co', scorecardUrl: URL_ })
    expect(res.synced).toBe(false)
    expect(res.reason).toContain('401')
    expect(addTags).not.toHaveBeenCalled()
  })

  it('skips when sync is disabled or there is no email/phone', async () => {
    isGhlSyncEnabled.mockReturnValue(false)
    expect((await syncScorecardUnlockToGhl({ email: 'a@b.co', scorecardUrl: URL_ })).reason).toBe('sync_disabled')
    isGhlSyncEnabled.mockReturnValue(true)
    expect((await syncScorecardUnlockToGhl({ scorecardUrl: URL_ })).reason).toBe('no_contact_details')
    expect(upsertContact).not.toHaveBeenCalled()
  })
})

describe('helpers', () => {
  it('splits names', () => {
    expect(splitName('Jason')).toEqual({ firstName: 'Jason' })
    expect(splitName('  ')).toEqual({})
    expect(splitName(null)).toEqual({})
  })

  it('uses field ids from env when set', () => {
    expect(
      buildUnlockCustomFields({ scorecardUrl: URL_, prospect: null }, { GHL_FIELD_SCORECARD_URL_ID: 'fld_1' })
    ).toEqual([{ id: 'fld_1', fieldValue: URL_ }])
  })

  it('never sends scorecard_prospect unless the field is known to exist', () => {
    expect(buildUnlockCustomFields({ scorecardUrl: URL_, prospect: 'apt' }, {}, {})).toEqual([
      { key: 'scorecard_url', fieldValue: URL_ },
    ])
  })
})
