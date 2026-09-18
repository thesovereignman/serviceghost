import { z } from 'zod'

/** Runtime contract for a stored opportunity snapshot.
 *
 * Pure on purpose: no `server-only`, no database, no network. Unit tests run
 * without the react-server condition, so anything they import transitively must
 * not reach for `server-only`.
 */

export const identifier = z.string().trim().min(1).max(200).regex(/^[A-Za-z0-9_-]+$/)
const date = z.string().datetime({ offset: true }).nullish()

// Deliberately NOT .strict(): zod's default stripping is what removes contact
// details, names, free text and custom fields from a live provider response.
// Making this strict would turn PII stripping into a rejection.
export const opportunityRecordSchema = z.object({
  id: identifier,
  locationId: identifier,
  status: z.enum(['open', 'won', 'lost', 'abandoned']),
  pipelineId: identifier,
  pipelineStageId: identifier,
  monetaryValue: z.number().finite().nonnegative().max(Number.MAX_SAFE_INTEGER).nullish(),
  createdAt: date, updatedAt: date, lastStageChangeAt: date, lastStatusChangeAt: date,
})

/** The adapter's own ceiling: 50 pages of 100 records. */
export const MAX_SNAPSHOT_RECORDS = 5000

/** db/schema.ts only $type<>-casts the stored jsonb, so nothing re-validated a
 * stored row on read before this. Bounds on `limitations` match the only writer
 * and keep a joined evidence limitation inside the 4000-character prose cap.
 */
export const opportunitySnapshotSchema = z.object({
  tenantId: z.string().uuid(),
  locationId: identifier,
  provider: z.literal('ghl'),
  endpoint: z.literal('/opportunities/search'),
  apiVersion: z.literal('v3'),
  startedAt: z.string().datetime({ offset: true }),
  fetchedAt: z.string().datetime({ offset: true }),
  coverage: z.enum(['complete', 'partial']),
  pages: z.number().int().min(0).max(50),
  records: z.array(opportunityRecordSchema).max(MAX_SNAPSHOT_RECORDS),
  limitations: z.array(z.string().trim().min(1).max(300)).min(1).max(8),
}).strict()

export type OpportunityRecord = z.infer<typeof opportunityRecordSchema>
export type OpportunitySnapshot = z.infer<typeof opportunitySnapshotSchema>
