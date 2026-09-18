import 'server-only'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { magicLink, twoFactor } from 'better-auth/plugins'
import { and, eq, isNull } from 'drizzle-orm'
import { platformAccounts, platformRateLimits, platformSessions, platformTwoFactors, platformUsers, platformVerifications, tenantMemberships } from '@/db/schema'
import { platformDb } from './database'
import { mfaBefore, mfaAfter } from './mfa'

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
          const apiKey = process.env.RESEND_API_KEY
          const from = process.env.SG_AUTH_EMAIL_FROM
          if (!apiKey || !from) throw new Error('Platform sign-in email is not configured')
          const result = await fetch('https://api.resend.com/emails', {
            method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ from, to: [email], subject: 'Sign in to Service Ghost',
              text: `Your private Service Ghost sign-in link expires in 15 minutes and can be used once.\n\n${loginURL}\n\nIf you did not request this, ignore this email.` }),
            signal: AbortSignal.timeout(10000),
          })
          // Never log the provider body, recipient, URL or token.
          if (!result.ok) throw new Error('Sign-in email could not be delivered')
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
