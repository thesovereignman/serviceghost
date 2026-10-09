import { timingSafeEqual } from 'node:crypto'
import { gasparInternalSecret } from '@/lib/gaspar/enabled'

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a)
  const bBuf = Buffer.from(b)
  if (aBuf.length !== bBuf.length) return false
  return timingSafeEqual(aBuf, bBuf)
}

/** Bearer token from the Pipecat bot → Next.js (capture_lead, etc.). */
export function hasGasparInternalAuth(request: Request): boolean {
  const secret = gasparInternalSecret()
  if (!secret) return false
  const header = request.headers.get('authorization')
  if (!header) return false
  return safeEqual(header, `Bearer ${secret}`)
}

export function bearerForBot(): string | undefined {
  const secret = gasparInternalSecret()
  return secret ? `Bearer ${secret}` : undefined
}
