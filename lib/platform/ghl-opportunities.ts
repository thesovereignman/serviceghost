import 'server-only'
import { z } from 'zod'
import { identifier, opportunityRecordSchema, type OpportunityRecord, type OpportunitySnapshot } from './opportunity-snapshot'

// The record schema strips contact details, names, free text, custom fields and
// other unused PII. It lives in opportunity-snapshot.ts so stored rows can be
// re-validated on read without importing this server-only adapter.
const pageSchema = z.object({ opportunities: z.array(opportunityRecordSchema).max(100) })
const connectionSchema = z.object({ tenantId: z.string().uuid(), locationId: identifier, accessToken: z.string().min(1).max(10000) }).strict()

export type { OpportunityRecord, OpportunitySnapshot }

export class GhlReadError extends Error {
  constructor(public readonly code: 'configuration' | 'transport' | 'unauthorized' | 'rate_limited' | 'provider' | 'invalid_response' | 'tenant_mismatch' | 'pagination_changed', public readonly status?: number) {
    super(`Customer CRM read failed: ${code}`)
  }
}

/** Read-only adapter. The caller must resolve a tenant-authorized connection;
 * this deliberately has no environment-based SG sales credential fallback.
 * Never follows provider-supplied URLs, redirects, or logs response bodies.
 */
export async function readGhlOpportunities(input: unknown, options: { fetcher?: typeof fetch; maxPages?: number; now?: () => Date } = {}): Promise<OpportunitySnapshot> {
  const parsed = connectionSchema.safeParse(input)
  if (!parsed.success) throw new GhlReadError('configuration')
  const { tenantId, locationId, accessToken } = parsed.data
  const maxPages = z.number().int().min(1).max(50).parse(options.maxPages ?? 50)
  const now = options.now ?? (() => new Date())
  const startedAt = now().toISOString()
  const fetcher = options.fetcher ?? fetch
  const records: OpportunityRecord[] = []
  const seen = new Set<string>()
  let coverage: OpportunitySnapshot['coverage'] = 'partial'
  let pages = 0
  for (let page = 1; page <= maxPages; page++) {
    const url = new URL('https://services.leadconnectorhq.com/opportunities/search')
    url.search = new URLSearchParams({ locationId, status: 'all', order: 'added_asc', limit: '100', page: String(page), getTasks: 'false', getNotes: 'false', getCalendarEvents: 'false' }).toString()
    let response: Response
    try {
      response = await fetcher(url, { method: 'GET', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${accessToken}`, Version: 'v3', Accept: 'application/json' } })
    } catch { throw new GhlReadError('transport') }
    if (!response.ok) {
      // Cancel without reading a potentially sensitive error body.
      await response.body?.cancel().catch(() => undefined)
      throw new GhlReadError(response.status === 401 || response.status === 403 ? 'unauthorized' : response.status === 429 ? 'rate_limited' : 'provider', response.status)
    }
    let body: z.infer<typeof pageSchema>
    try {
      if (!response.body) throw new Error('Missing body')
      const reader = response.body.getReader()
      const chunks: Uint8Array[] = []
      let bytes = 0
      try {
        for (;;) {
          const chunk = await reader.read()
          if (chunk.done) break
          bytes += chunk.value.byteLength
          if (bytes > 2_000_000) throw new Error('Response exceeds budget')
          chunks.push(chunk.value)
        }
      } finally { await reader.cancel().catch(() => undefined); reader.releaseLock() }
      body = pageSchema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8')))
    } catch { throw new GhlReadError('invalid_response') }
    pages++
    for (const record of body.opportunities) {
      if (record.locationId !== locationId) throw new GhlReadError('tenant_mismatch')
      if (seen.has(record.id)) throw new GhlReadError('pagination_changed')
      seen.add(record.id)
      records.push(record)
    }
    // A short page alone is not proof of exhaustion (provider caps can change).
    if (body.opportunities.length === 0) { coverage = 'complete'; break }
  }
  return { tenantId, locationId, provider: 'ghl', endpoint: '/opportunities/search', apiVersion: 'v3', startedAt, fetchedAt: now().toISOString(), coverage, pages, records,
    limitations: [
      'CRM opportunity statuses and values are not collected cash, deposits, profit, unique customers or attribution.',
      'A paginated live read is not an atomic historical snapshot; records may change during collection.',
      'Stage age is not response time or proof of missed follow-up. Missing timestamps remain unknown.',
      ...(coverage === 'partial' ? ['Page budget reached; counts describe retrieved records only, not the whole location.'] : []),
    ],
  }
}
