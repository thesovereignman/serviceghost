import 'server-only'
import { leads, type Lead } from '@/db/schema'
import { captureServerEvent } from '@/lib/analytics/posthog-server'
import { isLocalAssessmentChallengeBypass, verifyAssessmentChallenge } from '@/lib/assessment/abuse'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { notifyNewLead, sendScorecardConfirmation } from '@/lib/leads/notify'
import { errorSummary } from '@/lib/log/error-summary'
import { platformDb } from '@/lib/platform/database'
import { checkIntakeEmail } from './address'
import { intakeIpOverCap, linkIntakeEvidence, recordIntakeRefusal, reserveIntakeSlot, type IntakeDecision } from './limits'
import { requestIpHash } from './request-ip'

export type LegacyCaptureResult =
  | { status: 'success'; email: string; website: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }

/** Tests replace the network and the senders; the database is real. */
export interface LegacyCaptureDeps {
  /** The request's client-IP hash; defaults to the current request's. */
  ipHash?: string | null
  resolveMx?: (domain: string) => Promise<boolean>
  verifyChallenge?: (token: unknown) => Promise<{ ok: true } | { ok: false; reason: string }>
  notify?: (lead: Lead) => Promise<void>
  confirm?: (params: { leadId: string; email: string }) => Promise<void>
  syncCrm?: (lead: Lead) => Promise<unknown>
  capture?: (email: string, event: string, properties: Record<string, unknown>) => Promise<unknown>
}

/**
 * P4: the request wording each legacy form shows, versioned. Recorded with
 * every submission (intake_attempts.wording_version) and required by the
 * guard before the owner confirmation (lib/email/store.ts, lead_form). Bump
 * the version whenever the form's promise about email changes.
 */
export const LEGACY_REQUEST_WORDING = { assessment: 'legacy-assessment-form-v1', hero: 'legacy-hero-form-v1' } as const

/**
 * main's live legacy capture (lead, staff alert, owner confirmation, sales-CRM
 * sync) with the public-form rules of docs/email/SES-RULES.md P4, P6, P7 and
 * P19. The lead is never thrown away:
 *
 * - an IP already over its daily cap costs no DNS lookup: the lead is saved
 *   with a note, and nothing is sent or synced;
 * - the address domain must publish MX; a domain without MX is refused (and
 *   counted toward the IP cap), a failed lookup keeps the lead and alerts
 *   staff but sends no owner email (review, not accept);
 * - the intake slot, the lead and the consent evidence are one transaction,
 *   so a failed insert leaves nothing behind and the retry is not mistaken
 *   for a duplicate;
 * - over the per-IP or per-recipient-domain cap: the lead is saved with a
 *   note, and nothing is sent or synced;
 * - a repeat from the same address within 24 hours keeps the lead but sends
 *   no second alert, confirmation or CRM sync;
 * - the owner confirmation also needs a passed Turnstile challenge (P6); an
 *   unverified or unavailable challenge keeps the lead, the alert and the
 *   CRM sync, and says so in the notes;
 * - if the intake counters are unavailable (for example migration 0006 not
 *   applied), the lead is still saved and staff are alerted, but no owner
 *   email is sent.
 */
export async function captureLegacyLead(params: {
  website: string; name: string; email: string; notes: string; surface: 'assessment' | 'hero'; challengeToken: unknown
}, deps: LegacyCaptureDeps = {}): Promise<LegacyCaptureResult> {
  const log = params.surface === 'hero' ? '[assessment-hero]' : '[assessment]'
  const ipHash = deps.ipHash !== undefined ? deps.ipHash : await requestIpHash()
  const notify = deps.notify ?? notifyNewLead
  const confirm = deps.confirm ?? sendScorecardConfirmation
  const syncCrm = deps.syncCrm ?? syncMarketingLeadToGhl
  const capture = deps.capture ?? captureServerEvent
  const lead = (notes: string) => ({ name: params.name, email: params.email.trim().toLowerCase(), websiteUrl: `https://${params.website}`, notes, source: 'assessment' as const })

  // P6: an IP over its daily cap is answered before any DNS work.
  let overIpCap = false
  try {
    overIpCap = await intakeIpOverCap(ipHash)
  } catch {
    // The counters are unavailable; the reservation below reports it.
  }
  if (overIpCap) {
    try {
      await platformDb().insert(leads).values(lead(`${params.notes}; over intake cap (ip_daily_cap), no alert, owner email or CRM sync`))
    } catch (err) {
      console.error(`${log} insert failed`, errorSummary(err))
      return { status: 'error', error: 'Something went wrong on our end — please try again in a minute.' }
    }
    return { status: 'success', email: params.email.trim().toLowerCase(), website: params.website }
  }

  const address = await checkIntakeEmail(params.email, { resolveMx: deps.resolveMx })
  if (!address.ok) {
    if (address.problem === 'no_mx') {
      try { await recordIntakeRefusal({ surface: 'legacy_form', ipHash, recipient: params.email }) } catch { /* counters unavailable */ }
    }
    // The hero form shows only the top-line error; the page form shows field errors.
    return { status: 'error', error: params.surface === 'hero' ? address.message : 'A couple of fields need attention.', fieldErrors: { email: [address.message] } }
  }
  const email = address.email
  const challenge: { ok: true } | { ok: false; reason: string } = deps.verifyChallenge
    ? await deps.verifyChallenge(params.challengeToken)
    : isLocalAssessmentChallengeBypass() ? { ok: true } : await verifyAssessmentChallenge(params.challengeToken)

  const noteFor = (slot: IntakeDecision | { outcome: 'unavailable' }) => {
    if (slot.outcome === 'refused') return `${params.notes}; over intake cap (${slot.reason}), no alert, owner email or CRM sync`
    if (slot.outcome === 'duplicate') return `${params.notes}; repeat request within 24 hours, no alert or owner email sent`
    const unverified = [
      address.mx === 'unverified' ? 'MX lookup failed' : null,
      slot.outcome === 'unavailable' ? 'intake limits unavailable' : null,
      challenge.ok ? null : `verification ${challenge.reason}`,
    ].filter(Boolean)
    return unverified.length ? `${params.notes}; email not verified (${unverified.join(', ')}), owner confirmation not sent` : params.notes
  }

  let slot: IntakeDecision | { outcome: 'unavailable' }
  let saved: Lead | undefined
  try {
    // One unit: the slot, the lead and the consent evidence commit together.
    ;({ slot, saved } = await platformDb().transaction(async (tx) => {
      const decision = await reserveIntakeSlot({ surface: 'legacy_form', ipHash, recipient: email, dedupeRecipient: true }, tx)
      const [row] = await tx.insert(leads).values({ ...lead(noteFor(decision)), email }).returning()
      if (decision.outcome !== 'refused') await linkIntakeEvidence(tx, decision.attemptId, row.id, LEGACY_REQUEST_WORDING[params.surface])
      return { slot: decision, saved: row }
    }))
  } catch (err) {
    // The counters (or the evidence link) failed, or the insert did. Save the
    // lead on its own: staff are alerted, the owner gets no email.
    console.error(`${log} intake limits unavailable`, errorSummary(err))
    slot = { outcome: 'unavailable' }
    try {
      ;[saved] = await platformDb().insert(leads).values({ ...lead(noteFor(slot)), email }).returning()
    } catch (insertError) {
      console.error(`${log} insert failed`, errorSummary(insertError))
      return { status: 'error', error: 'Something went wrong on our end — please try again in a minute.' }
    }
  }

  const accepted = slot.outcome === 'accepted' || slot.outcome === 'unavailable'
  if (saved && accepted) {
    // Notify Jason (internal notification). Never throws.
    await notify(saved)
    // Confirm to the person who submitted the form (SES guard, tx), only for
    // an accepted slot with a verified address and a passed challenge. The
    // template takes no submitted text (docs/email/SES-RULES.md P6).
    if (slot.outcome === 'accepted' && address.mx === 'verified' && challenge.ok) await confirm({ leadId: saved.id, email })
    // Sync to GHL sales CRM (no-op if sync disabled; never throws)
    await syncCrm(saved)
  }

  if (slot.outcome === 'accepted' || slot.outcome === 'unavailable') {
    try {
      await capture(email, 'assessment_submitted', {
        website: params.website,
        surface: params.surface,
      })
    } catch (err) {
      console.error(`${log} posthog failed`, errorSummary(err))
    }
  }

  return { status: 'success', email, website: params.website }
}

