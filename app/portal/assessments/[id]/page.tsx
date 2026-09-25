import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'
import { platformIdentity } from '@/lib/platform/access'
import { PlatformError } from '@/lib/platform/errors'
import { assessmentPlanSchema, getOperatorAssessment, REQUEUEABLE_STATES } from '@/lib/assessment/repository'
import type { AssessmentEvidence, WebsiteAssessment } from '@/lib/assessment/types'
import { WebsiteResult, ReviewedPlan } from '@/components/assessment/result-display'
import { AssessmentContactLink, AssessmentEconomics, AssessmentOperations, AssessmentPlanEditor, OperatorQuestionnaire, OutboxRequeue } from '../editor'

export const dynamic = 'force-dynamic'

function date(value: Date | null) { return value ? value.toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' }) + ' UTC' : 'Not recorded' }

export default async function AssessmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  try { await platformIdentity() } catch (error) { if (error instanceof PlatformError) redirect('/portal/sign-in'); throw error }
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) notFound()
  let data: Awaited<ReturnType<typeof getOperatorAssessment>>
  try { data = await getOperatorAssessment(id) } catch { return <><h1>Assessment unavailable.</h1><p>Use your assigned operator account and verify this session before opening assessment details.</p><p><Link href="/portal/security">Verify your authenticator →</Link></p><Link href="/portal/assessments">Return to assessment queue</Link></> }
  if (!data) notFound()
  const row = data.case
  const latest = data.plans[0]
  const plan = assessmentPlanSchema.safeParse(latest?.content)
  const websiteResult = row.publicResult as WebsiteAssessment | null
  const evidence = row.evidence as AssessmentEvidence | null
  return <><Link href="/portal/assessments">← Assessment queue</Link><div className="sg-eyebrow" style={{ marginTop: 24 }}>{row.stage.replaceAll('_', ' ').toUpperCase()} · {row.status.toUpperCase()}</div><h1 style={{ overflowWrap: 'anywhere' }}>{row.businessName || row.websiteUrl}</h1><p>{row.name} · <a href={`mailto:${row.email}`}>{row.email}</a></p>
    <div className="sg-room-grid sg-room-section"><div className="sg-room-card"><h3>Journey</h3><p>Requested: {date(row.createdAt)}</p><p>Booking received: {date(row.bookedAt)}</p><p>Reply received: {date(row.repliedAt)}</p></div><div className="sg-room-card"><h3>Email preference</h3><p>Reminders requested: {row.reminderRequested ? 'Yes' : 'No'}</p><p>Confirmed: {date(row.reminderConfirmedAt)}</p><p>{row.suppressedAt ? `Stopped: ${row.suppressionReason?.replaceAll('_', ' ')} (${date(row.suppressedAt)})` : 'No stop event recorded'}</p></div><div className="sg-room-card"><h3>Economics recorded</h3><p>{row.operatorMinutes} operator minutes</p><p>${(row.cashCollectedCents / 100).toFixed(2)} cash collected</p><p>${((row.costCents + row.fulfillmentCostCents + row.acquisitionCostCents) / 100).toFixed(2)} recorded costs, excluding assessment labor</p><small>Zero means nothing has been recorded. Include preparation, call, follow-up, and corrections before assessing profitability.</small></div></div>
    {row.flags.length > 0 && <section className="sg-room-section"><h2>Review flags</h2><ul>{row.flags.map((flag) => <li key={flag}>{flag.replaceAll('_', ' ')}</li>)}</ul></section>}
    {websiteResult && <details className="sg-room-section"><summary>Review the saved website scorecard</summary><WebsiteResult result={websiteResult} /></details>}
    <AssessmentOperations caseId={row.id} stage={row.stage} status={row.status} hasResult={Boolean(websiteResult)} eligibility={evidence?.eligibility ?? null} />
    <AssessmentEconomics caseId={row.id} costCents={row.costCents} cashCollectedCents={row.cashCollectedCents} fulfillmentCostCents={row.fulfillmentCostCents} acquisitionCostCents={row.acquisitionCostCents} />
    <AssessmentContactLink caseId={row.id} contactId={row.ghlContactId} locationId={row.ghlLocationId} />
    <OperatorQuestionnaire caseId={row.id} initial={row.questionnaire} />
    <AssessmentPlanEditor key={latest?.version ?? 0} caseId={row.id} initial={plan.success ? plan.data : null} version={latest?.version ?? 0} released={Boolean(latest?.releasedAt)} hasQuestionnaire={Boolean(row.questionnaire)} />
    {plan.success && <section className="sg-room-section"><div className="sg-room-status">Saved version {latest.version} · {latest.releasedAt ? `Released ${date(latest.releasedAt)}` : 'Private draft'}</div><ReviewedPlan plan={plan.data} /></section>}
    <section className="sg-room-section"><h2>Delivery and processing</h2><p>Accepted means the email provider took the message. Delivered requires a separate delivery event. An uncertain send needs reconciliation before any retry. Failed means nothing was sent. A send blocked by configuration stays queued and goes out once the configuration is fixed.</p><div className="sg-room-grid">{data.outbox.map((message) => <article className="sg-room-card" key={message.id}><h3>{message.kind.replaceAll('_', ' ')}</h3><p className="sg-room-status">{message.state}</p><p>Accepted: {date(message.acceptedAt)}</p><p>Delivered: {date(message.deliveredAt)}</p>{message.errorCode && <p className="sg-room-error">{message.errorCode.replaceAll('_', ' ')}</p>}{REQUEUEABLE_STATES.includes(message.state) && <OutboxRequeue caseId={row.id} outboxId={message.id} state={message.state} />}</article>)}</div>{data.outbox.length === 0 && <p>No assessment emails have been queued.</p>}{data.jobs.map((job) => <p key={job.id}>Website collection: {job.state} · {job.attempts} attempts{job.errorCode ? ` · ${job.errorCode.replaceAll('_', ' ')}` : ''}</p>)}</section>
    <details className="sg-room-section"><summary>Activity history</summary>{data.events.map((event) => <div key={event.id} style={{ padding: '14px 0', borderBottom: '1px solid #24211d35' }}><strong>{event.type.replaceAll('_', ' ')}</strong><p><small>{date(event.occurredAt)} · {event.status}</small></p>{typeof event.details.note === 'string' && <p>{event.details.note}</p>}</div>)}</details>
  </>
}
