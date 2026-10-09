import { leadAliasId } from '@/lib/analytics/events'
import { trackServer } from '@/lib/analytics/posthog-server'
import { sendScorecardReadyEmail } from '@/lib/leads/notify'
import { followupDryRunReason, shouldExecuteFollowup } from './enabled'
import { normalizeClosingVariant } from './variant'
import type { ClosingVariant } from './copy'

export const CLOSING_WEBHOOK_EVENTS = ['booked', 'showed', 'no_show', 'won', 'lost'] as const
export type ClosingWebhookEvent = (typeof CLOSING_WEBHOOK_EVENTS)[number]

export type ClosingWebhookPayload = {
  type?: unknown
  event?: unknown
  eventType?: unknown
  status?: unknown
  appointment?: Record<string, unknown> | null
  opportunity?: Record<string, unknown> | null
  contact?: Record<string, unknown> | null
  email?: unknown
  name?: unknown
  lead_id?: unknown
  prospect_id?: unknown
  variant?: unknown
  customData?: Record<string, unknown> | null
}

export type FollowupAction = 'full_report_email' | 'setter_task'

export function classifyClosingWebhookEvent(payload: ClosingWebhookPayload): ClosingWebhookEvent | null {
  const tokens = [
    payload.type,
    payload.event,
    payload.eventType,
    payload.status,
    payload.appointment?.appointmentStatus,
    payload.appointment?.status,
    payload.opportunity?.status,
    payload.opportunity?.pipelineStage,
    payload.customData?.type,
    payload.customData?.event,
  ]
    .filter((v) => typeof v === 'string')
    .map((v) => String(v).toLowerCase().replace(/[\s-]+/g, '_'))

  const has = (re: RegExp) => tokens.some((t) => re.test(t))

  if (has(/no_?show/)) return 'no_show'
  if (has(/closed_?won|^won$/)) return 'won'
  if (has(/closed_?lost|^lost$|abandoned/)) return 'lost'
  if (has(/showed|show/)) return 'showed'
  if (has(/appointmentcreate|booked|confirmed|appointment_booked/)) return 'booked'
  return null
}

export function extractWebhookContact(payload: ClosingWebhookPayload): {
  email?: string
  name?: string
  contactId?: string
  leadId?: string
  prospectId?: string
  variant: ClosingVariant
} {
  const contact = payload.contact ?? {}
  const email =
    (typeof payload.email === 'string' && payload.email) ||
    (typeof contact.email === 'string' && contact.email) ||
    undefined
  const name =
    (typeof payload.name === 'string' && payload.name) ||
    (typeof contact.name === 'string' && contact.name) ||
    (typeof contact.firstName === 'string' && contact.firstName) ||
    undefined
  const contactId = typeof contact.id === 'string' ? contact.id : undefined
  const leadId =
    (typeof payload.lead_id === 'string' && payload.lead_id) ||
    (typeof contact.lead_id === 'string' && contact.lead_id) ||
    undefined
  const prospectId =
    (typeof payload.prospect_id === 'string' && payload.prospect_id) || leadId
  return {
    email,
    name,
    contactId,
    leadId,
    prospectId,
    variant: normalizeClosingVariant(payload.variant),
  }
}

export function dryRunLog(action: FollowupAction, reason: string): void {
  console.log('[closing-webhook] dry-run', { action, reason })
}

export async function fireClosingServerEvent(
  event: 'booked' | 'won',
  contact: ReturnType<typeof extractWebhookContact>
): Promise<void> {
  const name = event === 'booked' ? 'call_booked' : 'closed_won'
  const distinctId = contact.leadId
    ? leadAliasId(contact.leadId)
    : contact.email
      ? contact.email.trim().toLowerCase()
      : 'anonymous'
  try {
    await trackServer(distinctId, name, {
      variant: contact.variant,
      lead_id: contact.leadId ?? '',
      prospect_id: contact.prospectId ?? contact.leadId ?? '',
      placement: 'ghl_webhook',
    })
  } catch (err) {
    console.error('[closing-webhook] analytics failed', {
      event: name,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }
}

export async function runFollowup(input: {
  event: ClosingWebhookEvent
  name?: string
  email?: string
  leadId?: string
  prospectId?: string
  contactId?: string
  createTask: (args: {
    contactId: string
    title: string
    assignedTo?: string
  }) => Promise<unknown>
}): Promise<{ executed: boolean; reason?: string; actions: FollowupAction[] }> {
  const actions: FollowupAction[] = []
  if (input.event !== 'no_show' && input.event !== 'lost') {
    return { executed: false, reason: 'event_has_no_followup', actions }
  }

  const reason = followupDryRunReason()
  if (reason) {
    dryRunLog('full_report_email', reason)
    dryRunLog('setter_task', reason)
    return { executed: false, reason, actions: ['full_report_email', 'setter_task'] }
  }

  if (!shouldExecuteFollowup()) {
    dryRunLog('full_report_email', 'gate_failed')
    dryRunLog('setter_task', 'gate_failed')
    return { executed: false, reason: 'gate_failed', actions: ['full_report_email', 'setter_task'] }
  }

  if (input.email && (input.leadId || input.prospectId)) {
    actions.push('full_report_email')
    await sendScorecardReadyEmail({
      email: input.email,
      name: input.name || 'there',
      prospectId: input.prospectId || input.leadId || '',
    })
  } else {
    dryRunLog('full_report_email', 'missing_recipient')
  }

  const setter = process.env.GHL_SETTER_USER_ID
  if (input.contactId && setter) {
    actions.push('setter_task')
    const who = input.name || 'lead'
    await input.createTask({
      contactId: input.contactId,
      title: `Setter call: ${who}`,
      assignedTo: setter,
    })
  } else {
    dryRunLog('setter_task', input.contactId ? 'missing_setter_user' : 'missing_contact')
  }

  return { executed: true, actions }
}
