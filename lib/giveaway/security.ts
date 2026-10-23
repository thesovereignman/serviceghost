import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export function hash(value: string) { return createHash('sha256').update(value).digest('hex') }
function secret() {
  const value = process.env.GIVEAWAY_TOKEN_SECRET
  if (!value || value.length < 32) throw new Error('Giveaway token secret is not configured')
  return value
}
export function receiptToken(id: string) {
  return `${id}.${createHmac('sha256', secret()).update(`giveaway:receipt:${id}`).digest('base64url')}`
}
export function receiptId(token: string): string | null {
  if (!/^[a-f0-9-]{36}\.[A-Za-z0-9_-]{43}$/.test(token)) return null
  const id = token.split('.')[0]
  const expected = receiptToken(id)
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected)) ? id : null
}
export function rateKey(ip: string) { return createHmac('sha256', secret()).update(`giveaway:rate:${ip}`).digest('hex') }
export function safeSecretEqual(actual: string | null, expected: string | undefined) {
  if (!actual || !expected || expected.length < 16) return false
  const a = Buffer.from(actual), b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}
