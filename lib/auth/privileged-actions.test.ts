import { createHmac } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const limit = vi.fn()
  const returning = vi.fn()
  const writeWhere = vi.fn(() => ({ returning }))
  const set = vi.fn(() => ({ where: writeWhere }))
  const values = vi.fn(() => ({ returning }))
  return {
    cookie: undefined as string | undefined,
    cookies: vi.fn(),
    limit,
    returning,
    set,
    values,
    db: {
      select: vi.fn(() => ({ from: vi.fn(() => ({ where: vi.fn(() => ({ limit })) })) })),
      insert: vi.fn(() => ({ values })),
      update: vi.fn(() => ({ set })),
    },
    scrape: vi.fn(),
    email: vi.fn(),
    revalidate: vi.fn(),
  }
})

vi.mock('next/headers', () => ({
  cookies: mocks.cookies,
}))
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidate }))
vi.mock('@/db', () => ({ db: mocks.db }))
vi.mock('@/lib/apify', () => ({ startGoogleMapsScrape: mocks.scrape }))
vi.mock('@/lib/leads/notify', () => ({ sendScorecardReadyEmail: mocks.email }))

import { createSession, verifySession } from './password'
import { startSourcingAction } from '@/app/(dashboard)/dashboard/sourcing/actions'
import { updateLeadStatus } from '@/app/(dashboard)/dashboard/leads/actions'
import {
  emailScorecardLink,
  updateScorecardStatus,
  upsertScorecard,
} from '@/app/(dashboard)/dashboard/prospects/[id]/scorecard-actions'

const ID = 'd2719cba-bf0a-4a21-9fbe-c0ad7fedbe27'
const SECRET = 'test-only-session-secret-not-a-production-credential'
const validSourcing = { niche: 'plumber', city: 'Denver', maxResults: 5 }

function signedCookie(ageDays: number) {
  const issued = Math.floor(Date.now() / 1000) - ageDays * 86400
  return `${issued}.${createHmac('sha256', SECRET).update(String(issued)).digest('hex')}`
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubEnv('SESSION_SECRET', SECRET)
  vi.stubEnv('APIFY_WEBHOOK_SECRET', 'test-only-webhook-secret')
  vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://offline.invalid')
  mocks.cookie = undefined
  mocks.cookies.mockResolvedValue({ get: () => mocks.cookie ? { value: mocks.cookie } : undefined })
  mocks.limit.mockReset()
  mocks.returning.mockResolvedValue([{ id: ID }])
  mocks.scrape.mockResolvedValue({ runId: 'test-run', datasetId: 'test-dataset' })
  mocks.email.mockResolvedValue({ success: true })
})

afterEach(() => {
  vi.unstubAllEnvs()
})

const actions = [
  { name: 'paid sourcing', invoke: () => startSourcingAction(validSourcing), failure: { success: false, error: 'Unauthorized' } },
  { name: 'lead status', invoke: () => updateLeadStatus({ id: ID, status: 'contacted' }), failure: { success: false, error: 'Unauthorized' } },
  { name: 'scorecard edit', invoke: () => upsertScorecard({ prospectId: ID, overallScore: 42 }), failure: { ok: false, error: 'Unauthorized' } },
  { name: 'scorecard status', invoke: () => updateScorecardStatus(ID, 'completed'), failure: { ok: false, error: 'Unauthorized' } },
  { name: 'scorecard email', invoke: () => emailScorecardLink(ID), failure: { ok: false, error: 'Unauthorized' } },
]

const invalidSessions = [
  { name: 'missing', value: () => undefined },
  { name: 'expired', value: () => signedCookie(31) },
  { name: 'forged', value: () => `${Math.floor(Date.now() / 1000)}.${'0'.repeat(64)}` },
  { name: 'malformed hex', value: () => `${Math.floor(Date.now() / 1000)}.${'z'.repeat(64)}` },
]

describe.each(invalidSessions)('$name session', ({ value }) => {
  it.each(actions)('rejects $name before any side effect', async ({ invoke, failure }) => {
    mocks.cookie = value()
    await expect(invoke()).resolves.toEqual(failure)
    expect(mocks.cookies).toHaveBeenCalledOnce()
    expect(mocks.db.select).not.toHaveBeenCalled()
    expect(mocks.db.insert).not.toHaveBeenCalled()
    expect(mocks.db.update).not.toHaveBeenCalled()
    expect(mocks.scrape).not.toHaveBeenCalled()
    expect(mocks.email).not.toHaveBeenCalled()
    expect(mocks.revalidate).not.toHaveBeenCalled()
  })
})

describe('valid operator session', () => {
  beforeEach(() => { mocks.cookie = createSession() })

  it('starts a paid search with the original arguments and result', async () => {
    await expect(startSourcingAction(validSourcing)).resolves.toEqual({ success: true, jobId: ID, apifyRunId: 'test-run' })
    expect(mocks.scrape).toHaveBeenCalledWith({
      ...validSourcing,
      webhookUrl: 'https://offline.invalid/api/apify-webhook',
      webhookSecret: 'test-only-webhook-secret',
    })
    expect(mocks.db.insert).toHaveBeenCalledOnce()
    expect(mocks.set).toHaveBeenCalledWith({ apifyRunId: 'test-run', status: 'running' })
  })

  it('updates a lead and refreshes the existing page', async () => {
    await expect(updateLeadStatus({ id: ID, status: 'contacted' })).resolves.toEqual({ success: true })
    expect(mocks.set).toHaveBeenCalledWith({ status: 'contacted' })
    expect(mocks.revalidate).toHaveBeenCalledWith('/dashboard/leads')
  })

  it('creates a scorecard for an eligible prospect', async () => {
    mocks.limit.mockResolvedValueOnce([{ id: ID, qualificationTier: 'gold' }]).mockResolvedValueOnce([])
    await expect(upsertScorecard({ prospectId: ID, overallScore: 42 })).resolves.toEqual({ ok: true })
    expect(mocks.values).toHaveBeenCalledWith(expect.objectContaining({ prospectId: ID, overallScore: 42 }))
    expect(mocks.revalidate).toHaveBeenCalledWith(`/dashboard/prospects/${ID}`)
  })

  it('updates an existing scorecard', async () => {
    mocks.limit.mockResolvedValueOnce([{ id: ID, qualificationTier: 'silver' }]).mockResolvedValueOnce([{ id: ID }])
    await expect(upsertScorecard({ prospectId: ID, overallScore: 51 })).resolves.toEqual({ ok: true })
    expect(mocks.set).toHaveBeenCalledWith(expect.objectContaining({ overallScore: 51 }))
    expect(mocks.db.insert).not.toHaveBeenCalled()
  })

  it('updates scorecard status', async () => {
    mocks.limit.mockResolvedValueOnce([{ id: ID }])
    await expect(updateScorecardStatus(ID, 'completed')).resolves.toEqual({ ok: true })
    expect(mocks.set).toHaveBeenCalledWith(expect.objectContaining({ status: 'completed' }))
  })

  it('sends to the stored prospect email and records delivery', async () => {
    mocks.limit.mockResolvedValueOnce([{ id: ID, email: 'recipient@offline.invalid', name: 'Test Recipient' }])
      .mockResolvedValueOnce([{ id: ID, status: 'completed' }])
    await expect(emailScorecardLink(ID)).resolves.toEqual({ ok: true })
    expect(mocks.email).toHaveBeenCalledWith({ email: 'recipient@offline.invalid', name: 'Test Recipient', prospectId: ID })
    expect(mocks.set).toHaveBeenCalledWith(expect.objectContaining({ status: 'delivered' }))
  })

  it('rejects invalid record identifiers and status values before queries', async () => {
    await expect(updateScorecardStatus('not-a-uuid', 'completed')).resolves.toMatchObject({ ok: false, error: 'Invalid input' })
    await expect(updateScorecardStatus(ID, 'admin' as 'completed')).resolves.toMatchObject({ ok: false, error: 'Invalid input' })
    await expect(emailScorecardLink('not-a-uuid')).resolves.toMatchObject({ ok: false, error: 'Invalid input' })
    await expect(upsertScorecard({ prospectId: 'not-a-uuid' })).resolves.toMatchObject({ ok: false, error: 'Invalid input' })
    expect(mocks.db.select).not.toHaveBeenCalled()
    expect(mocks.db.update).not.toHaveBeenCalled()
    expect(mocks.db.insert).not.toHaveBeenCalled()
    expect(mocks.email).not.toHaveBeenCalled()
  })

  it('keeps the existing sourcing validation and lead-not-found behavior', async () => {
    await expect(startSourcingAction({ ...validSourcing, maxResults: 1000 })).resolves.toMatchObject({ success: false, error: 'Invalid input' })
    expect(mocks.scrape).not.toHaveBeenCalled()
    mocks.returning.mockResolvedValueOnce([])
    await expect(updateLeadStatus({ id: ID, status: 'lost' })).resolves.toEqual({ success: false, error: 'Lead not found' })
  })
})

it('treats malformed signatures as invalid without throwing', () => {
  expect(() => verifySession(`${Math.floor(Date.now() / 1000)}.${'a'.repeat(63)}z`)).not.toThrow()
  expect(verifySession(`${Math.floor(Date.now() / 1000)}.${'a'.repeat(63)}z`)).toBe(false)
  expect(verifySession(signedCookie(0))).toBe(true)
})

