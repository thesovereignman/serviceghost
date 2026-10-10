import { describe, expect, it } from 'vitest'
import {
  ATTEMPT_CAP_ERROR,
  MAX_AUTOMATIC_ATTEMPTS,
  STALE_RUNNING_MS,
  shouldAutoRetry,
  shouldMarkFailedAtCap,
  isStaleRunning,
} from '../jobs'

const now = Date.parse('2026-10-08T17:00:00.000Z')

describe('automatic attempt cap', () => {
  it('caps automatic attempts at 2', () => {
    expect(MAX_AUTOMATIC_ATTEMPTS).toBe(2)
    expect(ATTEMPT_CAP_ERROR).toMatch(/2 automatic attempts/)
  })

  it('retries queued jobs under the cap', () => {
    expect(shouldAutoRetry({ status: 'queued', startedAt: null, attempts: 0 }, now)).toBe(true)
    expect(shouldAutoRetry({ status: 'queued', startedAt: null, attempts: 1 }, now)).toBe(true)
    expect(shouldAutoRetry({ status: 'queued', startedAt: null, attempts: 2 }, now)).toBe(false)
  })

  it('does not re-run a fresh running job', () => {
    expect(
      shouldAutoRetry({ status: 'running', startedAt: new Date(now - 60_000), attempts: 1 }, now)
    ).toBe(false)
    expect(isStaleRunning({ status: 'running', startedAt: new Date(now - 60_000), attempts: 1 }, now)).toBe(
      false
    )
  })

  it('counts a stale running job as an attempt and retries only under the cap', () => {
    const staleAt = new Date(now - STALE_RUNNING_MS - 1)
    expect(isStaleRunning({ status: 'running', startedAt: staleAt, attempts: 1 }, now)).toBe(true)
    expect(shouldAutoRetry({ status: 'running', startedAt: staleAt, attempts: 1 }, now)).toBe(true)
    expect(shouldAutoRetry({ status: 'running', startedAt: staleAt, attempts: 2 }, now)).toBe(false)
    expect(shouldMarkFailedAtCap({ status: 'running', startedAt: staleAt, attempts: 2 }, now)).toBe(true)
    expect(shouldMarkFailedAtCap({ status: 'running', startedAt: staleAt, attempts: 1 }, now)).toBe(false)
  })

  it('treats missing startedAt on running as stale', () => {
    expect(isStaleRunning({ status: 'running', startedAt: null, attempts: 1 }, now)).toBe(true)
    expect(shouldMarkFailedAtCap({ status: 'running', startedAt: null, attempts: 2 }, now)).toBe(true)
  })
})
