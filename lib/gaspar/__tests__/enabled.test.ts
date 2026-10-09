import { afterEach, describe, expect, it } from 'vitest'
import {
  gasparBotUrl,
  isGasparEnabled,
  isGasparLiveWrites,
} from '../enabled'

const KEYS = [
  'NEXT_PUBLIC_GASPAR_ENABLED',
  'GASPAR_LIVE_WRITES',
  'GASPAR_BOT_URL',
] as const

describe('Gaspar flags', () => {
  const prev: Record<string, string | undefined> = {}

  function snapshot() {
    for (const key of KEYS) prev[key] = process.env[key]
  }

  afterEach(() => {
    for (const key of KEYS) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  })

  it('is off unless NEXT_PUBLIC_GASPAR_ENABLED is the exact string true', () => {
    snapshot()
    delete process.env.NEXT_PUBLIC_GASPAR_ENABLED
    expect(isGasparEnabled()).toBe(false)
    process.env.NEXT_PUBLIC_GASPAR_ENABLED = 'false'
    expect(isGasparEnabled()).toBe(false)
    process.env.NEXT_PUBLIC_GASPAR_ENABLED = 'TRUE'
    expect(isGasparEnabled()).toBe(false)
    process.env.NEXT_PUBLIC_GASPAR_ENABLED = 'true'
    expect(isGasparEnabled()).toBe(true)
  })

  it('keeps live writes off unless GASPAR_LIVE_WRITES is true', () => {
    snapshot()
    delete process.env.GASPAR_LIVE_WRITES
    expect(isGasparLiveWrites()).toBe(false)
    process.env.GASPAR_LIVE_WRITES = 'TRUE'
    expect(isGasparLiveWrites()).toBe(false)
    process.env.GASPAR_LIVE_WRITES = 'true'
    expect(isGasparLiveWrites()).toBe(true)
  })

  it('strips a trailing slash from the bot URL', () => {
    snapshot()
    delete process.env.GASPAR_BOT_URL
    expect(gasparBotUrl()).toBeUndefined()
    process.env.GASPAR_BOT_URL = 'http://127.0.0.1:7860/'
    expect(gasparBotUrl()).toBe('http://127.0.0.1:7860')
  })
})
