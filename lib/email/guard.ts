import { verifyEmailAddress } from '@/lib/email/verify'

export async function verifiedLeadEmail(raw: string): Promise<
  | { ok: true; email: string }
  | { ok: false; error: string; fieldErrors: { email: string[] } }
> {
  const result = await verifyEmailAddress(raw)
  if (result.ok) return { ok: true, email: result.email }
  return {
    ok: false,
    error: 'Check the email and try again.',
    fieldErrors: { email: [result.message] },
  }
}
