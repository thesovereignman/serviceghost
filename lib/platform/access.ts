import 'server-only'
import { headers } from 'next/headers'
import { and, eq, isNull } from 'drizzle-orm'
import { tenantMemberships, tenants } from '@/db/schema'
import { platformAuth } from './auth'
import { platformDb } from './database'
import { DecisionError } from './decisions'
import { hasSessionMfa } from './mfa'

export async function platformIdentity() {
  const session = await platformAuth().api.getSession({ headers: await headers() })
  if (!session || !session.user.emailVerified) throw new DecisionError('forbidden', 'Sign in to your invited account')
  return session
}

type Transaction = Parameters<Parameters<ReturnType<typeof platformDb>['transaction']>[0]>[0]

/** Never take actor IDs or roles from a browser. Recheck membership in the
 * transaction that reads/writes private data; locking prevents a revoke racing
 * a mutation. Platform sessions never accept the legacy shared password cookie.
 */
export async function withTenant<T>(tenantId: string, work: (tx: Transaction, actor: { userId: string; role: 'owner' | 'member' | 'sg_operator' }) => Promise<T>) {
  const identity = await platformIdentity()
  return platformDb().transaction(async (tx) => {
    const [membership] = await tx.select({ role: tenantMemberships.role, status: tenants.status })
      .from(tenantMemberships).innerJoin(tenants, eq(tenants.id, tenantMemberships.tenantId))
      .where(and(eq(tenantMemberships.tenantId, tenantId), eq(tenantMemberships.userId, identity.user.id), isNull(tenantMemberships.revokedAt)))
      .for('share', { of: tenantMemberships })
    if (!membership || membership.status === 'archived') throw new DecisionError('not_found', 'Workspace not available')
    if ((membership.role === 'sg_operator' || identity.user.twoFactorEnabled) && !(await hasSessionMfa(identity.session.id, identity.user.id, tx))) {
      throw new DecisionError('forbidden', 'Verify this session with your authenticator in Security before accessing customer workspaces')
    }
    return work(tx, { userId: identity.user.id, role: membership.role })
  })
}
