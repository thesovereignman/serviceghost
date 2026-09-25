import 'server-only'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { magicLink, twoFactor } from 'better-auth/plugins'
import { and, eq, isNull } from 'drizzle-orm'
import { platformAccounts, platformRateLimits, platformSessions, platformTwoFactors, platformUsers, platformVerifications, tenantMemberships } from '@/db/schema'
import { platformDb } from './database'
import { mfaBefore, mfaAfter } from './mfa'

/**
 * Sign-in email delivery through the SES guard (campaign sg-platform-auth,
 * stream tx, sg-tx, tenant service-ghost), with no Resend fallback
 * (docs/email/SES-RULES.md §3 row 11). The guard checks the invited member,
 * suppression and caps again and records the send. The email modules are
 * loaded only when a link is actually sent. Integration tests replace `send`
 * so no message leaves the process.
 */
export const signInMail = {
  async send(message: { to: string; userId: string; loginUrl: string }): Promise<void> {
    const [{ sendGuardedEmail }, { campaignSubject }, { emailFooter, siteOrigin }] = await Promise.all([
      import('@/lib/email/guard'), import('@/lib/email/campaigns'), import('@/lib/email/footer'),
    ])
    const footer = emailFooter({ origin: siteOrigin() })
    const result = await sendGuardedEmail({
      campaignId: 'sg-platform-auth', kind: 'sign_in', to: message.to, objectId: message.userId,
      subject: campaignSubject('sg-platform-auth', 'sign_in'),
      text: `Your private Service Ghost sign-in link expires in 15 minutes and can be used once.\n\n${message.loginUrl}\n\nIf you did not request this, ignore this email.${footer.text}`,
    })
    if (!result.ok) throw new Error(result.reason)
  },
}

export function platformEnabled() {
  return process.env.SG_PLATFORM_ENABLED === 'true'
}

function createPlatformAuth() {
  const secret = process.env.SG_AUTH_SECRET
  const baseURL = process.env.SG_PLATFORM_URL
  if (!secret || secret.length < 32 || !baseURL) throw new Error('Platform identity is not configured')
  const url = new URL(baseURL)
  if (url.pathname !== '/' || url.search || url.hash || url.username || url.password ||
    (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === 'localhost' && process.env.NODE_ENV !== 'production'))) {
    throw new Error('Platform URL must be a trusted HTTPS origin (localhost allowed in development)')
  }

  return betterAuth({
    appName: 'Service Ghost', secret, baseURL: url.origin,
    basePath: '/api/platform-auth', trustedOrigins: [url.origin],
    database: drizzleAdapter(platformDb(), { provider: 'pg', schema: {
      user: platformUsers, session: platformSessions, account: platformAccounts,
      verification: platformVerifications, twoFactor: platformTwoFactors, rateLimit: platformRateLimits,
    } }),
    emailAndPassword: { enabled: false },
    session: { expiresIn: 60 * 60 * 12, updateAge: 60 * 60, cookieCache: { enabled: false } },
    rateLimit: { enabled: true, storage: 'database', window: 60, max: 30 },
    advanced: { cookiePrefix: 'sg-platform', useSecureCookies: url.protocol === 'https:' },
    hooks: { before: mfaBefore, after: mfaAfter },
    plugins: [
      magicLink({
        disableSignUp: true, expiresIn: 15 * 60, storeToken: 'hashed',
        rateLimit: { window: 60, max: 3 },
        async sendMagicLink({ email, url: loginURL }) {
          // Return indistinguishable success for uninvited accounts. Membership
          // is checked again on every data operation, including existing sessions.
          const [invited] = await platformDb().select({ id: platformUsers.id })
            .from(platformUsers).innerJoin(tenantMemberships, eq(tenantMemberships.userId, platformUsers.id))
            .where(and(eq(platformUsers.email, email.toLowerCase()), isNull(tenantMemberships.revokedAt))).limit(1)
          if (!invited) return
          try {
            await signInMail.send({ to: email, userId: invited.id, loginUrl: loginURL })
          } catch (error) {
            // Same answer as for an uninvited address: a refusal (for example
            // the one-per-minute cooldown) or an SES error must not tell a
            // caller that the address belongs to a member. Log only the
            // guard's reason code; never the provider body, recipient, URL or token.
            const reason = error instanceof Error && /^[a-z_]{1,64}$/.test(error.message) ? error.message : 'error'
            console.error(`[platform-auth] sign-in email not sent (${reason})`)
          }
        },
      }),
      twoFactor({ issuer: 'Service Ghost', allowPasswordless: true }),
    ],
  })
}

let instance: ReturnType<typeof createPlatformAuth> | undefined
export function platformAuth() {
  if (!platformEnabled()) throw new Error('Private platform is not enabled')
  return instance ??= createPlatformAuth()
}
