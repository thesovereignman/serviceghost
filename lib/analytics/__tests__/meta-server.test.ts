import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildConfirmedMetaEvent, metaDeliveryEnabled, type MetaRequestContext } from '../meta-server'

const context: MetaRequestContext = {
  consent: true,
  gpc: false,
  host: 'serviceghost.ai',
  userAgent: 'Test Browser',
  fbp: 'fb.1.123.abc',
}
const previous = { ...process.env }

afterEach(() => {
  process.env = { ...previous }
  vi.unstubAllGlobals()
})

describe('confirmed Meta CAPI events', () => {
  it('stays disabled without production, consent, a token and verified configuration', () => {
    process.env.VERCEL_ENV = 'production'
    process.env.SG_META_ENABLED = 'true'
    process.env.SG_META_DATASET_ID = '2243091132619968'
    process.env.SG_META_GRAPH_API_VERSION = 'v26.0'
    process.env.SG_META_CAPI_ACCESS_TOKEN = 'test-token'
    expect(metaDeliveryEnabled(context)).toBe(true)
    expect(metaDeliveryEnabled({ ...context, consent: false })).toBe(false)
    expect(metaDeliveryEnabled({ ...context, gpc: true })).toBe(false)
    expect(metaDeliveryEnabled({ ...context, host: 'preview.vercel.app' })).toBe(false)
    process.env.SG_META_DATASET_ID = '9999999999999999'
    expect(metaDeliveryEnabled(context)).toBe(false)
    process.env.SG_META_DATASET_ID = '2243091132619968'
    delete process.env.SG_META_CAPI_ACCESS_TOKEN
    expect(metaDeliveryEnabled(context)).toBe(false)
    process.env.VERCEL_ENV = 'preview'
    expect(metaDeliveryEnabled(context)).toBe(false)
  })

  it('uses a stable inserted lead ID and hashed email without raw form data', () => {
    const event = buildConfirmedMetaEvent({
      eventName: 'Lead',
      sourceId: '123e4567-e89b-12d3-a456-426614174000',
      email: '  OWNER@EXAMPLE.COM  ',
      occurredAt: new Date('2026-10-25T12:00:00Z'),
      context,
    })
    expect(event.event_id).toBe('sg-lead-123e4567-e89b-12d3-a456-426614174000')
    expect(event.event_source_url).toBe('https://serviceghost.ai/assessment')
    expect(event.user_data.em[0]).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(event)).not.toContain('OWNER@EXAMPLE.COM')
    expect(event).not.toHaveProperty('custom_data.value')
  })
})
