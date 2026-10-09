import { afterEach, describe, expect, it } from 'vitest'
import { mintGasparSession, readGasparSession } from '../session'

describe('Gaspar session cookie', () => {
  afterEach(() => {
    delete process.env.GASPAR_INTERNAL_SECRET
  })

  it('round-trips a signed payload', () => {
    process.env.GASPAR_INTERNAL_SECRET = 'a'.repeat(32)
    const token = mintGasparSession('https://serviceghost.ai/pricing')
    const payload = readGasparSession(token)
    expect(payload?.sourcePage).toBe('https://serviceghost.ai/pricing')
    expect(readGasparSession('nope')).toBeNull()
    expect(readGasparSession(token.slice(0, -2) + 'zz')).toBeNull()
  })
})
