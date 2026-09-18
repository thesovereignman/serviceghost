import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { z } from 'zod'
import { platformAuth, platformEnabled } from '@/lib/platform/auth'
import { withTenant } from '@/lib/platform/access'
import { attachableSnapshot } from '@/lib/platform/opportunity-sync'
import { DecisionError } from '@/lib/platform/decisions'
import { DecisionEditor } from '@/app/portal/decision-editor'

export default async function NewDecisionPage({ params }: { params: Promise<{ tenantId: string }> }) {
  if (!platformEnabled()) notFound()
  if (!(await platformAuth().api.getSession({ headers: await headers() }))?.user.emailVerified) redirect('/portal/sign-in')
  const { tenantId } = await params
  if (!z.string().uuid().safeParse(tenantId).success) notFound()
  let collected: Awaited<ReturnType<typeof attachableSnapshot>>
  try {
    const role = await withTenant(tenantId, async (_tx, actor) => actor.role)
    if (role === 'member') notFound()
    collected = await attachableSnapshot(tenantId)
  } catch (error) { if (error instanceof DecisionError) notFound(); throw error }
  return <><Link href={`/portal/${tenantId}`}>← Decision journal</Link><h1>Make the choice explicit.</h1><p>Capture one commercial decision. Leave an unknown baseline empty; never substitute a guess for a measurement.</p><DecisionEditor tenantId={tenantId} collected={collected} /></>
}
