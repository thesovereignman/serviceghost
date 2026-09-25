import 'server-only'
import { randomUUID } from 'node:crypto'
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api'
import { and, eq, gt, sql } from 'drizzle-orm'
import { platformMfaGrants, platformRateLimits, platformSessions, platformTwoFactors, platformUsers } from '@/db/schema'
import { platformDb } from './database'

const verificationPaths = new Set(['/two-factor/verify-totp', '/two-factor/verify-backup-code'])
const protectedPaths = new Set(['/two-factor/enable', '/two-factor/disable', '/two-factor/get-totp-uri', '/two-factor/generate-backup-codes', '/two-factor/view-backup-codes'])
const assuranceMs = 30 * 60 * 1000

export async function hasSessionMfa(sessionId: string, userId: string, connection: Pick<ReturnType<typeof platformDb>, 'select'> = platformDb()) {
  const [grant] = await connection.select({ id: platformMfaGrants.sessionId }).from(platformMfaGrants)
    .innerJoin(platformTwoFactors, and(eq(platformTwoFactors.id, platformMfaGrants.factorId), eq(platformTwoFactors.userId, platformMfaGrants.userId)))
    .innerJoin(platformUsers, eq(platformUsers.id, platformMfaGrants.userId))
    .innerJoin(platformSessions, and(eq(platformSessions.id, platformMfaGrants.sessionId), eq(platformSessions.userId, platformMfaGrants.userId)))
    .where(and(eq(platformMfaGrants.sessionId, sessionId), eq(platformMfaGrants.userId, userId),
      eq(platformUsers.twoFactorEnabled, true), eq(platformTwoFactors.verified, true),
      gt(platformMfaGrants.expiresAt, new Date()), gt(platformSessions.expiresAt, new Date())))
  return Boolean(grant)
}

export const mfaBefore = createAuthMiddleware(async (ctx) => {
  if (!verificationPaths.has(ctx.path) && !protectedPaths.has(ctx.path)) return
  const identity = await getSessionFromCtx(ctx)
  if (!identity?.session || !identity.user.emailVerified) throw new APIError('UNAUTHORIZED', { message: 'Sign in before verifying your authenticator' })
  if (verificationPaths.has(ctx.path)) {
    // Per-account attempt budget supplements the library's per-IP rate limit.
    // Its native account lockout applies to sign-in challenges, not step-up of
    // an already authenticated magic-link session.
    const now = Date.now()
    const cutoff = now - 15 * 60 * 1000
    const [attempt] = await platformDb().insert(platformRateLimits).values({
      id: randomUUID(), key: `sg-mfa-account:${identity.user.id}`, count: 1, lastRequest: now,
    }).onConflictDoUpdate({ target: platformRateLimits.key, set: {
      count: sql`case when ${platformRateLimits.lastRequest} < ${cutoff} then 1 else ${platformRateLimits.count} + 1 end`,
      lastRequest: sql`case when ${platformRateLimits.lastRequest} < ${cutoff} then ${now} else ${platformRateLimits.lastRequest} end`,
    } }).returning({ count: platformRateLimits.count })
    if (attempt.count > 8) throw new APIError('TOO_MANY_REQUESTS', { message: 'Authenticator attempts exceeded. Retry after 15 minutes.' })
    return
  }
  const [factor] = await platformDb().select({ verified: platformTwoFactors.verified }).from(platformTwoFactors).where(eq(platformTwoFactors.userId, identity.user.id))
  const [user] = await platformDb().select({ enabled: platformUsers.twoFactorEnabled }).from(platformUsers).where(eq(platformUsers.id, identity.user.id))
  // A mailbox-only session must not reveal/reset an existing factor, or mint
  // recovery codes, then use the replacement to bypass step-up.
  if ((factor?.verified || user?.enabled) && !(await hasSessionMfa(identity.session.id, identity.user.id))) {
    throw new APIError('FORBIDDEN', { message: 'Verify your existing authenticator before changing security settings' })
  }
})

export const mfaAfter = createAuthMiddleware(async (ctx) => {
  if (!verificationPaths.has(ctx.path)) return
  const result = ctx.context.returned
  if (!result || typeof result !== 'object' || !('token' in result) || typeof result.token !== 'string') return
  // Initial enrollment rotates the session. Bind to that replacement, never
  // the deleted pre-enrollment session or a reusable device-trust cookie.
  const identity = ctx.context.newSession ?? ctx.context.session
  if (!identity?.session) return
  await platformDb().transaction(async (tx) => {
    const [factor] = await tx.select({ id: platformTwoFactors.id }).from(platformTwoFactors)
      .innerJoin(platformUsers, eq(platformUsers.id, platformTwoFactors.userId))
      .where(and(eq(platformTwoFactors.userId, identity.user.id), eq(platformTwoFactors.verified, true), eq(platformUsers.twoFactorEnabled, true)))
      .for('share', { of: platformTwoFactors })
    if (!factor) return
    const now = new Date()
    const expiresAt = new Date(Math.min(now.getTime() + assuranceMs, new Date(identity.session.expiresAt).getTime()))
    await tx.insert(platformMfaGrants).values({ sessionId: identity.session.id, userId: identity.user.id, factorId: factor.id, verifiedAt: now, expiresAt })
      .onConflictDoUpdate({ target: platformMfaGrants.sessionId, set: { factorId: factor.id, verifiedAt: now, expiresAt } })
    await tx.delete(platformRateLimits).where(eq(platformRateLimits.key, `sg-mfa-account:${identity.user.id}`))
  })
})
