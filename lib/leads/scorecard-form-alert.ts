/**
 * Internal fire-and-forget webhook after a Job Leak Assessment save.
 * Missing SCORECARD_FORM_ALERT_WEBHOOK_URL skips quietly. Errors are logged
 * and never thrown — this must not break or slow the form.
 */

export const SCORECARD_FORM_ALERT_TIMEOUT_MS = 3000
export const SCORECARD_FORM_ALERT_TIME_ZONE = 'America/Los_Angeles'

export type ScorecardFormAlertPayload = {
  name: string
  email: string
  company: string
  filledAt: string
  rowId: string | null
}

export type ScorecardFormAlertInput = {
  name: string
  email: string
  company?: string | null
  filledAt?: Date
  rowId?: string | null
}

export type ScorecardFormAlertSender = (
  url: string,
  init: RequestInit
) => Promise<Pick<Response, 'ok' | 'status'>>

export type ScorecardFormAlertDeps = {
  webhookUrl?: string | null
  secret?: string | null
  fetchImpl?: ScorecardFormAlertSender
  timeoutMs?: number
  now?: Date
}

function readEnv(name: string): string | undefined {
  const value = process.env[name]
  return value && value.trim() !== '' ? value : undefined
}

export function formatFilledAt(date: Date): string {
  const iso = date.toISOString()
  const local = new Intl.DateTimeFormat('en-US', {
    timeZone: SCORECARD_FORM_ALERT_TIME_ZONE,
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZoneName: 'short',
  }).format(date)
  return `${iso} (${local} ${SCORECARD_FORM_ALERT_TIME_ZONE})`
}

export function buildScorecardFormAlertPayload(
  input: ScorecardFormAlertInput,
  now = new Date()
): ScorecardFormAlertPayload {
  const filledAt = input.filledAt instanceof Date && !Number.isNaN(input.filledAt.getTime())
    ? input.filledAt
    : now
  return {
    name: input.name,
    email: input.email,
    company: input.company ?? '',
    filledAt: formatFilledAt(filledAt),
    rowId: input.rowId ?? null,
  }
}

function resolveWebhookUrl(deps?: ScorecardFormAlertDeps): string | undefined {
  if (deps && 'webhookUrl' in deps) {
    const override = deps.webhookUrl
    return override && override.trim() !== '' ? override : undefined
  }
  return readEnv('SCORECARD_FORM_ALERT_WEBHOOK_URL')
}

function resolveSecret(deps?: ScorecardFormAlertDeps): string | undefined {
  if (deps && 'secret' in deps) {
    const override = deps.secret
    return override && override.trim() !== '' ? override : undefined
  }
  return readEnv('SCORECARD_FORM_ALERT_SECRET')
}

/**
 * POST the alert JSON. Never throws. Returns whether a request was attempted.
 */
export async function sendScorecardFormAlert(
  input: ScorecardFormAlertInput,
  deps: ScorecardFormAlertDeps = {}
): Promise<'sent' | 'skipped' | 'failed'> {
  const url = resolveWebhookUrl(deps)
  if (!url) return 'skipped'

  const payload = buildScorecardFormAlertPayload(input, deps.now)
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  const secret = resolveSecret(deps)
  if (secret) {
    // Stored value only — do not add Bearer or any other prefix.
    headers.Authorization = secret
  }

  const timeoutMs = deps.timeoutMs ?? SCORECARD_FORM_ALERT_TIMEOUT_MS
  const fetchImpl = deps.fetchImpl ?? fetch
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    if (!res.ok) {
      console.error('[scorecard-form-alert] webhook responded', res.status)
      return 'failed'
    }
    return 'sent'
  } catch (err) {
    console.error('[scorecard-form-alert] webhook failed', err)
    return 'failed'
  } finally {
    clearTimeout(timer)
  }
}
