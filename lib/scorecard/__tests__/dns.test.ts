import { describe, it, expect } from 'vitest'
import { loadFixture } from '../load-fixture'
import { parseEmailAuth, type DnsLookups } from '../fetchers/dns'

describe('parseEmailAuth', () => {
  it('treats APT’s SPF include chain as authorizing Microsoft 365, with no DMARC', () => {
    const dns = loadFixture('dns-advancedproptech.com.json')
    const auth = parseEmailAuth(dns.domain, dns.queries)
    expect(auth).not.toBeNull()
    expect(auth?.spf).toBe(true)
    expect(auth?.dmarc).toBe(false)
    expect(auth?.dkim).toBeNull()
    expect(auth?.mailProvider).toBe('Microsoft 365')
    expect(auth?.spfRecord).toBe('v=spf1 include:secureserver.net -all')
  })

  it('returns null when a required lookup is missing', () => {
    const dns = loadFixture('dns-advancedproptech.com.json')
    const incomplete: DnsLookups = { [`${dns.domain} TXT`]: dns.queries[`${dns.domain} TXT`] }
    expect(parseEmailAuth(dns.domain, incomplete)).toBeNull()
  })

  it('returns null when an SPF include was never looked up', () => {
    const dns = loadFixture('dns-advancedproptech.com.json')
    const { ['spf.protection.outlook.com TXT']: _dropped, ...rest } = dns.queries
    expect(parseEmailAuth(dns.domain, rest)).toBeNull()
  })
})
