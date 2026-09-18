import type { OpportunitySnapshot } from './opportunity-snapshot'

/** Descriptive CRM observations only. No revenue attribution or causal claims. */
export function summarizeOpportunities(snapshot: OpportunitySnapshot, staleAfterDays = 14) {
  if (!Number.isFinite(staleAfterDays) || staleAfterDays <= 0) throw new Error('Positive stage-age threshold required')
  const asOf = Date.parse(snapshot.fetchedAt)
  if (!Number.isFinite(asOf)) throw new Error('Snapshot observation time required')
  const counts = { open: 0, won: 0, lost: 0, abandoned: 0 }
  let agingOpen = 0
  let unknownOpenStageAge = 0
  let missingValues = 0
  const stages = new Map<string, { pipelineId: string; stageId: string; open: number; agingOpen: number; unknownAge: number }>()
  for (const record of snapshot.records) {
    counts[record.status]++
    if (record.monetaryValue == null) missingValues++
    if (record.status !== 'open') continue
    const key = JSON.stringify([record.pipelineId, record.pipelineStageId])
    const stage = stages.get(key) ?? { pipelineId: record.pipelineId, stageId: record.pipelineStageId, open: 0, agingOpen: 0, unknownAge: 0 }
    stage.open++
    const changedAt = record.lastStageChangeAt ? Date.parse(record.lastStageChangeAt) : NaN
    if (!Number.isFinite(changedAt) || changedAt > asOf) { unknownOpenStageAge++; stage.unknownAge++ }
    else if ((asOf - changedAt) / 86400000 >= staleAfterDays) { agingOpen++; stage.agingOpen++ }
    stages.set(key, stage)
  }
  return {
    asOf: snapshot.fetchedAt, coverage: snapshot.coverage, retrievedCount: snapshot.records.length,
    counts, agingOpen, unknownOpenStageAge, missingValues, staleAfterDays,
    stages: [...stages.values()].sort((a, b) => b.agingOpen - a.agingOpen || a.pipelineId.localeCompare(b.pipelineId) || a.stageId.localeCompare(b.stageId)),
    collectedRevenue: null, deposits: null, profit: null,
    limitations: snapshot.limitations,
  }
}
