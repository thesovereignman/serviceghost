import { timingSafeEqual } from 'node:crypto'

/** Constant-time compare. Length mismatch is not equal. */
export function secretsMatch(provided: string | null | undefined, expected: string | null | undefined): boolean {
  if (!provided || !expected) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export function webhookSecretFromHeaders(headers: Headers): string | null {
  const named = headers.get('x-closing-webhook-secret')
  if (named) return named
  const auth = headers.get('authorization')
  if (auth?.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim()
  return headers.get('closing-webhook-secret')
}
