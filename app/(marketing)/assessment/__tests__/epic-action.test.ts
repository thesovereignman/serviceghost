import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  limit: vi.fn(), values: vi.fn(), returning: vi.fn(), set: vi.fn(), updateWhere: vi.fn(),
  after: vi.fn(), consent: vi.fn(), cookies: vi.fn(),
  notify: vi.fn(), confirmation: vi.fn(), optIn: vi.fn(), verify: vi.fn(), ghl: vi.fn(), enqueue: vi.fn(), alert: vi.fn(),
  analytics: vi.fn(), metaContext: vi.fn(), metaSend: vi.fn(),
}))

vi.mock('@/lib/ghl/website-write', async () => {
  const { db } = await import('@/db')
  return { websiteFormWrite: <T,>(save: (writer: typeof db) => Promise<T>) => save(db) }
})
vi.mock('next/server', () => ({ after: mocks.after }))
vi.mock('next/headers', () => ({ cookies: mocks.cookies }))
vi.mock('@/db', () => ({ db: {
  select: () => ({ from: () => ({ where: () => ({ limit: mocks.limit }) }) }),
  insert: () => ({ values: mocks.values }),
  update: () => ({ set: mocks.set }),
} }))
vi.mock('@/lib/leads/notify', () => ({ notifyNewLead: mocks.notify, sendScorecardConfirmation: mocks.confirmation }))
vi.mock('@/lib/email/guard', () => ({ verifiedLeadEmail: (email: string) => mocks.verify(email) }))
vi.mock('@/lib/email/opt-in', () => ({ sendOptInForLead: mocks.optIn }))
vi.mock('@/lib/ghl', () => ({ syncMarketingLeadToGhl: mocks.ghl }))
vi.mock('@/lib/scorecard/autoflow/runner', () => ({ enqueueScorecardAutoflow: mocks.enqueue }))
vi.mock('@/lib/leads/scorecard-form-alert', () => ({ sendScorecardFormAlert: mocks.alert }))
vi.mock('@/lib/analytics/consent-server', () => ({ requestHasOptionalTrackingConsent: mocks.consent }))
vi.mock('@/lib/analytics/meta-server', () => ({ readMetaRequestContext: mocks.metaContext, sendConfirmedMetaEvent: mocks.metaSend }))
vi.mock('@/lib/analytics/posthog-server', () => ({
  captureIdentifiedServerEvent: mocks.analytics,
  parseHiddenField: (value: unknown) => typeof value === 'string' ? value : undefined,
  parseVisitorDistinctId: () => undefined,
  parseVisitorSessionId: () => undefined,
}))

import { submitAssessment } from '../actions'
import { captureClientReferenceIdInBrowser, captureFirstTouchInBrowser, serializeFirstTouch } from '@/lib/analytics/first-touch'

const fixture = {
  id: '00000000-0000-4000-8000-000000000001', createdAt: new Date('2026-11-12T12:00:00Z'),
  name: 'Fixture Owner', email: 'owner@example.com', phone: '+12025550123',
  websiteUrl: 'https://example.com', businessName: 'Fixture Company', businessType: 'Other',
  notes: 'fixture', source: 'assessment', status: 'new',
}

function form(overrides: Record<string, string> = {}) {
  const data = new FormData()
  for (const [key, value] of Object.entries({
    surface: 'epic', website: 'example.com', name: fixture.name, email: fixture.email,
    phone: '2025550123', businessName: fixture.businessName, businessType: 'Other', ...overrides,
  })) data.set(key, value)
  return data
}

async function flushAfter() {
  for (const [callback] of mocks.after.mock.calls) await callback()
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubEnv('VERCEL_ENV', 'production')
  mocks.limit.mockReset().mockResolvedValue([])
  mocks.returning.mockReset().mockResolvedValue([fixture])
  mocks.values.mockReturnValue({ returning: mocks.returning })
  mocks.set.mockReturnValue({ where: mocks.updateWhere })
  mocks.updateWhere.mockReset().mockResolvedValue(undefined)
  mocks.consent.mockResolvedValue(false)
  mocks.cookies.mockResolvedValue({ get: () => undefined })
  mocks.notify.mockResolvedValue(undefined)
  mocks.confirmation.mockResolvedValue(undefined)
  mocks.optIn.mockResolvedValue(undefined)
  mocks.verify.mockImplementation(async (email: string) => ({ ok: true, email: email.trim().toLowerCase() }))
  mocks.ghl.mockResolvedValue({ synced: false, reason: 'fixture' })
  mocks.alert.mockResolvedValue(undefined)
  mocks.analytics.mockResolvedValue(undefined)
  mocks.metaContext.mockResolvedValue(null)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('EPIC through the shared assessment pipeline (all integrations mocked)', () => {
  it('saves a real lead before returning a clean reward path and schedules existing fulfillment', async () => {
    const result = await submitAssessment(null, form({ website: 'https://example.com/services', smsConsent: 'on' }))
    expect(result).toEqual({ status: 'success', bookUrl: '/epic/thanks', leadId: fixture.id })
    expect(mocks.values).toHaveBeenCalledWith(expect.objectContaining({ source: 'assessment', websiteUrl: 'https://example.com' }))
    const notes = mocks.values.mock.calls[0][0].notes
    expect(notes).toContain('SMS consent: not given.')
    expect(notes).toContain('epic_begins_podcast')
    expect(notes).toContain('epic_begins_contra_costa_2026_11_12')
    expect(mocks.notify).not.toHaveBeenCalled()
    expect(mocks.enqueue).toHaveBeenCalledWith(fixture)
    await flushAfter()
    expect(mocks.notify).toHaveBeenCalledWith(fixture)
    expect(mocks.optIn).toHaveBeenCalledOnce()
    expect(mocks.confirmation).not.toHaveBeenCalled()
    expect(mocks.ghl).not.toHaveBeenCalled()
    expect(mocks.alert).toHaveBeenCalledOnce()
    expect(mocks.analytics).not.toHaveBeenCalled()
  })

  it('shows an inline email error and saves nothing when verification fails', async () => {
    mocks.verify.mockResolvedValueOnce({
      ok: false,
      error: 'Check the email and try again.',
      fieldErrors: { email: ['Use a real inbox. Addresses like test@ or noreply@ can\'t receive your scorecard.'] },
    })
    const result = await submitAssessment(null, form({ email: 'test@example.com' }))
    expect(result?.status).toBe('error')
    if (result?.status === 'error') expect(result.fieldErrors?.email?.[0]).toMatch(/test@/)
    expect(mocks.values).not.toHaveBeenCalled()
    expect(mocks.optIn).not.toHaveBeenCalled()
  })

  it.each([
    ['email', 'invalid'], ['website', 'example'], ['website', 'bad..example.com'],
    ['name', ''], ['phone', '123'], ['businessName', ''], ['businessType', 'Unlisted'],
  ])('rejects invalid %s without persistence or side effects', async (field, value) => {
    const result = await submitAssessment(null, form({ [field]: value }))
    expect(result?.status).toBe('error')
    if (result?.status === 'error') expect(result.fieldErrors?.[field]).toBeDefined()
    expect(mocks.values).not.toHaveBeenCalled()
    expect(mocks.after).not.toHaveBeenCalled()
    expect(mocks.enqueue).not.toHaveBeenCalled()
  })

  it('fails clearly on an insert failure and can retry without claiming success', async () => {
    mocks.returning.mockRejectedValueOnce(new Error('simulated unavailable database'))
    expect((await submitAssessment(null, form()))?.status).toBe('error')
    expect(mocks.after).not.toHaveBeenCalled()
    expect(mocks.enqueue).not.toHaveBeenCalled()
    expect((await submitAssessment(null, form()))?.status).toBe('success')
  })

  it('requires an inserted row before it reports success', async () => {
    mocks.returning.mockResolvedValueOnce([])
    expect((await submitAssessment(null, form()))?.status).toBe('error')
    expect(mocks.after).not.toHaveBeenCalled()
  })

  it('uses the existing recent duplicate instead of adding a lead or conversion', async () => {
    mocks.limit.mockResolvedValueOnce([{ id: fixture.id }])
    expect(await submitAssessment(null, form())).toEqual({ status: 'success', bookUrl: '/epic/thanks' })
    expect(mocks.values).not.toHaveBeenCalled()
    expect(mocks.after).not.toHaveBeenCalled()
    expect(mocks.enqueue).not.toHaveBeenCalled()
  })

  it('keeps the honeypot from creating a lead or claiming a saved campaign request', async () => {
    expect((await submitAssessment(null, form({ company_website: 'bot' })))?.status).toBe('error')
    expect(mocks.values).not.toHaveBeenCalled()
    expect(mocks.after).not.toHaveBeenCalled()
  })

  it('does not fake a saved campaign request on preview deployments', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    const result = await submitAssessment(null, form())
    expect(result?.status).toBe('error')
    expect(mocks.values).not.toHaveBeenCalled()
  })

  it('preserves safe explicit UTMs and emits one server campaign conversion only with consent', async () => {
    mocks.consent.mockResolvedValue(true)
    const data = form({
      epic_attribution: JSON.stringify({ utm_source: 'tv', utm_content: 'episode', landing_path: '/wrong' }),
      sg_ft: JSON.stringify({ utm_source: 'old_source', utm_medium: 'referral' }),
    })
    await submitAssessment(null, data)
    const notes = mocks.values.mock.calls[0][0].notes
    expect(notes).toContain('"utm_source":"tv"')
    expect(notes).toContain('"utm_medium":"referral"')
    expect(notes).toContain('"landing_path":"/epic"')
    await flushAfter()
    expect(mocks.set).toHaveBeenCalledWith({ attribution: expect.objectContaining({ utm_source: 'tv', landing_path: '/epic' }) })
    expect(mocks.analytics.mock.calls.filter(([event]) => event.event === 'epic_scorecard_submitted')).toHaveLength(1)
    expect(JSON.stringify(mocks.analytics.mock.calls)).not.toContain(fixture.email)
    expect(JSON.stringify(mocks.analytics.mock.calls)).not.toContain(fixture.name)
    expect(JSON.stringify(mocks.analytics.mock.calls)).not.toContain(fixture.phone)
    expect(JSON.stringify(mocks.analytics.mock.calls)).not.toContain(fixture.websiteUrl)
  })

  it('ignores visitor attribution without consent while retaining static campaign source', async () => {
    await submitAssessment(null, form({ epic_attribution: JSON.stringify({ utm_source: 'explicit' }) }))
    expect(mocks.values.mock.calls[0][0].notes).not.toContain('explicit')
    expect(mocks.values.mock.calls[0][0].notes).toContain('epic_begins_podcast')
  })

  it('keeps evergreen booking, consent and source behavior', async () => {
    const result = await submitAssessment(null, form({ surface: 'assessment', smsConsent: 'on' }))
    expect(result?.status).toBe('success')
    if (result?.status === 'success') expect(result.bookUrl).toMatch(/^\/book\?/)
    const values = mocks.values.mock.calls[0][0]
    expect(values.source).toBe('assessment')
    expect(values.notes).toContain('SMS consent: yes')
    expect(values.notes).not.toContain('EPIC')
  })

  it('saves a two-field page request without forcing a booking or inventing SMS consent', async () => {
    mocks.consent.mockResolvedValue(true)
    const data = new FormData()
    data.set('surface', 'page')
    data.set('website', 'https://example.com/contact')
    data.set('email', fixture.email)

    expect(await submitAssessment(null, data)).toEqual({ status: 'success', bookUrl: '/book', leadId: fixture.id })
    expect(mocks.values).toHaveBeenCalledWith(expect.objectContaining({
      name: 'there',
      email: fixture.email,
      phone: null,
      websiteUrl: 'https://example.com',
      businessName: null,
      businessType: null,
    }))
    expect(mocks.values.mock.calls[0][0].notes).toContain('Contact name and mobile not requested; reply by email.')
    expect(mocks.values.mock.calls[0][0].notes).toContain('SMS consent: not given.')
    await flushAfter()
    expect(mocks.optIn).toHaveBeenCalledOnce()
    expect(mocks.confirmation).not.toHaveBeenCalled()
    expect(mocks.analytics).toHaveBeenCalledWith(expect.objectContaining({
      event: 'assessment_submitted',
      properties: expect.objectContaining({
        surface: 'page',
        assessment_variant: 'goodui_two_field_v1',
      }),
    }))
  })

  it('persists a consented Jason referral ID beside first-touch UTMs', async () => {
    mocks.consent.mockResolvedValue(true)
    const id = '00000000-0000-4000-8000-000000000002'
    await submitAssessment(null, form({
      surface: 'page',
      client_reference_id: id,
      sg_ft: JSON.stringify({ utm_source: 'jasonrashidnia.com', utm_medium: 'referral' }),
    }))
    await flushAfter()
    expect(mocks.set).toHaveBeenCalledWith({ attribution: expect.objectContaining({
      utm_source: 'jasonrashidnia.com',
      client_reference_id: id,
    }) })
    expect(mocks.analytics).toHaveBeenCalledWith(expect.objectContaining({
      properties: expect.objectContaining({ client_reference_id: id }),
    }))
  })

  it('carries a Jason referral through an internal route despite an older first-touch cookie', async () => {
    const id = '00000000-0000-4000-8000-000000000002'
    const prior = { utm_source: 'google', utm_medium: 'cpc' }
    const store = new Map<string, string>()
    const location = {
      pathname: '/assessment',
      search: `?utm_source=jasonrashidnia.com&utm_medium=referral&client_reference_id=${id}`,
      hostname: 'serviceghost.ai',
    }
    vi.stubGlobal('document', {
      cookie: `sg_optional_tracking=granted; sg_ft=${serializeFirstTouch(prior)}`,
      referrer: '',
    })
    vi.stubGlobal('navigator', { globalPrivacyControl: false })
    vi.stubGlobal('window', {
      location,
      sessionStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => { store.set(key, value) },
        removeItem: (key: string) => { store.delete(key) },
      },
    })

    expect(captureFirstTouchInBrowser()).toMatchObject(prior)
    location.pathname = '/assessment/start'
    location.search = ''
    const retainedId = captureClientReferenceIdInBrowser()
    expect(retainedId).toBe(id)

    mocks.consent.mockResolvedValue(true)
    await submitAssessment(null, form({
      surface: 'start',
      sg_ft: serializeFirstTouch(prior),
      client_reference_id: retainedId ?? '',
    }))
    await flushAfter()
    expect(mocks.set).toHaveBeenCalledWith({ attribution: expect.objectContaining({
      utm_source: 'google',
      client_reference_id: id,
    }) })
  })

  it('does not save a referral ID without tracking consent', async () => {
    await submitAssessment(null, form({
      surface: 'page',
      client_reference_id: '00000000-0000-4000-8000-000000000002',
    }))
    await flushAfter()
    expect(mocks.set).not.toHaveBeenCalled()
    expect(mocks.analytics).not.toHaveBeenCalled()
  })

  it('rejects personal data masquerading as a referral ID', async () => {
    mocks.consent.mockResolvedValue(true)
    await submitAssessment(null, form({ surface: 'page', client_reference_id: 'owner@example.com' }))
    await flushAfter()
    expect(mocks.set).not.toHaveBeenCalled()
    expect(JSON.stringify(mocks.analytics.mock.calls)).not.toContain('owner@example.com')
  })
})
