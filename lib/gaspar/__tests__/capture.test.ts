import { afterEach, describe, expect, it } from 'vitest'
import { captureGasparLead, gasparLeadSchema } from '../capture'

describe('captureGasparLead', () => {
  afterEach(() => {
    delete process.env.GASPAR_LIVE_WRITES
  })

  const valid = {
    name: 'Pat Roof',
    phone: '555-123-4567',
    email: 'pat@example.com',
    trade: 'roofing',
    monthlyCalls: '80, about 20 missed',
    leadSpend: '4k',
    summary: 'Wants Ghost System next month',
    sourcePage: 'https://serviceghost.ai/pricing',
    consent: true,
  }

  it('rejects missing consent without touching live writes', async () => {
    process.env.GASPAR_LIVE_WRITES = 'true'
    const result = await captureGasparLead({ ...valid, consent: false })
    expect(result).toEqual({ ok: false, error: 'consent_required' })
  })

  it('dry-runs when GASPAR_LIVE_WRITES is unset', async () => {
    delete process.env.GASPAR_LIVE_WRITES
    const result = await captureGasparLead(valid)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.dryRun).toBe(true)
      expect(result.liveWrites).toBe(false)
    }
  })

  it('requires name, phone, and email', () => {
    const parsed = gasparLeadSchema.safeParse({
      name: '',
      phone: '1',
      email: 'nope',
      consent: true,
    })
    expect(parsed.success).toBe(false)
  })
})
