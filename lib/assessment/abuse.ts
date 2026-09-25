import 'server-only'
import { z } from 'zod'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { replyMailboxConfigured, senderPostalAddress } from '@/lib/email/footer'
import { emailHashSecret } from '@/lib/email/hash'
import { assessmentEventQueue } from './sweep-gate'

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const validationSchema = z.object({ success: z.literal(true), hostname: z.string(), action: z.literal('assessment'), challenge_ts: z.string().datetime() })
type Verification = { ok: true } | { ok: false; reason: 'unavailable' | 'invalid' }

/** Configuration readiness only, not proof of provider connectivity. Public
 * production intake cannot promise the owner email while delivery is disabled,
 * nor while the guard would refuse the teaser: it carries the Growth
 * Assessment CTA, so it needs SG_SENDER_POSTAL_ADDRESS (C1), and assessment
 * mail needs a Reply-To mailbox (SES_REPLY_TO, F4). Nor on a deployment that
 * may not drain the SES event queue (P8): mail is never dispatched there. */
export function isAssessmentIntakeReady(env: NodeJS.ProcessEnv = process.env) {
  if (env.SG_ASSESSMENT_INTAKE_ENABLED !== 'true') return false
  if (env.NODE_ENV !== 'production') return true
  try {
    const origin = new URL(env.SG_ASSESSMENT_PUBLIC_ORIGIN || '')
    // One allowlist (ASSESSMENT_CALENDAR_HOSTS) and one verified-calendar rule.
    return origin.protocol === 'https:' && !origin.username && !origin.password &&
      getAssessmentCalendarUrl(env) !== null && env.SG_ASSESSMENT_EMAIL_ENABLED === 'true' &&
      senderPostalAddress(env) !== null && replyMailboxConfigured(env) && emailHashSecret(env) !== null &&
      Boolean(env.SG_ASSESSMENT_TOKEN_SECRET && env.SG_ASSESSMENT_TOKEN_SECRET.length >= 32 &&
        env.SG_ASSESSMENT_TURNSTILE_SECRET_KEY && env.NEXT_PUBLIC_ASSESSMENT_TURNSTILE_SITE_KEY &&
        /^postgres(?:ql)?:\/\//.test(env.DATABASE_URL_POOLED || env.DATABASE_URL || '') &&
        // The queue must be usable here (P8: production, or the explicit test override).
        assessmentEventQueue(env).status === 'ready')
  } catch { return false }
}

/** Only an explicitly configured localhost development origin may skip the
 * external challenge, for synthetic tests. Production has no bypass. */
export function isLocalAssessmentChallengeBypass(env: NodeJS.ProcessEnv = process.env) {
  if (env.NODE_ENV === 'production' || env.SG_ASSESSMENT_TURNSTILE_SECRET_KEY) return false
  try { return ['localhost','127.0.0.1'].includes(new URL(env.SG_ASSESSMENT_PUBLIC_ORIGIN || '').hostname) }
  catch { return false }
}

/** Cloudflare's documented Siteverify contract: one server POST per submission,
 * strict hostname/action matching, 300-second token life, no untrusted IP headers.
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */
export async function verifyAssessmentChallenge(token: unknown, request: typeof fetch = fetch, env: NodeJS.ProcessEnv = process.env, now = Date.now()): Promise<Verification> {
  if (!env.SG_ASSESSMENT_TURNSTILE_SECRET_KEY) return { ok: false, reason: 'unavailable' }
  if (typeof token !== 'string' || !token.trim() || token.length > 2048) return { ok: false, reason: 'invalid' }
  let hostname: string
  try {
    const origin = new URL(env.SG_ASSESSMENT_PUBLIC_ORIGIN || '')
    if (origin.protocol !== 'https:' && !(env.NODE_ENV !== 'production' && ['localhost','127.0.0.1'].includes(origin.hostname))) return { ok: false, reason: 'unavailable' }
    hostname = origin.hostname
  } catch { return { ok: false, reason: 'unavailable' } }
  try {
    const response = await request(SITEVERIFY, { method: 'POST', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(6000),
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret: env.SG_ASSESSMENT_TURNSTILE_SECRET_KEY, response: token }) })
    if (!response.ok) return { ok: false, reason: 'unavailable' }
    const reader = response.body?.getReader()
    if (!reader) return { ok: false, reason: 'unavailable' }
    const chunks: Uint8Array[] = []
    let length = 0
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      length += chunk.value.byteLength
      if (length > 16_384) { await reader.cancel(); return { ok: false, reason: 'unavailable' } }
      chunks.push(chunk.value)
    }
    const parsed = validationSchema.safeParse(JSON.parse(Buffer.concat(chunks).toString('utf8')))
    if (!parsed.success || parsed.data.hostname !== hostname) return { ok: false, reason: 'invalid' }
    const age = now - Date.parse(parsed.data.challenge_ts)
    if (age < -30_000 || age > 300_000) return { ok: false, reason: 'invalid' }
    return { ok: true }
  } catch { return { ok: false, reason: 'unavailable' } }
}
