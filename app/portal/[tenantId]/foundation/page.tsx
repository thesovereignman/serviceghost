import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'
import { platformEnabled } from '@/lib/platform/auth'
import { platformIdentity } from '@/lib/platform/access'
import { getFoundation } from '@/lib/platform/foundation-repository'
import { foundationReadiness } from '@/lib/platform/business-foundation'
import { DecisionError } from '@/lib/platform/decisions'
import { FoundationConfirmation, FoundationEditor } from '@/app/portal/foundation-editor'

export default async function FoundationPage({ params, searchParams }: { params: Promise<{ tenantId: string }>; searchParams: Promise<{ edit?: string }> }) {
  if (!platformEnabled()) notFound()
  try { await platformIdentity() } catch (error) { if (error instanceof DecisionError) redirect('/portal/sign-in'); throw error }
  const { tenantId } = await params
  if (!z.string().uuid().safeParse(tenantId).success) notFound()
  let data: Awaited<ReturnType<typeof getFoundation>>
  try { data = await getFoundation(tenantId) } catch (error) { if (error instanceof DecisionError) notFound(); throw error }
  const latest = data.revisions[0]
  const editing = data.role !== 'member' && (!latest || (await searchParams).edit === '1')
  const confirmation = data.confirmations.find((item) => item.version === latest?.version && item.contentHash === latest?.contentHash)
  const gaps = latest ? foundationReadiness(latest.content) : []
  return <><Link href={`/portal/${tenantId}`}>← Decision journal</Link><h1>Your business context.</h1>
    <p>What you sell, who you serve, what the economics allow, and what success means. SG can prepare this with you; only an owner can confirm it.</p>
    <p className="sg-room-status">{latest ? `Version ${latest.version} · ${confirmation ? 'Owner confirmed' : 'Awaiting owner confirmation'}` : 'No context recorded'}</p>
    {latest && <section className="sg-room-section"><h2>What we still need to learn</h2>{gaps.length ? <ul>{gaps.map((gap) => <li key={gap}>{gap}</li>)}</ul> : <p>No missing or assumed numerical inputs flagged. This does not independently verify the supplied facts.</p>}</section>}
    {editing ? <><p>Saving creates a new version requiring fresh owner confirmation. No existing decision is rewritten.</p>{latest && <Link href={`/portal/${tenantId}/foundation`}>Cancel editing</Link>}<FoundationEditor key={latest?.version ?? 0} tenantId={tenantId} version={latest?.version ?? 0} content={latest?.content} /></> : latest ? <>
      {data.role !== 'member' && <p><Link href={`/portal/${tenantId}/foundation?edit=1`}>Prepare a new context version →</Link></p>}
      <FoundationEditor key={latest.version} tenantId={tenantId} version={latest.version} content={latest.content} readOnly />
      {data.role === 'owner' && !confirmation && <section className="sg-room-section"><h2>Confirm this saved version</h2><FoundationConfirmation tenantId={tenantId} version={latest.version} contentHash={latest.contentHash} /></section>}
    </> : <p>Your SG operator or workspace owner can prepare the first version.</p>}
    {data.revisions.length > 0 && <section className="sg-room-section"><h2>Context history</h2><p>Showing up to 100 most recent revisions. Confirmation acknowledges context, not execution authority.</p>{data.revisions.map((revision) => <details key={revision.version}><summary>Version {revision.version} · {revision.createdAt.toISOString()} · {data.confirmations.some((item) => item.version === revision.version) ? 'Owner confirmed' : 'Unconfirmed'}</summary><FoundationEditor tenantId={tenantId} version={revision.version} content={revision.content} readOnly /></details>)}</section>}
  </>
}
