import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const notices = vi.fn(async () => ({ alerts: 1, acks: 1, errors: 0 }))
const stuck = vi.fn(async () => 2)

describe('scorecard drain cron', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.doMock('@/lib/scorecard/autoflow/runner', () => ({ drainQueuedJobs: vi.fn() }))
    vi.doMock('@/lib/scorecard/autoflow/enabled', () => ({ isScorecardAutoflowEnabled: () => false }))
    vi.doMock('@/lib/scorecard/grow-preview-delivery', () => ({ deliverPublishedGrowPreviews: async () => 'idle' }))
    vi.doMock('@/lib/scorecard/confirmed-grow-queue', () => ({ dispatchConfirmedGrow: async () => 'idle' }))
    vi.doMock('@/lib/scorecard/grow-notices', () => ({ processGrowNotices: notices, countStuckGrowJobs: stuck }))
    vi.stubEnv('CRON_SECRET', 'fixture-cron')
    notices.mockClear()
    stuck.mockClear()
  })
  afterEach(() => vi.unstubAllEnvs())

  const call = async () => {
    const { GET } = await import('@/app/api/scorecard/drain/route')
    return GET(new NextRequest('https://serviceghost.ai/api/scorecard/drain', { headers: { authorization: 'Bearer fixture-cron' } }))
  }

  it('reports notices and the stuck-job count when the Grow lane is on', async () => {
    vi.doMock('@/lib/scorecard/confirmed-grow-config', () => ({ isConfirmedGrowDeliveryConfigured: () => true }))
    vi.stubEnv('VERCEL_ENV', 'production')
    const response = await call()
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ ok: true, grow: 'idle', growNotices: { alerts: 1, acks: 1, errors: 0 }, growStuck: 2 })
  })

  it('does not touch the Grow table while the lane is off', async () => {
    vi.doMock('@/lib/scorecard/confirmed-grow-config', () => ({ isConfirmedGrowDeliveryConfigured: () => false }))
    vi.stubEnv('VERCEL_ENV', 'production')
    const response = await call()
    expect(await response.json()).toMatchObject({ ok: true, growNotices: 'disabled', growStuck: null })
    expect(notices).not.toHaveBeenCalled()
    expect(stuck).not.toHaveBeenCalled()
  })

  it('returns 503 when the stuck count cannot be read', async () => {
    vi.doMock('@/lib/scorecard/confirmed-grow-config', () => ({ isConfirmedGrowDeliveryConfigured: () => true }))
    vi.stubEnv('VERCEL_ENV', 'production')
    stuck.mockRejectedValueOnce(new Error('missing table'))
    const response = await call()
    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({ ok: false, growStuck: 'unavailable' })
  })
})
