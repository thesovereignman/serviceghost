import 'server-only'
import { z } from 'zod'

const identifier = z.string().trim().min(1).max(200).regex(/^[A-Za-z0-9_-]+$/)
const date = z.string().datetime({ offset: true }).nullish()
const opportunity = z.object({
  id: identifier,
  locationId: identifier,
  status: z.enum(['open', 'won', 'lost', 'abandoned']),
  pipelineId: identifier,
  pipelineStageId: identifier,
  monetaryValue: z.number().finite().nonnegative().max(Number.MAX_SAFE_INTEGER).nullish(),
  createdAt: date, updatedAt: date, lastStageChangeAt: date, lastStatusChangeAt: date,
}) // Strip contact details, names, free text, custom fields and other unused PII.
const pageSchema = z.object({ opportunities: z.array(opportunity).max(100) })
const connectionSchema = z.object({ tenantId: z.string().uuid(), locationId: identifier, accessToken: z.string().min(1).max(10000) }).strict()

export type OpportunityRecord = z.infer<typeof opportunity>
export type OpportunitySnapshot = {
  tenantId: string
  locationId: string
  provider: 'ghl'
  endpoint: '/opportunities/search'
  apiVersion: 'v3'
  startedAt: string
  fetchedAt: string
  coverage: 'complete' | 'partial'
  pages: number
  records: OpportunityRecord[]
  limitations: string[]
}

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
