import { createHash, createHmac } from 'node:crypto'
import { isIP } from 'node:net'

/**
 * The client IP for the per-IP intake cap (docs/email/SES-RULES.md P6, P19),
 * reduced to a keyed hash before it is stored.
 *
 * Trust: only on Vercel (VERCEL=1), where the platform overwrites
 * x-forwarded-for and x-real-ip with the connecting client's address and
 * does not forward external values (vercel.com/docs/headers/request-headers).
 * Anywhere else the headers are client-controlled, so the cap is skipped
 * (null) and the recipient and domain caps still apply.
 *
 * IPv6 addresses are cut to their /64 network, since one client usually
 * holds a whole /64.
 */

function expandIpv6(address: string): string[] | null {
  const [head, tail = ''] = address.toLowerCase().split('%')[0].split('::')
  const parse = (part: string) => (part ? part.split(':') : [])
  let left = parse(head)
  let right = parse(tail)
  // An embedded IPv4 tail (::ffff:1.2.3.4) becomes two hextets.
  const last = (right.length ? right : left).at(-1)
  if (last && last.includes('.')) {
    const octets = last.split('.').map(Number)
    const hextets = [((octets[0] << 8) | octets[1]).toString(16), ((octets[2] << 8) | octets[3]).toString(16)]
    if (right.length) right = [...right.slice(0, -1), ...hextets]
    else left = [...left.slice(0, -1), ...hextets]
  }
  const missing = 8 - left.length - right.length
  if (missing < 0 || (!address.includes('::') && missing !== 0)) return null
  return [...left, ...Array(missing).fill('0'), ...right].map((part) => part.padStart(4, '0'))
}

/** The rate-limit key for an IP: IPv4 as is, IPv6 as its /64 network. null if it is not an IP. */
export function ipRateKey(value: string): string | null {
  const address = value.trim()
  const version = isIP(address)
  if (version === 4) return address
  if (version !== 6) return null
  const hextets = expandIpv6(address)
  if (!hextets) return null
  // An IPv4-mapped address (::ffff:a.b.c.d) is really IPv4.
  if (hextets.slice(0, 5).every((h) => h === '0000') && hextets[5] === 'ffff') {
    const [a, b] = [parseInt(hextets[6], 16), parseInt(hextets[7], 16)]
    return `${a >> 8}.${a & 255}.${b >> 8}.${b & 255}`
  }
  return `${hextets.slice(0, 4).join(':')}::/64`
}

/** The client IP from trusted platform headers only (see above); null when unknown or untrusted. */
export function trustedClientIp(headers: Pick<Headers, 'get'>, env: NodeJS.ProcessEnv = process.env): string | null {
  if (env.VERCEL !== '1') return null
  const candidate = headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0] || ''
  return ipRateKey(candidate)
}

/**
 * A keyed hash of the IP key. With SG_INTAKE_HASH_SECRET (32+ characters)
 * it is an HMAC that cannot be reversed without the secret. Without it, a
 * SHA-256 salted with the UTC day, so hashes do not link across days; an
 * IPv4 hash can still be brute-forced, which is why rows are pruned after
 * two days and the secret is recommended.
 */
export function hashIpKey(key: string, env: NodeJS.ProcessEnv = process.env, now = new Date()): string {
  const secret = env.SG_INTAKE_HASH_SECRET
  if (secret && secret.length >= 32) return createHmac('sha256', secret).update(`sg-intake-ip:v1:${key}`).digest('hex')
  return createHash('sha256').update(`sg-intake-ip:v1:${now.toISOString().slice(0, 10)}:${key}`).digest('hex')
}

export function intakeIpHash(headers: Pick<Headers, 'get'>, env: NodeJS.ProcessEnv = process.env, now = new Date()): string | null {
  const key = trustedClientIp(headers, env)
  return key ? hashIpKey(key, env, now) : null
}
