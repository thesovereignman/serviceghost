import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'
import { platformEnabled } from '@/lib/platform/auth'
import { platformIdentity } from '@/lib/platform/access'
import { getCustomerConnection } from '@/lib/platform/connection-repository'
import { getOpportunitySyncState } from '@/lib/platform/opportunity-sync'
import { snapshotRetrievalState } from '@/lib/platform/opportunity-sync-policy'
import { coverageLabel } from '@/lib/platform/snapshot-evidence'
import { summarizeOpportunities } from '@/lib/platform/opportunity-insights'
import { DecisionError } from '@/lib/platform/decisions'
import { ConnectionControls } from '@/app/portal/connection-controls'
import { SyncControls } from '@/app/portal/sync-controls'

const jobStateLabels: Record<string, string> = {
  queued: 'Queued — not collected yet',
  running: 'Collecting now',
  succeeded: 'Collected',
  failed: 'Failed',
  cancelled: 'Discarded — authorization changed',
}

export default async function ConnectionsPage({ params }: { params: Promise<{ tenantId: string }> }) {
  if (!platformEnabled()) notFound()
  try { await platformIdentity() } catch (error) { if (error instanceof DecisionError) redirect('/portal/sign-in'); throw error }
  const { tenantId } = await params
  if (!z.string().uuid().safeParse(tenantId).success) notFound()
  let data: Awaited<ReturnType<typeof getCustomerConnection>>
  try { data = await getCustomerConnection(tenantId) } catch (error) { if (error instanceof DecisionError) notFound(); throw error }
  const connection = data.connection
  let sync: Awaited<ReturnType<typeof getOpportunitySyncState>>
  try { sync = await getOpportunitySyncState(tenantId) } catch (error) { if (error instanceof DecisionError) notFound(); throw error }
  const stored = sync.snapshot
  // A snapshot that cannot be summarized is reported as unreadable rather than
  // rendered as partial results.
  let summary: ReturnType<typeof summarizeOpportunities> | null = null
  try { summary = stored ? summarizeOpportunities(stored.snapshot) : null } catch { summary = null }
  // One verdict, one anchor (the retrieval instant), one clock (the database's).
  const retrieval = stored ? snapshotRetrievalState({ fetchedAt: stored.snapshot.fetchedAt, storedAt: stored.createdAt, now: stored.now }) : null
  return <><Link href={`/portal/${tenantId}`}>← Decision journal</Link><h1>Your customer data connections.</h1><p>Client-owned GHL remains your operating system. SG reads evidence to support decisions; authorizing a connection does not authorize external actions.</p>
    <section className="sg-room-section"><h2>GoHighLevel opportunities</h2><p className="sg-room-status">{connection ? `Version ${connection.version} · ${connection.state === 'revoked' ? 'Revoked' : 'Read authorization saved — not verified'}` : 'Not configured'}</p>
      {connection && <p>Customer location: {connection.locationId}</p>}
      <p>No live customer data is shown until a successful sync is recorded. A saved token is not proof of connectivity.</p>
      {data.role === 'owner' ? <><h3>{connection ? 'Replace or reauthorize' : 'Authorize a customer location'}</h3><ConnectionControls key={`authorize:${connection?.version ?? 0}`} tenantId={tenantId} version={connection?.version ?? 0} locationId={connection?.locationId} mode="authorize" />{connection?.state === 'authorized' && <><h3>Revoke SG access</h3><ConnectionControls key={`revoke:${connection.version}`} tenantId={tenantId} version={connection.version} mode="revoke" /></>}</> : <p>Only a workspace owner can authorize, replace or revoke this connection.</p>}
    </section>
    <section className="sg-room-section"><h2>Collected evidence</h2>
      {stored && summary ? <>
        <p className="sg-room-status">Retrieved {stored.snapshot.fetchedAt} · {coverageLabel(summary.coverage)} · {summary.retrievedCount} opportunity records</p>
        <p>{retrieval === 'stale' ? 'This retrieval is over a day old. Treat it as dated evidence, not your current pipeline.'
          : retrieval === 'stored_before_retrieved' ? 'This retrieval reports a retrieval time later than when it was stored, so its date cannot be trusted. Request another collection before using it as evidence.'
          : retrieval === 'unreadable_time' ? 'This retrieval time could not be read. Collect again before relying on it.'
          : 'Collected within the last day.'}</p>
        <p>Open {summary.counts.open} · Won {summary.counts.won} · Lost {summary.counts.lost} · Abandoned {summary.counts.abandoned}</p>
        <p>Open and unchanged for {summary.staleAfterDays}+ days: {summary.agingOpen}. Open with unknown stage age: {summary.unknownOpenStageAge}. Records with no value recorded: {summary.missingValues}.</p>
        <p>Collected as of {summary.asOf}. These are CRM record counts, not collected cash, deposits, profit, unique customers or attribution.</p>
        <ul>{summary.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul>
      </> : stored ? <p>The stored retrieval from {stored.createdAt.toISOString()} could not be read. Request another collection before using it as evidence.</p>
        : <p>Nothing collected yet. A saved authorization is not data; request a collection and the retrieval date appears here once the worker runs.</p>}
      {data.role === 'owner' && connection?.state === 'authorized' ? <SyncControls key={`sync:${connection.version}`} tenantId={tenantId} connectionVersion={connection.version} />
        : data.role === 'owner' ? <p>Authorize a customer location before requesting a collection.</p>
        : <p>Only a workspace owner can request a collection.</p>}
    </section>
    <section className="sg-room-section"><h2>Collection history</h2>{sync.jobs.length === 0 ? <p>No collection requested.</p> : sync.jobs.map((job) => <p key={job.id}>{job.createdAt.toISOString()} · Connection version {job.connectionVersion} · {jobStateLabels[job.state] ?? job.state} · attempt {job.attempts}{job.errorCode ? ` · ${job.errorCode}` : ''}{job.completedAt ? ` · finished ${job.completedAt.toISOString()}` : ''}</p>)}</section>
    <section className="sg-room-section"><h2>Connection history</h2>{data.history.length === 0 ? <p>No connection changes recorded.</p> : data.history.map((event) => <p key={event.id}>Version {event.version} · {event.kind} · Location {event.locationId} · {event.createdAt.toISOString()}</p>)}</section>
  </>
}
