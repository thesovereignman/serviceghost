import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  GHL_FIELD_BUSINESS_TYPE,
  GHL_FIELD_HUB_LEAD_ID,
  GHL_FIELD_NICHE_TRADE,
} from '@/lib/ghl/fields'

const upsertContact = vi.fn()
const addTags = vi.fn()
const isGhlSyncEnabled = vi.fn()

vi.mock('@/lib/ghl/client', () => ({
  upsertContact: (...args: unknown[]) => upsertContact(...args),
  addTags: (...args: unknown[]) => addTags(...args),
  isGhlSyncEnabled: (...args: unknown[]) => isGhlSyncEnabled(...args),
}))

const { syncMarketingLeadToGhl } = await import('@/lib/ghl/sync-lead')

const lead = {
  id: 'lead-123',
  name: 'Mike Rivera',
  email: 'mike@marinosplumbing.com',
  phone: '555-0100',
  websiteUrl: 'https://marinosplumbing.com',
  businessName: 'Marinos Plumbing',
  businessType: 'plumbing',
  source: 'assessment',
}

describe('syncMarketingLeadToGhl', () => {
  beforeEach(() => {
    upsertContact.mockReset()
    addTags.mockReset()
    isGhlSyncEnabled.mockReset()
    isGhlSyncEnabled.mockReturnValue(true)
    upsertContact.mockResolvedValue({ id: 'contact-1' })
    addTags.mockResolvedValue(undefined)
  })

  it('writes hub_lead_id and business type by field id, not source', async () => {
    const result = await syncMarketingLeadToGhl(lead)

    expect(result).toEqual({ synced: true, contactId: 'contact-1' })
    const body = upsertContact.mock.calls[0][0]
    expect(body.website).toBe('https://marinosplumbing.com')
    expect(body.customFields).toEqual([
      { id: GHL_FIELD_HUB_LEAD_ID, fieldValue: 'lead-123' },
      { id: GHL_FIELD_BUSINESS_TYPE, fieldValue: 'plumbing' },
      { id: GHL_FIELD_NICHE_TRADE, fieldValue: 'plumbing' },
    ])
    expect(body.customFields.some((f: { key?: string }) => f.key === 'source')).toBe(false)
    expect(body.tags).toBeUndefined()
  })

  it('adds serviceghost.ai, sg-prospect, and Assessment — not the business type', async () => {
    await syncMarketingLeadToGhl(lead)

    expect(addTags).toHaveBeenCalledWith('contact-1', [
      'serviceghost.ai',
      'sg-prospect',
      'Assessment',
    ])
    expect(addTags.mock.calls[0][1]).not.toContain('plumbing')
  })

  it('tags contact-form leads as Contact Form', async () => {
    await syncMarketingLeadToGhl({ ...lead, source: 'contact', businessType: null })

    const body = upsertContact.mock.calls[0][0]
    expect(body.customFields).toEqual([
      { id: GHL_FIELD_HUB_LEAD_ID, fieldValue: 'lead-123' },
    ])
    expect(addTags).toHaveBeenCalledWith('contact-1', [
      'serviceghost.ai',
      'sg-prospect',
      'Contact Form',
    ])
  })

  it('returns sync_disabled without calling GHL', async () => {
    isGhlSyncEnabled.mockReturnValue(false)
    await expect(syncMarketingLeadToGhl(lead)).resolves.toEqual({
      synced: false,
      reason: 'sync_disabled',
    })
    expect(upsertContact).not.toHaveBeenCalled()
    expect(addTags).not.toHaveBeenCalled()
  })

  it('does not throw when GHL fails', async () => {
    upsertContact.mockRejectedValue(new Error('GHL down'))
    await expect(syncMarketingLeadToGhl(lead)).resolves.toEqual({
      synced: false,
      reason: 'sync_failed',
    })
  })
})
