import 'server-only'
import { normalizeEmailAddress } from '@/lib/email/address'
import { errorSummary } from '@/lib/log/error-summary'
import { reserveIntakeSlot, type IntakeSurface } from './limits'
import { requestIpHash } from './request-ip'

/**
 * The public lead forms other than the scorecard (contact, waitlist,
 * redesign, roof estimate) create a lead and alert staff on every
 * submission. They share the per-IP and per-recipient-domain intake caps
 * (lib/intake/limits.ts, docs/email/SES-RULES.md P6) so a script cannot use
 * them to flood staff alerts:
 *
 * - accepted: save the lead, alert staff, sync the CRM as before;
 * - over_cap: still save the lead (a shared office IP must not lose one),
 *   but no staff alert and no CRM sync; the note says why;
 * - unavailable: the counters could not be read (for example migration 0006
 *   not applied); save the lead and alert staff, so no lead is lost.
 */
export type LeadFormIntake = { outcome: 'accepted' | 'unavailable' } | { outcome: 'over_cap'; reason: string }

export async function leadFormIntake(surface: Exclude<IntakeSurface, 'legacy_form' | 'assessment'>, email: string, log: string): Promise<LeadFormIntake> {
  const recipient = normalizeEmailAddress(email)
  // An address the guard could never mail anyway: keep the lead, skip the alert.
  if (!recipient) return { outcome: 'over_cap', reason: 'unusable_address' }
  try {
    const slot = await reserveIntakeSlot({ surface, ipHash: await requestIpHash(), recipient, dedupeRecipient: false })
    return slot.outcome === 'refused' ? { outcome: 'over_cap', reason: slot.reason } : { outcome: 'accepted' }
  } catch (error) {
    console.error(`${log} intake limits unavailable`, errorSummary(error))
    return { outcome: 'unavailable' }
  }
}

/** The note appended to a lead saved over the intake cap. */
export function overCapNote(intake: LeadFormIntake): string | null {
  return intake.outcome === 'over_cap' ? `over intake cap (${intake.reason}); no staff alert, no CRM sync` : null
}
