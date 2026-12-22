import { isIP } from 'node:net'
import { verifyEmailAddress } from '@/lib/email/verify'
import { isEmailSuppressed } from '@/lib/email/suppression'
import { assessmentPageSchema } from '@/lib/leads/assessment-schema'
import { requestGrowConfirmation } from '@/lib/leads/jason-grow-intake'
import {
  consumeFormRateLimit,
  evaluateEarlyGate,
  evaluateEmailRateLimit,
  isPreviewDeploy,
  verifyTurnstileToken,
} from '@/lib/leads/spam-gate'
import { publicBusinessOrigin } from '@/lib/scorecard/confirmed-grow-config'
import { isConfirmedGrowDeliveryConfigured } from '@/lib/scorecard/confirmed-grow'

const maxBytes = 8192
const formOrigin = 'https://jason.report'

function reply(status: number, data: Record<string, string>) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

function accepted() {
  return reply(202, { status: 'awaiting_confirmation' })
}

async function readForm(request: Request) {
  if (!request.body || Number(request.headers.get('content-length')) > maxBytes) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let bytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > maxBytes) {
        await reader.cancel()
        return null
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const form = new FormData()
  const params = new URLSearchParams(Buffer.concat(chunks).toString('utf8'))
  for (const [key, value] of params) form.append(key, value)
  return form
}

const rateLimit = (key: string, limit: number, windowMs: number) =>
  consumeFormRateLimit(key, limit, windowMs, true)

// The browser sends a simple URL-encoded POST directly to this Vercel project.
function cors(request: Request, response: Response) {
  response.headers.set('Vary', 'Origin')
  if (request.headers.get('origin') === formOrigin) response.headers.set('Access-Control-Allow-Origin', formOrigin)
  return response
}

function denied(request: Request) {
  return cors(request, reply(403, { error: 'Open the Grow scorecard on jason.report to submit a request.' }))
}

export function OPTIONS(request: Request) {
  if (request.headers.get('origin') !== formOrigin) return denied(request)
  return cors(request, new Response(null, { status: 204, headers: {
    'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type, Accept',
  } }))
}

export async function POST(request: Request) {
  if (request.headers.get('origin') !== formOrigin) return denied(request)
  return cors(request, await handleRequest(request))
}

async function handleRequest(request: Request) {
  const unavailable = () => reply(503, { error: 'Grow scorecard requests are temporarily unavailable. Please try again later.' })
  if (isPreviewDeploy() || !isConfirmedGrowDeliveryConfigured()) return unavailable()
  const production = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production'
  // In production Vercel supplies this IP. Ignore forwarded headers supplied by other proxies.
  const clientIp = production ? request.headers.get('x-vercel-forwarded-for')?.trim() : undefined
  if (production && (process.env.VERCEL !== '1' || !clientIp || !isIP(clientIp))) return unavailable()
  const secretSet = Boolean(process.env.TURNSTILE_SECRET_KEY)
  const siteKeySet = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
  if (secretSet !== siteKeySet || (production && !secretSet)) {
    return unavailable()
  }
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/x-www-form-urlencoded') {
    return reply(415, { error: 'Submit your request using the Grow scorecard form.' })
  }
  try {
    const form = await readForm(request)
    if (!form) return reply(400, { error: 'Reload the Grow scorecard form and try again.' })
    const gate = await evaluateEarlyGate(form, {
      clientIp, consumeRateLimit: rateLimit,
      verifyTurnstile: (token, ip) => verifyTurnstileToken(token, ip, 'jason.report'),
    })
    if (gate.decision === 'retry') {
      return reply(422, { error: 'Complete the verification, then submit again.', turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY! })
    }
    if (gate.decision === 'drop') {
      if (gate.reason === 'honeypot') return accepted()
      if (gate.reason === 'too_fast') {
        return reply(422, { error: 'Wait a few seconds and submit again. Reload the page if it has been open since yesterday.' })
      }
      return reply(429, { error: 'Too many requests. Please try again in 15 minutes.' })
    }
    const parsed = assessmentPageSchema.safeParse({
      website: form.get('website'),
      email: String(form.get('email') ?? '').trim(),
    })
    if (!parsed.success) {
      return reply(422, { error: parsed.error.issues[0].path[0] === 'website'
        ? 'Enter the public website address for your business.' : 'Enter a valid email address for delivery.' })
    }
    if (!publicBusinessOrigin('https://' + parsed.data.website.toLowerCase())) {
      return reply(422, { error: 'Enter the public website address for your business.' })
    }
    const email = parsed.data.email.toLowerCase()
    const emailGate = await evaluateEmailRateLimit(email, { consumeRateLimit: rateLimit })
    if (emailGate.decision !== 'continue') return reply(429, { error: 'Too many requests. Please try again in 15 minutes.' })
    const verified = await verifyEmailAddress(email, {
      isSuppressed: address => isEmailSuppressed(address, true),
      requireSuppressionCheck: true,
    })
    if (!verified.ok) {
      const error = verified.code === 'suppressed' ? 'Please use another inbox for scorecard delivery.' : verified.message
      return reply(verified.code === 'dns' ? 503 : 422, { error })
    }
    await requestGrowConfirmation(parsed.data.website.toLowerCase(), verified.email)
    return accepted()
  } catch {
    return reply(503, { error: 'We could not confirm email delivery. Check your inbox, then try again if you need a link.' })
  }
}
