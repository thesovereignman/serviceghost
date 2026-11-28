import { afterEach, describe, expect, it, vi } from 'vitest'
const drain = vi.hoisted(() => vi.fn())
vi.mock('../forms-outbox', () => ({ drainWebsiteForms: drain }))
import { syncMarketingLeadToGhl } from '../sync-lead'
const lead = { id: 'saved-row', name: 'Owner', email: 'owner@example.test', source: 'contact' }

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetAllMocks()
})
describe('website form fast delivery', () => {
  it('uses only the transactionally queued local row ID', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    drain.mockResolvedValue({ delivered: 1 })
    expect(await syncMarketingLeadToGhl(lead)).toEqual({ synced: true })
    expect(drain).toHaveBeenCalledWith(lead.id)
  })
  it('leaves source failures eligible for the cron', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    drain.mockRejectedValue(Error('source down'))
    expect(await syncMarketingLeadToGhl(lead)).toEqual({ synced: false, reason: 'retry_pending' })
  })
  it('never syncs a preview or uses the old shared credentials', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.stubEnv('GHL_PIT_TOKEN', 'legacy-test-token')
    expect((await syncMarketingLeadToGhl(lead)).synced).toBe(false)
    expect(drain).not.toHaveBeenCalled()
  })
})
