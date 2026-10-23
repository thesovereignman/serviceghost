import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  SCORECARD_FORM_ALERT_TIMEOUT_MS,
  SCORECARD_FORM_ALERT_TIME_ZONE,
  buildScorecardFormAlertPayload,
  formatFilledAt,
  sendScorecardFormAlert,
} from '../scorecard-form-alert'

const FILLED = new Date('2026-10-21T10:00:00.000Z')

describe('formatFilledAt', () => {
  it('includes the ISO timestamp and an America/Los_Angeles clock', () => {
    const formatted = formatFilledAt(FILLED)
    expect(formatted.startsWith('2026-10-21T10:00:00.000Z')).toBe(true)
    expect(formatted).toContain(SCORECARD_FORM_ALERT_TIME_ZONE)
    expect(formatted).toContain('3:00:00 AM')
    expect(formatted).toMatch(/PDT|PST|GMT-7|GMT-8/)
  })
})

describe('buildScorecardFormAlertPayload', () => {
  it('maps name, email, company, filledAt, and rowId', () => {
    const payload = buildScorecardFormAlertPayload({
      name: 'Mike Rivera',
      email: 'mike@marinosplumbing.com',
      company: 'Marinos Plumbing',
      filledAt: FILLED,
      rowId: 'lead-row-1',
    })

    expect(payload).toEqual({
      name: 'Mike Rivera',
      email: 'mike@marinosplumbing.com',
      company: 'Marinos Plumbing',
      filledAt: formatFilledAt(FILLED),
      rowId: 'lead-row-1',
    })
  })

  it('uses an empty company and null rowId when those are missing', () => {
    const built = buildScorecardFormAlertPayload(
      { name: 'Pat', email: 'pat@example.com' },
      FILLED
    )
    expect(built.company).toBe('')
    expect(built.rowId).toBeNull()
    expect(built.filledAt).toBe(formatFilledAt(FILLED))
  })
})

describe('sendScorecardFormAlert', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('skips quietly when the webhook URL is unset', async () => {
    const fetchImpl = vi.fn()
    delete process.env.SCORECARD_FORM_ALERT_WEBHOOK_URL
    await expect(
      sendScorecardFormAlert(
        { name: 'Mike', email: 'mike@example.com' },
        { fetchImpl }
      )
    ).resolves.toBe('skipped')
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('POSTs JSON and sends Authorization exactly as stored', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    const status = await sendScorecardFormAlert(
      {
        name: 'Mike Rivera',
        email: 'mike@marinosplumbing.com',
        company: 'Marinos Plumbing',
        filledAt: FILLED,
        rowId: 'lead-row-1',
      },
      {
        webhookUrl: 'https://alerts.example.test/scorecard',
        secret: 'stored-secret-no-prefix',
        fetchImpl,
      }
    )

    expect(status).toBe('sent')
    expect(fetchImpl).toHaveBeenCalledTimes(1)
    const [url, init] = fetchImpl.mock.calls[0]
    expect(url).toBe('https://alerts.example.test/scorecard')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({
      'Content-Type': 'application/json',
      Authorization: 'stored-secret-no-prefix',
    })
    expect(init.headers.Authorization.startsWith('Bearer ')).toBe(false)
    expect(JSON.parse(init.body)).toEqual({
      name: 'Mike Rivera',
      email: 'mike@marinosplumbing.com',
      company: 'Marinos Plumbing',
      filledAt: formatFilledAt(FILLED),
      rowId: 'lead-row-1',
    })
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('omits Authorization when the secret is absent', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, status: 204 })
    await sendScorecardFormAlert(
      { name: 'Mike', email: 'mike@example.com', company: 'Acme' },
      { webhookUrl: 'https://alerts.example.test/scorecard', fetchImpl }
    )
    expect(fetchImpl.mock.calls[0][1].headers).toEqual({
      'Content-Type': 'application/json',
    })
  })

  it('reads URL and secret from env when deps do not override them', async () => {
    vi.stubEnv('SCORECARD_FORM_ALERT_WEBHOOK_URL', 'https://hooks.example.test/form')
    vi.stubEnv('SCORECARD_FORM_ALERT_SECRET', 'env-secret-value')
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    await sendScorecardFormAlert(
      { name: 'Ava', email: 'ava@example.com', company: 'Ava HVAC' },
      { fetchImpl }
    )
    expect(fetchImpl.mock.calls[0][0]).toBe('https://hooks.example.test/form')
    expect(fetchImpl.mock.calls[0][1].headers.Authorization).toBe('env-secret-value')
  })

  it('aborts the request after 3s', async () => {
    vi.useFakeTimers()
    const fetchImpl = vi.fn((_url: string, init: RequestInit) => {
      return new Promise<Pick<Response, 'ok' | 'status'>>((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => {
          reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }))
        })
      })
    })
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const pending = sendScorecardFormAlert(
      { name: 'Mike', email: 'mike@example.com' },
      { webhookUrl: 'https://alerts.example.test/scorecard', fetchImpl }
    )
    await vi.advanceTimersByTimeAsync(SCORECARD_FORM_ALERT_TIMEOUT_MS - 1)
    const signal = fetchImpl.mock.calls[0][1].signal
    expect(signal).toBeInstanceOf(AbortSignal)
    if (!signal) throw new Error('Form alert must provide a cancellation signal')
    expect(signal.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await expect(pending).resolves.toBe('failed')
    expect(signal.aborted).toBe(true)
    error.mockRestore()
    vi.useRealTimers()
  })

  it('swallows sender errors so the form never sees them', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error('network down'))
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(
      sendScorecardFormAlert(
        { name: 'Mike', email: 'mike@example.com' },
        { webhookUrl: 'https://alerts.example.test/scorecard', fetchImpl }
      )
    ).resolves.toBe('failed')
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })

  it('treats a non-OK webhook response as a logged failure, not a throw', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 503 })
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(
      sendScorecardFormAlert(
        { name: 'Mike', email: 'mike@example.com' },
        { webhookUrl: 'https://alerts.example.test/scorecard', fetchImpl }
      )
    ).resolves.toBe('failed')
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})
