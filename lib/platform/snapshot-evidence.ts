import { COLLECTED_SOURCE_MARK } from './decisions'
import { summarizeOpportunities } from './opportunity-insights'
import { snapshotRecheckAfter } from './opportunity-sync-policy'
import type { OpportunitySnapshot } from './opportunity-snapshot'

/** The stage-age threshold the generated statement quotes. Passed explicitly,
 * never left to summarizeOpportunities' default: changing that default would
 * silently invalidate every already-stored citation. Pinned by a unit test. */
export const STAGE_AGE_DAYS = 14

export const COLLECTED_LIMITATION = 'A dated retrieval is not a current result. Service Ghost read what this CRM returned at the retrieval time above; it did not independently verify any business outcome.'

export const coverageLabel = (coverage: 'complete' | 'partial') =>
  coverage === 'complete' ? 'Traversal reached an empty page' : 'Partial — page budget reached'

export type CollectedEvidence = {
  snapshotId: string
  kind: 'reported'
  statement: string
  source: string
  observedAt: string
  validUntil: string
  limitations: string
}

/** Produces the whole evidence row from a schema-parsed snapshot. The row is
 * generated, never typed: the repository re-derives it from storage and rejects
 * any disagreement, both when a decision is saved and at every advancing
 * transition.
 *
 * Callers must pass opportunitySnapshotSchema parse OUTPUT, so the schema's
 * trims cannot make the two sides disagree.
 */
export function collectedEvidence(snapshotId: string, snapshot: OpportunitySnapshot): CollectedEvidence {
  const summary = summarizeOpportunities(snapshot, STAGE_AGE_DAYS)
  const scope = summary.coverage === 'complete'
    ? 'traversal reached an empty page, so the page budget was not exhausted'
    : `the page budget was reached, so these are the oldest ${summary.retrievedCount} records retrieved and not the whole location`
  const breakdown = summary.coverage === 'complete' ? 'Status counts' : 'Status counts among the records retrieved'
  return {
    snapshotId,
    kind: 'reported',
    source: `GoHighLevel opportunity records for location ${snapshot.locationId}, ${COLLECTED_SOURCE_MARK}${snapshotId})`,
    observedAt: snapshot.fetchedAt,
    validUntil: snapshotRecheckAfter(snapshot.fetchedAt),
    statement: `As of ${summary.asOf}, Service Ghost retrieved ${summary.retrievedCount} opportunity records from this GoHighLevel location; ${scope}. ${breakdown}: open ${summary.counts.open}, won ${summary.counts.won}, lost ${summary.counts.lost}, abandoned ${summary.counts.abandoned}. Open and unchanged for ${STAGE_AGE_DAYS}+ days: ${summary.agingOpen}; open with unknown stage age: ${summary.unknownOpenStageAge}; records with no value recorded: ${summary.missingValues}. These are CRM record counts at one moment, not collected cash, deposits, profit, unique customers, response time or attribution.`,
    limitations: [COLLECTED_LIMITATION, ...snapshot.limitations].join(' '),
  }
}

/** Display-only scalars for the editor card. Deliberately excludes
 * summarizeOpportunities' `stages` array, which carries the customer's pipeline
 * and stage identifiers and must never reach a client component's props. */
export function collectedDisplay(snapshot: OpportunitySnapshot) {
  const summary = summarizeOpportunities(snapshot, STAGE_AGE_DAYS)
  return {
    asOf: summary.asOf, coverage: summary.coverage, retrievedCount: summary.retrievedCount, counts: summary.counts,
    agingOpen: summary.agingOpen, unknownOpenStageAge: summary.unknownOpenStageAge, missingValues: summary.missingValues,
    stageAgeDays: STAGE_AGE_DAYS, limitations: snapshot.limitations,
  }
}
