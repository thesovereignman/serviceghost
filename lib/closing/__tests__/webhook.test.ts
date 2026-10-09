import { afterEach, describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/closing/ghl-webhook/route'
import { secretsMatch } from '../auth'
import {
  classifyClosingWebhookEvent,
  dryRunLog,
  extractWebhookContact,
  runFollowup,
} from '../webhook'

vi.mock('@/lib/analytics/posthog-server', () => ({
  trackServer: vi.fn(async () => undefined),
}))

vi.mock('@/lib/leads/notify', () => ({
  sendScorecardReadyEmail: vi.fn(async () => ({ success: true })),
}))

vi.mock('@/lib/ghl/client', () => ({
  createTask: vi.fn(async () => ({ id: 'task_1' })),
}))

describe('webhook auth and classify', () => {
  it('compares secrets in constant time', () => {
    expect(secretsMatch('abc', 'abc')).toBe(true)
    expect(secretsMatch('abc', 'abd')).toBe(false)
    expect(secretsMatch('abc', 'ab')).toBe(false)
    expect(secretsMatch(null, 'abc')).toBe(false)
  })

  it('classifies HighLevel appointment and opportunity events', () => {
    expect(classifyClosingWebhookEvent({ type: 'AppointmentCreate' })).toBe('booked')
    expect(classifyClosingWebhookEvent({ event: 'Appointment' , appointment: { status: 'showed' } })).toBe(
      'showed'
    )
    expect(classifyClosingWebhookEvent({ event: 'no_show' })).toBe('no_show')
    expect(classifyClosingWebhookEvent({ opportunity: { status: 'won' } })).toBe('won')
    expect(classifyClosingWebhookEvent({ opportunity: { status: 'lost' } })).toBe('lost')
    expect(classifyClosingWebhookEvent({ type: 'note.created' })).toBeNull()
  })

  it('extracts contact fields without inventing them', () => {
    const c = extractWebhookContact({
      contact: { id: 'c1', email: 'a@b.test', name: 'Pat' },
      lead_id: 'lead-1',
      variant: 'paid_197',
    })
    expect(c).toMatchObject({
      contactId: 'c1',
      email: 'a@b.test',
      name: 'Pat',
      leadId: 'lead-1',
      variant: 'paid_197',
    })
  })
})

describe('follow-up gates', () => {
  const keys = ['CLOSING_FLOW_ENABLED', 'CLOSING_FOLLOWUP_ENABLED', 'VERCEL_ENV', 'GHL_SETTER_USER_ID'] as const
  const prev: Record<string, string | undefined> = {}

  afterEach(() => {
    for (const key of keys) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  })

  function snap() {
    for (const key of keys) prev[key] = process.env[key]
  }

  it('dry-runs when the closing switch is off', async () => {
    snap()
    delete process.env.CLOSING_FLOW_ENABLED
    const spy = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const createTask = vi.fn()
    const result = await runFollowup({
      event: 'no_show',
      name: 'Pat',
      email: 'a@b.test',
      leadId: 'lead-1',
      contactId: 'c1',
      createTask,
    })
    expect(result.executed).toBe(false)
    expect(result.reason).toBe('closing_flow_off')
    expect(createTask).not.toHaveBeenCalled()
    expect(spy).toHaveBeenCalledWith('[closing-webhook] dry-run', {
      action: 'full_report_email',
      reason: 'closing_flow_off',
    })
    spy.mockRestore()
  })

  it('dry-runs when follow-up is off', async () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    delete process.env.CLOSING_FOLLOWUP_ENABLED
    const result = await runFollowup({
      event: 'lost',
      name: 'Pat',
      email: 'a@b.test',
      leadId: 'lead-1',
      contactId: 'c1',
      createTask: vi.fn(),
    })
    expect(result.executed).toBe(false)
    expect(result.reason).toBe('followup_off')
  })

  it('dry-runs outside production', async () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    process.env.CLOSING_FOLLOWUP_ENABLED = 'true'
    process.env.VERCEL_ENV = 'preview'
    const result = await runFollowup({
      event: 'no_show',
      name: 'Pat',
      email: 'a@b.test',
      leadId: 'lead-1',
      contactId: 'c1',
      createTask: vi.fn(),
    })
    expect(result.executed).toBe(false)
    expect(result.reason).toBe('not_production')
  })

  it('executes email and setter task only when every gate is open', async () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    process.env.CLOSING_FOLLOWUP_ENABLED = 'true'
    process.env.VERCEL_ENV = 'production'
    process.env.GHL_SETTER_USER_ID = 'setter_1'
    const createTask = vi.fn(async () => ({ id: 't1' }))
    const { sendScorecardReadyEmail } = await import('@/lib/leads/notify')
    const result = await runFollowup({
      event: 'lost',
      name: 'Pat',
      email: 'a@b.test',
      leadId: 'lead-1',
      prospectId: 'lead-1',
      contactId: 'c1',
      createTask,
    })
    expect(result.executed).toBe(true)
    expect(result.actions).toEqual(['full_report_email', 'setter_task'])
    expect(sendScorecardReadyEmail).toHaveBeenCalled()
    expect(createTask).toHaveBeenCalledWith({
      contactId: 'c1',
      title: 'Setter call: Pat',
      assignedTo: 'setter_1',
    })
  })
})

describe('POST /api/closing/ghl-webhook', () => {
  const keys = ['CLOSING_FLOW_ENABLED', 'CLOSING_WEBHOOK_SECRET', 'CLOSING_FOLLOWUP_ENABLED', 'VERCEL_ENV'] as const
  const prev: Record<string, string | undefined> = {}

  afterEach(() => {
    for (const key of keys) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  })

  function snap() {
    for (const key of keys) prev[key] = process.env[key]
  }

  it('returns 404 when the switch is off', async () => {
    snap()
    delete process.env.CLOSING_FLOW_ENABLED
    const res = await POST(new Request('http://localhost/api/closing/ghl-webhook', { method: 'POST', body: '{}' }))
    expect(res.status).toBe(404)
  })

  it('returns 503 when the secret is missing', async () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    delete process.env.CLOSING_WEBHOOK_SECRET
    const res = await POST(new Request('http://localhost/api/closing/ghl-webhook', { method: 'POST', body: '{}' }))
    expect(res.status).toBe(503)
  })

  it('returns 401 on a bad secret', async () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    process.env.CLOSING_WEBHOOK_SECRET = 'sixteen-chars-ok'
    const res = await POST(
      new Request('http://localhost/api/closing/ghl-webhook', {
        method: 'POST',
        headers: { 'x-closing-webhook-secret': 'nope-nope-nope-no' },
        body: JSON.stringify({ type: 'AppointmentCreate' }),
      })
    )
    expect(res.status).toBe(401)
  })

  it('fires call_booked and dry-runs follow-up outside production', async () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    process.env.CLOSING_WEBHOOK_SECRET = 'sixteen-chars-ok'
    process.env.VERCEL_ENV = 'preview'
    const { trackServer } = await import('@/lib/analytics/posthog-server')
    const res = await POST(
      new Request('http://localhost/api/closing/ghl-webhook', {
        method: 'POST',
        headers: { 'x-closing-webhook-secret': 'sixteen-chars-ok' },
        body: JSON.stringify({
          type: 'AppointmentCreate',
          lead_id: 'lead-1',
          contact: { email: 'a@b.test', name: 'Pat' },
        }),
      })
    )
    expect(res.status).toBe(200)
    expect(trackServer).toHaveBeenCalledWith(
      'lead_lead-1',
      'call_booked',
      expect.objectContaining({ lead_id: 'lead-1', placement: 'ghl_webhook' })
    )
  })
})

describe('dry-run logger', () => {
  it('never logs PII or secrets', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    dryRunLog('setter_task', 'followup_off')
    expect(spy).toHaveBeenCalledWith('[closing-webhook] dry-run', {
      action: 'setter_task',
      reason: 'followup_off',
    })
    const dumped = JSON.stringify(spy.mock.calls)
    expect(dumped).not.toMatch(/@/)
    expect(dumped).not.toMatch(/secret/i)
    spy.mockRestore()
  })
})
