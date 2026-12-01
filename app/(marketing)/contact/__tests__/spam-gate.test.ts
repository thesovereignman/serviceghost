import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  after: vi.fn(),
  returning: vi.fn(),
  values: vi.fn(),
  notify: vi.fn(),
  ghl: vi.fn(),
  execute: vi.fn(),
}))

vi.mock('next/server', () => ({ after: mocks.after }))
vi.mock('next/headers', () => ({ headers: () => new Headers({ 'x-forwarded-for': '203.0.113.10' }) }))
vi.mock('@/lib/ghl/website-write', async () => {
  const { db } = await import('@/db')
  return { websiteFormWrite: <T,>(save: (writer: typeof db) => Promise<T>) => save(db) }
})
vi.mock('@/db', () => ({
  db: {
    insert: () => ({ values: mocks.values }),
    execute: mocks.execute,
  },
}))
vi.mock('@/lib/email/guard', () => ({
  verifiedLeadEmail: vi.fn(async (email: string) => {
    if (email.includes('mailinator.com')) {
      return { ok: false, error: 'Check the email and try again.', fieldErrors: { email: ['temporary inboxes'] } }
    }
    return { ok: true, email }
  }),
}))
vi.mock('@/lib/leads/notify', () => ({ notifyNewLead: mocks.notify }))
vi.mock('@/lib/ghl', () => ({ syncMarketingLeadToGhl: mocks.ghl }))
vi.mock('@/lib/analytics/consent-server', () => ({ requestHasOptionalTrackingConsent: async () => false }))
vi.mock('@/lib/analytics/meta-server', () => ({
  readMetaRequestContext: async () => null,
  sendConfirmedMetaEvent: async () => undefined,
}))

import { submitContactLead } from '../actions'

function form(overrides: Record<string, string> = {}) {
  const data = new FormData()
  for (const [key, value] of Object.entries({
    firstName: 'Jamie',
    lastName: 'Rivera',
    email: 'jamie@harborhvac.com',
    company: 'Harbor HVAC',
    message: 'We are missing after-hours calls and want a scorecard.',
    sg_form_started: String(Date.now() - 5_000),
    ...overrides,
  })) data.set(key, value)
  return data
}

describe('contact spam gate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('VERCEL_ENV', 'production')
    mocks.returning.mockResolvedValue([{ id: 'lead-1', email: 'jamie@harborhvac.com' }])
    mocks.values.mockReturnValue({ returning: mocks.returning })
    mocks.execute.mockRejectedValue(new Error('no rate limit table in unit test'))
    mocks.notify.mockResolvedValue(undefined)
    mocks.ghl.mockResolvedValue({ synced: false })
  })

  it('stores a real contractor message as new and notifies', async () => {
    const result = await submitContactLead(null, form())
    expect(result).toMatchObject({ status: 'success', leadId: 'lead-1' })
    expect(mocks.values).toHaveBeenCalledWith(expect.objectContaining({ status: 'new', source: 'contact' }))
    expect(mocks.notify).toHaveBeenCalledOnce()
    for (const [callback] of mocks.after.mock.calls) await callback()
    expect(mocks.ghl).toHaveBeenCalledOnce()
  })

  it('returns the normal success message for a honeypot or too-fast fill and stores nothing', async () => {
    expect(await submitContactLead(null, form({ company_website: 'https://bot.test' }))).toEqual({ status: 'success' })
    expect(await submitContactLead(null, form({ sg_form_started: String(Date.now()) }))).toEqual({ status: 'success' })
    expect(mocks.values).not.toHaveBeenCalled()
    expect(mocks.notify).not.toHaveBeenCalled()
    expect(mocks.ghl).not.toHaveBeenCalled()
  })

  it('rejects a disposable address before insert', async () => {
    const result = await submitContactLead(null, form({ email: 'person@mailinator.com' }))
    expect(result?.status).toBe('error')
    expect(mocks.values).not.toHaveBeenCalled()
    expect(mocks.notify).not.toHaveBeenCalled()
  })

  it('stores a vendor pitch as spam with no SES or GHL side effects', async () => {
    const result = await submitContactLead(
      null,
      form({
        firstName: 'Luca',
        lastName: 'Moretti',
        company: 'GrowGanic',
        message: 'Who looks after the blog? We can do a guest post and an interview page.',
      }),
    )
    expect(result).toEqual({ status: 'success' })
    expect(mocks.values).toHaveBeenCalledWith(expect.objectContaining({ status: 'spam' }))
    expect(mocks.notify).not.toHaveBeenCalled()
    expect(mocks.after).not.toHaveBeenCalled()
    expect(mocks.ghl).not.toHaveBeenCalled()
  })
})
