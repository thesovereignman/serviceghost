/**
 * Email authentication (SPF + DMARC) from DNS-over-HTTPS lookups.
 * parseEmailAuth is pure, so a scorecard can be rebuilt from recorded lookups;
 * checkEmailAuth runs the same lookups live against Google's public resolver.
 */

import type { EmailAuthResult } from '../types'

const DOH_ENDPOINT = 'https://dns.google/resolve'
const MAX_SPF_LOOKUPS = 10 // RFC 7208 section 4.6.4

export interface DohResponse {
  Status: number
  Answer?: Array<{ name: string; type: number; TTL: number; data: string }>
}

/** Raw DNS-over-HTTPS responses keyed by "<name> <TXT|MX>" */
export type DnsLookups = Record<string, DohResponse | undefined>

const MAIL_PROVIDERS = [
  { name: 'Microsoft 365', mx: /\.mail\.protection\.outlook\.com\.?$/i, spfInclude: 'spf.protection.outlook.com' },
  { name: 'Google Workspace', mx: /(^|\.)(google|googlemail)\.com\.?$/i, spfInclude: '_spf.google.com' },
]

function txtRecords(response: DohResponse | undefined): string[] {
  return (response?.Answer ?? [])
    .filter(a => a.type === 16)
    .map(a => a.data.replace(/^"|"$/g, '').replace(/"\s*"/g, ''))
}

function mxHosts(response: DohResponse | undefined): string[] {
  return (response?.Answer ?? [])
    .filter(a => a.type === 15)
    .map(a => a.data.split(/\s+/)[1] ?? '')
    .filter(Boolean)
}

function spfRecord(response: DohResponse | undefined): string | null {
  return txtRecords(response).find(r => r.toLowerCase().startsWith('v=spf1')) ?? null
}

/** include: and redirect= targets of one SPF record */
function spfTargets(record: string): string[] {
  return record
    .split(/\s+/)
    .map(term => term.match(/^[+~?-]?include:(.+)$/i)?.[1] ?? term.match(/^redirect=(.+)$/i)?.[1] ?? null)
    .filter((t): t is string => t !== null)
    .map(t => t.toLowerCase())
}

/**
 * Walks the SPF include chain through the recorded lookups.
 * Returns null if a hostname in the chain was never looked up.
 */
function resolveSpfChain(record: string, lookups: DnsLookups): string[] | null {
  const seen: string[] = []
  const queue = spfTargets(record)
  while (queue.length > 0 && seen.length < MAX_SPF_LOOKUPS) {
    const name = queue.shift() as string
    if (seen.includes(name)) continue
    seen.push(name)
    const response = lookups[`${name} TXT`]
    if (response === undefined) return null
    const next = spfRecord(response)
    if (next) queue.push(...spfTargets(next))
  }
  return seen
}

/** Returns null when the lookups don't cover everything needed to decide */
export function parseEmailAuth(domain: string, lookups: DnsLookups): EmailAuthResult | null {
  const txt = lookups[`${domain} TXT`]
  const dmarcTxt = lookups[`_dmarc.${domain} TXT`]
  const mx = lookups[`${domain} MX`]
  if (txt === undefined || dmarcTxt === undefined || mx === undefined) return null

  const record = spfRecord(txt)
  const hosts = mxHosts(mx)
  const provider = MAIL_PROVIDERS.find(p => hosts.some(h => p.mx.test(h))) ?? null
  const chain = record ? resolveSpfChain(record, lookups) : []
  if (chain === null) return null

  return {
    spf: record !== null && (provider === null || chain.includes(provider.spfInclude)),
    dkim: null,
    dmarc: txtRecords(dmarcTxt).some(r => r.toUpperCase().startsWith('V=DMARC1')),
    spfRecord: record,
    mxHosts: hosts,
    mailProvider: provider?.name ?? null,
  }
}

async function lookup(name: string, type: 'TXT' | 'MX'): Promise<DohResponse> {
  const res = await fetch(`${DOH_ENDPOINT}?name=${encodeURIComponent(name)}&type=${type}`)
  if (!res.ok) throw new Error(`DNS lookup failed for ${name} ${type}: ${res.status}`)
  return res.json()
}

/** Live check; null when a lookup fails, so the scorecard shows "Not checked yet" */
export async function checkEmailAuth(domain: string): Promise<EmailAuthResult | null> {
  const host = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  const lookups: DnsLookups = {}
  try {
    const [txt, dmarc, mx] = await Promise.all([
      lookup(host, 'TXT'),
      lookup(`_dmarc.${host}`, 'TXT'),
      lookup(host, 'MX'),
    ])
    lookups[`${host} TXT`] = txt
    lookups[`_dmarc.${host} TXT`] = dmarc
    lookups[`${host} MX`] = mx

    const queue = spfTargets(spfRecord(txt) ?? '')
    for (let i = 0; queue.length > 0 && i < MAX_SPF_LOOKUPS; i++) {
      const name = queue.shift() as string
      if (lookups[`${name} TXT`] !== undefined) continue
      const response = await lookup(name, 'TXT')
      lookups[`${name} TXT`] = response
      queue.push(...spfTargets(spfRecord(response) ?? ''))
    }
  } catch {
    return null
  }
  return parseEmailAuth(host, lookups)
}
