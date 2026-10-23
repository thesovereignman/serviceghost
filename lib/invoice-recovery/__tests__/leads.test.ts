import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getLeadDatabase: vi.fn(),
  addDoc: vi.fn(),
  collection: vi.fn(),
  serverTimestamp: vi.fn(),
}))

vi.mock('../firebase', () => ({ getLeadDatabase: mocks.getLeadDatabase }))
vi.mock('firebase/firestore/lite', () => ({
  addDoc: mocks.addDoc,
  collection: mocks.collection,
  serverTimestamp: mocks.serverTimestamp,
}))

import {
  INVALID_EMAIL,
  PRICING_TIERS,
  SIGNUP_FAILED,
  SIGNUP_UNAVAILABLE,
  submitLead,
  type LeadSource,
  type LeadSubmission,
  type PricingTier,
} from '../leads'

describe('invoice recovery lead persistence boundary', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.getLeadDatabase.mockReturnValue({ name: 'configured-firestore' })
    mocks.collection.mockReturnValue({ path: 'leads' })
    mocks.serverTimestamp.mockReturnValue({ marker: 'server-timestamp' })
    mocks.addDoc.mockResolvedValue({ id: 'saved-lead' })
  })

  it('reports the closed state without storage when Firebase is unconfigured', async () => {
    mocks.getLeadDatabase.mockReturnValue(null)
    await expect(submitLead({ email: 'qa@example.test', source: 'hero' })).rejects.toThrow(SIGNUP_UNAVAILABLE)
    expect(mocks.collection).not.toHaveBeenCalled()
    expect(mocks.addDoc).not.toHaveBeenCalled()
  })

  it.each(['bot.example', ' '])('drops honeypot submissions before configuration or storage: %j', async (honeypot) => {
    await expect(submitLead({ email: 'not-even-valid', source: 'hero', honeypot }))
      .resolves.toEqual({ status: 'discarded' })
    expect(mocks.getLeadDatabase).not.toHaveBeenCalled()
    expect(mocks.addDoc).not.toHaveBeenCalled()
  })

  it('creates only allowed fields, trims email, and uses a server timestamp', async () => {
    const input = {
      email: '  qa+lookback@example.test  ',
      source: 'demo',
      honeypot: '',
      timestamp: 'forged-client-timestamp',
      admin: true,
    } as LeadSubmission
    const result = await submitLead(input)
    expect(mocks.collection).toHaveBeenCalledExactlyOnceWith({ name: 'configured-firestore' }, 'leads')
    expect(mocks.serverTimestamp).toHaveBeenCalledTimes(1)
    expect(mocks.addDoc).toHaveBeenCalledExactlyOnceWith({ path: 'leads' }, {
      email: 'qa+lookback@example.test',
      timestamp: { marker: 'server-timestamp' },
      source: 'demo',
    })
    expect(result).toEqual({ status: 'saved', id: 'saved-lead' })
  })

  it.each(PRICING_TIERS)('creates the exact pricing payload for %s', async (tier) => {
    await submitLead({ email: 'qa@example.test', source: 'pricing', tier })
    expect(mocks.addDoc).toHaveBeenCalledExactlyOnceWith({ path: 'leads' }, {
      email: 'qa@example.test',
      timestamp: { marker: 'server-timestamp' },
      source: 'pricing',
      tier,
    })
  })

  it.each(['', 'missing-at.example.test', 'two@@example.test', 'qa@localhost', 'space here@example.test', `${'x'.repeat(242)}@example.test`])(
    'rejects invalid email before configuration or persistence: %s', async (email) => {
      await expect(submitLead({ email, source: 'hero' })).rejects.toThrow(INVALID_EMAIL)
      expect(mocks.getLeadDatabase).not.toHaveBeenCalled()
      expect(mocks.addDoc).not.toHaveBeenCalled()
    },
  )

  it('rejects missing pricing selection and stale pricing on a generic CTA', async () => {
    await expect(submitLead({ email: 'qa@example.test', source: 'pricing' })).rejects.toThrow(SIGNUP_FAILED)
    await expect(submitLead({ email: 'qa@example.test', source: 'hero', tier: 'Full Recovery' })).rejects.toThrow(SIGNUP_FAILED)
    expect(mocks.getLeadDatabase).not.toHaveBeenCalled()
    expect(mocks.addDoc).not.toHaveBeenCalled()
  })

  it('rejects forged source and tier values before storage', async () => {
    await expect(submitLead({ email: 'qa@example.test', source: 'admin' as LeadSource })).rejects.toThrow(SIGNUP_FAILED)
    await expect(submitLead({ email: 'qa@example.test', source: 'pricing', tier: 'Admin' as PricingTier })).rejects.toThrow(SIGNUP_FAILED)
    expect(mocks.getLeadDatabase).not.toHaveBeenCalled()
    expect(mocks.addDoc).not.toHaveBeenCalled()
  })

  it('does not report success before Firestore acknowledges the create', async () => {
    let acknowledge!: (value: { id: string }) => void
    mocks.addDoc.mockReturnValue(new Promise((resolve) => { acknowledge = resolve }))
    let completed = false
    const pending = submitLead({ email: 'qa@example.test', source: 'final' }).then((result) => {
      completed = true
      return result
    })
    await vi.waitFor(() => expect(mocks.addDoc).toHaveBeenCalledTimes(1))
    expect(completed).toBe(false)
    acknowledge({ id: 'confirmed' })
    await expect(pending).resolves.toEqual({ status: 'saved', id: 'confirmed' })
  })

  it('reports a safe failure when storage rejects a write', async () => {
    mocks.addDoc.mockRejectedValue(new Error('permission-denied: internal configuration detail'))
    await expect(submitLead({ email: 'qa@example.test', source: 'nav' })).rejects.toThrow(SIGNUP_FAILED)
  })
})
