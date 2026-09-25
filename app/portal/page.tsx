import Link from 'next/link'
import { redirect } from 'next/navigation'
import { and, eq, isNull, ne } from 'drizzle-orm'
import { headers } from 'next/headers'
import { tenantMemberships, tenants } from '@/db/schema'
import { OFFER } from '@/lib/commerce/offer'
import { platformAuth, platformEnabled } from '@/lib/platform/auth'
import { platformDb } from '@/lib/platform/database'
import { hasSessionMfa } from '@/lib/platform/mfa'

export default async function PortalPage() {
  if (!platformEnabled()) return null
  const identity = await platformAuth().api.getSession({ headers: await headers() })
  if (!identity?.user.emailVerified) redirect('/portal/sign-in')
  const verifiedMfa = await hasSessionMfa(identity.session.id, identity.user.id)
  const memberships = await platformDb().select({ id: tenants.id, name: tenants.name, role: tenantMemberships.role })
    .from(tenantMemberships).innerJoin(tenants, eq(tenants.id, tenantMemberships.tenantId))
    .where(and(eq(tenantMemberships.userId, identity.user.id), isNull(tenantMemberships.revokedAt), ne(tenants.status, 'archived')))
  const operator = memberships.some((membership) => membership.role === 'sg_operator' && membership.id === process.env.SG_OPERATOR_TENANT_ID)
  return <>
    <div className="sg-eyebrow">PRIVATE WORKSPACE</div>
    <h1>Launch Room</h1>
    <p><Link href="/portal/security">Security and session verification</Link></p>
    <div className="sg-room-grid sg-room-section">
      {operator && <section className="sg-room-card"><h2>{OFFER.scorecard.explanatoryName}s</h2><p>Review scorecards, prepare calls, and release action plans.</p><Link href={verifiedMfa ? '/portal/assessments' : '/portal/security'}>{verifiedMfa ? 'Open assessment queue →' : 'Verify your authenticator →'}</Link></section>}
      {memberships.filter((membership) => !(operator && membership.id === process.env.SG_OPERATOR_TENANT_ID)).map((membership) => <section key={membership.id} className="sg-room-card"><h2>{membership.name}</h2><p className="sg-room-muted">Workspace access is active. There is nothing to review here yet.</p></section>)}
    </div>
    {memberships.length === 0 && <p>No active workspace is assigned to this account. Contact your Service Ghost operator.</p>}
  </>
}
