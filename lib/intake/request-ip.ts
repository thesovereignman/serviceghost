import 'server-only'
import { headers } from 'next/headers'
import { intakeIpHash } from './client-ip'

/** The keyed client-IP hash of the current request for the per-IP intake cap; null outside a request or off Vercel. */
export async function requestIpHash(): Promise<string | null> {
  try {
    return intakeIpHash(await headers())
  } catch {
    return null
  }
}
