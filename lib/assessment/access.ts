import 'server-only'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { withTenant } from '@/lib/platform/access'
import { replyMailboxConfigured } from '@/lib/email/footer'

export function assessmentToken(caseId: string, purpose: 'result' | 'preview' | 'consent' | 'unsubscribe') {
  const secret = process.env.SG_ASSESSMENT_TOKEN_SECRET
  if (!secret || secret.length < 32) throw new Error('Assessment links are not configured')
  return createHmac('sha256', secret).update(`assessment-v1:${purpose}:${caseId}`).digest('base64url')
}

export function tokenHash(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  return createHash('sha256').update(token).digest('hex')
}

export function assessmentOrigin() {
  const origin = new URL(process.env.SG_ASSESSMENT_PUBLIC_ORIGIN || process.env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai')
  if (origin.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && origin.hostname === 'localhost')) {
    throw new Error('Assessment origin must use HTTPS')
  }
  return origin.origin
}

export function assessmentLinks(caseId: string) {
  const origin = assessmentOrigin()
  return {
    resultUrl: `${origin}/assessment/result/${assessmentToken(caseId, 'result')}`,
    previewUrl: `${origin}/assessment/result/${assessmentToken(caseId, 'preview')}`,
    consentUrl: `${origin}/assessment/confirm/${assessmentToken(caseId, 'consent')}`,
    unsubscribeUrl: `${origin}/assessment/unsubscribe/${assessmentToken(caseId, 'unsubscribe')}`,
  }
}

export function isAssessmentWorkerAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || secret.length < 16) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(request.headers.get('authorization') || '')
  return expected.length === received.length && timingSafeEqual(expected, received)
}

export async function withAssessmentOperator<T>(work: Parameters<typeof withTenant<T>>[1]): Promise<T> {
  const tenantId = process.env.SG_OPERATOR_TENANT_ID
  if (!tenantId || !/^[0-9a-f-]{36}$/i.test(tenantId)) throw new Error('Assessment operator access is not configured')
  return withTenant(tenantId, (tx, actor) => {
    if (actor.role !== 'sg_operator') throw new Error('Assessment operator access required')
    return work(tx, actor)
  })
}

/** Bearer-authorized POSTs are still same-origin. No state changes on GET. */
export function isSameOriginAssessmentPost(request: Request) {
  const origin = request.headers.get('origin')
  return Boolean(origin && origin === assessmentOrigin())
}

/**
 * A reply stops reminders only when replies reach a mailbox (SES_REPLY_TO)
 * and the signed receipt bridge is configured (CONFIGURATION.md step 6).
 * Until then, copy says reminders stop when the owner books or unsubscribes.
 */
export function remindersStopOnReply(env: NodeJS.ProcessEnv = process.env) {
  return replyMailboxConfigured(env) && (env.SG_ASSESSMENT_REPLY_WEBHOOK_SECRET?.length ?? 0) >= 32
}
