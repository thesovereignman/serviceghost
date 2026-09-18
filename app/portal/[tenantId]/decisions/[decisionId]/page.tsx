import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { z } from 'zod'
import { platformAuth, platformEnabled } from '@/lib/platform/auth'
import { getDecision } from '@/lib/platform/decision-repository'
import { attachableSnapshot } from '@/lib/platform/opportunity-sync'
import { snapshotRetrievalState } from '@/lib/platform/opportunity-sync-policy'
import { DecisionError } from '@/lib/platform/decisions'
import { DecisionControls } from '@/app/portal/decision-controls'
import { DecisionEditor } from '@/app/portal/decision-editor'
import { FoundationEditor } from '@/app/portal/foundation-editor'

export default async function DecisionPage({ params }: { params: Promise<{ tenantId: string; decisionId: string }> }) {
  if (!platformEnabled()) notFound()
  if (!(await platformAuth().api.getSession({ headers: await headers() }))?.user.emailVerified) redirect('/portal/sign-in')
  const input = await params
  if (!z.object({ tenantId: z.string().uuid(), decisionId: z.string().uuid() }).safeParse(input).success) notFound()
  let record: Awaited<ReturnType<typeof getDecision>>
  try { record = await getDecision(input) } catch (error) { if (error instanceof DecisionError) notFound(); throw error }
  const revision = record.revisions.find((item) => item.version === record.decision.version)
  if (!revision) throw new Error('Current decision revision missing')
  const brief = revision.brief
  const context = record.contexts.find((item) => item.version === revision.foundationVersion)
  const option = brief.options.find((item) => item.id === brief.recommendedOptionId)!
  // Members render no editor, so this tenant read is not wasted work.
  let collected: Awaited<ReturnType<typeof attachableSnapshot>> = { state: 'none' }
  if (record.role !== 'member') {
    try { collected = await attachableSnapshot(input.tenantId) } catch (error) { if (!(error instanceof DecisionError)) throw error }
  }
  const renderedAt = new Date()
  return <><Link href={`/portal/${input.tenantId}`}>← Decision journal</Link><h1>{brief.title}</h1><div className="sg-room-status">{record.decision.status.replaceAll('_', ' ')} · Version {revision.version}</div><p>{brief.question}</p>
    <section className="sg-room-section"><h2>Business context behind this decision</h2>{context ? <><p>Bound to owner-confirmed business context version {context.version}. Later context edits do not rewrite this decision.</p><details><summary>Review the bound business context</summary><FoundationEditor tenantId={input.tenantId} version={context.version} content={context.content} readOnly /></details></> : <p className="sg-room-error">No confirmed business context is bound. <Link href={`/portal/${input.tenantId}/foundation`}>Confirm your business context</Link>, then save a new decision revision before submitting for review.</p>}</section>
    <section className="sg-room-section"><h2>Recommendation: {option.label}</h2><p>{brief.recommendation}</p><p>Goal: {brief.goal}</p><p>Uncertainty: {brief.uncertainty}</p><p>What changes our mind: {brief.whatWouldChangeOurMind}</p></section>
    <div className="sg-room-grid">{brief.options.map((alternative) => <section key={alternative.id} className="sg-room-card"><h3>{alternative.label} {alternative.id === option.id ? '· Recommended' : ''}</h3><p>{alternative.rationale}</p><p>Upside: {alternative.upside}</p><p>Downside: {alternative.downside}</p><p>Cost ceiling: ${(alternative.costCeilingCents / 100).toFixed(2)} USD · Owner time: {alternative.ownerHours} hours</p><p>Capacity: {alternative.capacityImpact}</p><p>Reversibility: {alternative.reversibility}</p></section>)}</div>
    <section className="sg-room-section"><h2>Evidence</h2>{brief.evidence.map((item) => <article key={item.id}><p><strong>{item.kind}:</strong> {item.statement}</p><p>Source: {item.source}{item.sourceUrl && <> · <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">Open source</a></>}</p>
      {item.snapshotId && <><p>Collected retrieval · Retrieved {item.observedAt} · Recheck after {item.validUntil}</p><p>{snapshotRetrievalState({ fetchedAt: item.observedAt, storedAt: renderedAt, now: renderedAt }) === 'fresh' ? 'Collected within the last day.' : 'This retrieval is over a day old. Treat it as dated evidence, not your current pipeline.'}</p><p>This is dated evidence, not your current pipeline. Later collections do not rewrite this decision.</p></>}
      <small>Observed: {item.observedAt} · Recheck: {item.validUntil}</small><p>Limitations: {item.limitations}</p></article>)}</section>
    <section className="sg-room-section"><h2>Bounds and review</h2><p>Owner: {brief.owner} · Review: {brief.reviewAt}</p><p>{brief.success.metric}: {brief.success.direction} toward {brief.success.target} {brief.success.unit}. Baseline: {brief.success.baseline ?? 'Unknown'}.</p><p>Measurement source: {brief.success.source}</p><p>Stop condition: {brief.stopCondition}</p><p>Learning question: {brief.learningQuestion}</p></section>
    {record.role !== 'member' && <section className="sg-room-section"><DecisionControls key={`${revision.version}:${record.decision.status}`} {...input} version={revision.version} contentHash={revision.contentHash} status={record.decision.status} role={record.role} /></section>}
    {record.role !== 'member' && ['draft', 'in_review', 'approved', 'rejected'].includes(record.decision.status) && <details className="sg-room-section"><summary>Revise this decision — new approval required</summary><DecisionEditor key={revision.version} {...input} version={revision.version} brief={brief} collected={collected} /></details>}
    <section className="sg-room-section"><h2>Decision history</h2>{record.events.map((event) => <article key={event.id} className="sg-room-card"><div className="sg-room-status">{event.kind} · Version {event.version} · {event.createdAt.toISOString()}</div><p>{event.note}</p>{event.review && <><p>Result: {event.review.outcome.replaceAll('_', ' ')} · Actual: {event.review.actual ?? 'Not measured'}</p><p>{event.review.explanation}</p><p>Source: {event.review.source} · Observed: {event.review.observedAt}</p><p>Other explanations: {event.review.confounders}</p><p><strong>Lesson:</strong> {event.review.lesson}</p><p>Next move: {event.review.nextMove.replaceAll('_', ' ')}</p></>}</article>)}</section>
    <details className="sg-room-section"><summary>Earlier decision versions</summary>{record.revisions.filter((item) => item.version !== revision.version).map((item) => <article key={item.id} className="sg-room-card"><h3>Version {item.version}: {item.brief.title}</h3><p>{item.brief.recommendation}</p><p>Target: {item.brief.success.target} {item.brief.success.unit}. Review: {item.brief.reviewAt}</p><small>Recorded {item.createdAt.toISOString()}. Superseded; not current approval.</small></article>)}</details>
  </>
}
