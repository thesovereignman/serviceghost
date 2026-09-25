import Link from 'next/link'
import { redirect } from 'next/navigation'
import { and, eq, isNull, ne } from 'drizzle-orm'
import { headers } from 'next/headers'
import { tenantMemberships, tenants } from '@/db/schema'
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
  return <><div className="sg-eyebrow">YOUR COMMERCIAL DECISION WORKSPACE</div><h1>Decide. Act. Learn.</h1><p>Choose your business. Every recommendation should explain the evidence, the tradeoff, and when to reconsider.</p><p><Link href="/portal/security">Security and session verification</Link></p><div className="sg-room-grid sg-room-section">{memberships.some((membership) => membership.role === 'sg_operator' && membership.id === process.env.SG_OPERATOR_TENANT_ID) && <section className="sg-room-card"><h2>Growth Assessments</h2><p>Review scorecards, prepare calls, and release action plans.</p><Link href={verifiedMfa ? '/portal/assessments' : '/portal/security'}>{verifiedMfa ? 'Open assessment queue →' : 'Verify your authenticator →'}</Link></section>}{memberships.map((membership) => <section key={membership.id} className="sg-room-card"><h2>{membership.name}</h2>{(membership.role === 'sg_operator' || identity.user.twoFactorEnabled) && !verifiedMfa ? <p><Link href="/portal/security">Verify your authenticator to open this workspace →</Link></p> : <Link href={`/portal/${membership.id}`}>Open decision journal →</Link>}</section>)}</div>{memberships.length === 0 && <p>No active workspace is assigned to this account. Contact your Service Ghost operator.</p>}</>
}
