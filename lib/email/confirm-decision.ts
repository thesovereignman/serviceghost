import type { EmailTokenRead } from '@/lib/email/tokens'

export type ConfirmLead = {
  id: string
  email: string
  jti: string | null
  confirmedAt: Date | null
}

export type ConfirmDecision =
  | { status: 'confirm' }
  | { status: 'already' }
  | { status: 'expired' }
  | { status: 'invalid' }

/**
 * Decide what a confirm click should do.
 * An already-confirmed lead always sees the success page, including a second click.
 */
export function decideConfirm(token: EmailTokenRead, lead: ConfirmLead | null): ConfirmDecision {
  if (!token.ok) {
    if (token.reason === 'expired' && sameConfirmedLead(token.payload, lead)) return { status: 'already' }
    return token.reason === 'expired' ? { status: 'expired' } : { status: 'invalid' }
  }
  if (token.payload.purpose !== 'confirm') return { status: 'invalid' }
  if (!lead || lead.id !== token.payload.leadId) return { status: 'invalid' }
  if (lead.email.trim().toLowerCase() !== token.payload.email.trim().toLowerCase()) {
    return { status: 'invalid' }
  }
  if (lead.confirmedAt) return { status: 'already' }
  if (lead.jti !== token.payload.jti) return { status: 'invalid' }
  return { status: 'confirm' }
}

function sameConfirmedLead(payload: { leadId: string; email: string }, lead: ConfirmLead | null): boolean {
  if (!lead?.confirmedAt) return false
  return (
    lead.id === payload.leadId &&
    lead.email.trim().toLowerCase() === payload.email.trim().toLowerCase()
  )
}
