/**
 * Resend's shared onboarding domain only delivers to the account owner, so a
 * production send from it silently fails for real prospects. Refuse it.
 */
export function isSandboxSender(from: string | undefined | null): boolean {
  return /@resend\.dev\s*>?\s*$/i.test(String(from ?? '').trim())
}

export function productionSenderAllowed(from: string | undefined | null, vercelEnv = process.env.VERCEL_ENV): boolean {
  return vercelEnv !== 'production' || !isSandboxSender(from)
}
