/** US mobile/phone normalization for assessment capture. No migration. */

const US_E164 = /^\+1[2-9]\d{9}$/

/**
 * Normalize a US (or +1) phone number to E.164 (`+1XXXXXXXXXX`).
 * Returns null when the input is not a complete 10-digit US number.
 */
export function normalizeUsPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '')
  let e164: string | null = null
  if (digits.length === 10) e164 = `+1${digits}`
  else if (digits.length === 11 && digits.startsWith('1')) e164 = `+${digits}`
  if (!e164 || !US_E164.test(e164)) return null
  return e164
}

export function isUsE164(value: string): boolean {
  return US_E164.test(value)
}
