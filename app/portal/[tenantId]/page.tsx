import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { z } from 'zod'
import { platformAuth, platformEnabled } from '@/lib/platform/auth'
import { listDecisions } from '@/lib/platform/decision-repository'
import { DecisionError } from '@/lib/platform/decisions'
import { withTenant } from '@/lib/platform/access'

export default async function DecisionJournal({ params }: { params: Promise<{ tenantId: string }> }) {
  if (!platformEnabled()) notFound()
  const identity = await platformAuth().api.getSession({ headers: await headers() })
  if (!identity?.user.emailVerified) redirect('/portal/sign-in')
  const { tenantId } = await params
  if (!z.string().uuid().safeParse(tenantId).success) notFound()
  let decisions: Awaited<ReturnType<typeof listDecisions>>
  let role: 'owner' | 'member' | 'sg_operator'
  try { decisions = await listDecisions(tenantId); role = await withTenant(tenantId, async (_tx, actor) => actor.role) }
  catch (error) { if (error instanceof DecisionError) notFound(); throw error }
  return <><Link href="/portal">← Workspaces</Link><h1>Your decision journal.</h1><p>Revenue operations and market intelligence meet here: what to do, why, what it costs, and what you learned.</p>
    <p><Link href={`/portal/${tenantId}/foundation`}>Review your business context →</Link></p>
    <p><Link href={`/portal/${tenantId}/connections`}>Manage customer data connections →</Link></p>
    {role !== 'member' && <p><Link href={`/portal/${tenantId}/decisions/new`}>Record a new decision →</Link></p>}
    {decisions.length === 0 && <section className="sg-room-section"><h2>No decisions recorded yet.</h2><p>Start with one real commercial question—not a generated growth forecast. Establish the evidence, compare acting with doing nothing, and choose a bounded experiment.</p><p className="sg-room-muted">No revenue or search metrics are shown until verified sources are connected.</p></section>}
    {decisions.map(({ id, version, status, brief }) => <article key={id} className="sg-room-section">
      <div className="sg-room-status">{status.replaceAll('_', ' ')} · Version {version} · {brief.domain.replaceAll('_', ' ')}</div>
      <h2><Link href={`/portal/${tenantId}/decisions/${id}`}>{brief.title}</Link></h2><p>{brief.question}</p><p><strong>Recommendation:</strong> {brief.recommendation}</p>
      <div className="sg-room-grid">{brief.options.map((option) => <section key={option.id} className="sg-room-card"><h3>{option.label}{option.kind === 'do_nothing' ? ' · Do nothing' : ''}</h3><p>{option.rationale}</p><p>Upside: {option.upside}</p><p>Downside: {option.downside}</p><p>Planned ceiling: {(option.costCeilingCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })} · {option.ownerHours} owner hours</p><small>Capacity: {option.capacityImpact}<br />Reversibility: {option.reversibility}</small></section>)}</div>
      <details><summary>Evidence and uncertainty</summary>{brief.evidence.map((evidence) => <section key={evidence.id}><p><strong>{evidence.kind}:</strong> {evidence.statement}</p><small>{evidence.snapshotId
        ? <>Collected retrieval · Source: {evidence.source}<br />Retrieved {evidence.observedAt} · Recheck after {evidence.validUntil} · {Date.now() - Date.parse(evidence.observedAt) < 86400000 ? 'Collected within the last day.' : 'Over a day old — dated evidence, not your current pipeline.'}</>
        : <>Source: {evidence.source} · Observed {evidence.observedAt.slice(0, 10)} · Valid until {evidence.validUntil.slice(0, 10)}</>}<br />Limitations: {evidence.limitations}</small></section>)}<p>Uncertainty: {brief.uncertainty}</p><p>What changes our mind: {brief.whatWouldChangeOurMind}</p></details>
      <details><summary>Accountability and learning</summary><p>Owner: {brief.owner} · Review {brief.reviewAt.slice(0, 10)}</p><p>Success: {brief.success.metric} — {brief.success.direction} toward {brief.success.target} {brief.success.unit}. Baseline: {brief.success.baseline ?? 'Not measured'}.</p><p>Source: {brief.success.source}</p><p>Stop if: {brief.stopCondition}</p><p>Learning question: {brief.learningQuestion}</p><p className="sg-room-muted">Decision approval does not authorize publishing, messages, price changes, or spending.</p></details>
    </article>)}
  </>
}
