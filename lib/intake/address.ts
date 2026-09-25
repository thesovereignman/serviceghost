import { emailDomain, isBlockedRoleAddress, isDisposableDomain, normalizeEmailAddress } from '@/lib/email/address'
import { domainHasMx } from '@/lib/email/mx'

/**
 * Address checks when a public form collects an email address
 * (docs/email/SES-RULES.md P7, violation #20): syntax, the AWS and SG
 * role-address blocklist, the disposable-domain list and an MX lookup. The
 * send guard repeats all of them at send time.
 *
 * An MX lookup that fails or times out is not an acceptance: the form keeps
 * the request, but it goes to review and no automatic email is sent to the
 * address until a person has looked at it.
 */

export const INTAKE_EMAIL_MESSAGES = {
  syntax: "That email doesn't look complete. Check it and try again.",
  role: 'Use your own inbox. Role addresses such as postmaster@ or abuse@ cannot receive the scorecard.',
  disposable: 'Use a permanent email address. Disposable inboxes cannot receive the scorecard.',
  no_mx: 'That email domain cannot receive mail. Check the address and try again.',
} as const

export type IntakeEmailProblem = keyof typeof INTAKE_EMAIL_MESSAGES

/** The synchronous checks, for form schemas. null when the address passes them. */
export function intakeEmailProblem(value: unknown): Exclude<IntakeEmailProblem, 'no_mx'> | null {
  const address = normalizeEmailAddress(value)
  if (!address) return 'syntax'
  if (isBlockedRoleAddress(address)) return 'role'
  if (isDisposableDomain(emailDomain(address))) return 'disposable'
  return null
}

export type IntakeEmailCheck =
  | { ok: true; email: string; mx: 'verified' | 'unverified' }
  | { ok: false; problem: IntakeEmailProblem; message: string }

export interface IntakeEmailDeps {
  /** Defaults to the DNS lookup; tests pass a fake. */
  resolveMx?: (domain: string) => Promise<boolean>
}

export async function checkIntakeEmail(value: unknown, deps: IntakeEmailDeps = {}): Promise<IntakeEmailCheck> {
  const problem = intakeEmailProblem(value)
  if (problem) return { ok: false, problem, message: INTAKE_EMAIL_MESSAGES[problem] }
  const email = normalizeEmailAddress(value)!
  let hasMx: boolean
  try {
    hasMx = await (deps.resolveMx ?? domainHasMx)(emailDomain(email))
  } catch {
    // Lookup failure or timeout: review, not accept.
    return { ok: true, email, mx: 'unverified' }
  }
  if (!hasMx) return { ok: false, problem: 'no_mx', message: INTAKE_EMAIL_MESSAGES.no_mx }
  return { ok: true, email, mx: 'verified' }
}
