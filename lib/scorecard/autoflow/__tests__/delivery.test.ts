import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fixtureV3Report } from '../fixture-report'

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  select: vi.fn(),
  update: vi.fn(),
  sync: vi.fn(),
}))

vi.mock('@/db', () => ({
  db: { select: mocks.select, update: mocks.update },
}))
vi.mock('@/lib/leads/notify', () => ({ sendScorecardTeaserEmail: mocks.send }))
vi.mock('@/lib/ghl', () => ({ syncMarketingLeadToGhl: vi.fn() }))
vi.mock('@/lib/ghl/sync-scorecard', () => ({ syncScorecardToGhl: mocks.sync }))

import { deliverTeaser } from '../runner'

const lead = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'there',
  email: 'owner@harborhvac.test',
  websiteUrl: 'https://harborhvac.test',
}

describe('scorecard email delivery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.select.mockReturnValue({
      from: () => ({ where: () => ({ limit: async () => [{ teaserEmailSentAt: null, emailConfirmedAt: new Date('2026-01-01T00:00:00Z') }] }) }),
    })
    mocks.update.mockReturnValue({ set: () => ({ where: async () => [] }) })
    mocks.sync.mockResolvedValue({ synced: false, reason: 'disabled' })
  })

  it('leaves the ready scorecard eligible for retry when email delivery fails', async () => {
    mocks.send.mockResolvedValue({ success: false })
    await expect(deliverTeaser(lead, fixtureV3Report(), `/scorecard/${lead.id}/teaser`)).rejects.toThrow('not sent')
    expect(mocks.update).not.toHaveBeenCalled()
    expect(mocks.sync).not.toHaveBeenCalled()
  })

  it('holds the teaser until the address is confirmed', async () => {
    mocks.select.mockReturnValue({
      from: () => ({ where: () => ({ limit: async () => [{ teaserEmailSentAt: null, emailConfirmedAt: null }] }) }),
    })
    await expect(deliverTeaser(lead, fixtureV3Report(), `/scorecard/${lead.id}/teaser`)).resolves.toBe(false)
    expect(mocks.send).not.toHaveBeenCalled()
    expect(mocks.update).not.toHaveBeenCalled()
  })

  it('records delivery only after the provider reports success', async () => {
    mocks.send.mockResolvedValue({ success: true })
    await deliverTeaser(lead, fixtureV3Report(), `/scorecard/${lead.id}/teaser`)
    expect(mocks.send).toHaveBeenCalledWith(expect.objectContaining({
      fullReportUrl: `https://serviceghost.ai/scorecard/${lead.id}/v3#unlock`,
    }))
    expect(mocks.update).toHaveBeenCalledTimes(1)
    expect(mocks.sync).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      leadId: lead.id, stage: 'sent', sentTeaser: expect.objectContaining({ bookingUrl: 'https://serviceghost.ai/book' }),
    }))
  })
})
