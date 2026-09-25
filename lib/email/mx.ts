import { Resolver } from 'node:dns/promises'

/**
 * P7: the recipient domain publishes at least one usable MX record. A null
 * MX (RFC 7505) or a missing domain is false; any other DNS failure or a
 * timeout throws, and callers treat that as "unverified", never as accepted.
 * Used by the send guard (lib/email/guard.ts) and at intake (lib/intake).
 */
export async function domainHasMx(domain: string, timeoutMs = 3_000): Promise<boolean> {
  const resolver = new Resolver({ timeout: timeoutMs, tries: 1 })
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const lookup = resolver.resolveMx(domain)
    // The resolver timeout is per server; the race bounds the whole lookup.
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => { resolver.cancel(); reject(Object.assign(new Error('MX lookup timed out'), { code: 'ETIMEOUT' })) }, timeoutMs + 500)
    })
    const records = await Promise.race([lookup, deadline])
    return records.some((record) => record.exchange && record.exchange !== '.')
  } catch (error) {
    const code = (error as { code?: string }).code
    if (code === 'ENODATA' || code === 'ENOTFOUND') return false
    throw error
  } finally {
    if (timer) clearTimeout(timer)
  }
}
