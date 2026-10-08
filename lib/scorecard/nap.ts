/**
 * Name, Address, Phone (NAP) comparison across the places a business is listed.
 */

export interface NapRecord {
  source: string
  name: string | null
  address: string | null
  phone: string | null
}

export type NapField = 'name' | 'address' | 'phone'

export interface NapDifference {
  field: NapField
  values: Array<{ source: string; value: string }>
}

export interface NapComparison {
  /** Fields that differ between sources; only fields at least two sources list are compared */
  mismatches: number
  compared: NapField[]
  differences: NapDifference[]
}

const STREET_WORDS: Record<string, string> = {
  road: 'rd', street: 'st', avenue: 'ave', boulevard: 'blvd', drive: 'dr', lane: 'ln',
  court: 'ct', parkway: 'pkwy', highway: 'hwy', place: 'pl', circle: 'cir', suite: 'ste',
  north: 'n', south: 's', east: 'e', west: 'w', northeast: 'ne', northwest: 'nw',
  southeast: 'se', southwest: 'sw',
}

const NAME_SUFFIXES = new Set(['llc', 'inc', 'co', 'corp', 'corporation', 'ltd', 'company', 'pllc'])

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
}

export function formatPhone(phone: string): string {
  const d = normalizePhone(phone)
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : phone
}

export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(w => w && !NAME_SUFFIXES.has(w))
    .join(' ')
}

/** Street number + street name + ZIP; the suite is left out because listings often drop it */
export function normalizeAddress(address: string): string {
  const [street = ''] = address.split(',')
  const streetWords = street
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(w => STREET_WORDS[w] ?? w)
  const zip = address.match(/\b\d{5}(?:-\d{4})?\b(?!.*\b\d{5}\b)/)?.[0]?.slice(0, 5) ?? ''
  return [...streetWords, zip].filter(Boolean).join(' ')
}

const NORMALIZERS: Record<NapField, (v: string) => string> = {
  name: normalizeName,
  address: normalizeAddress,
  phone: normalizePhone,
}

export function compareNap(records: NapRecord[]): NapComparison {
  const fields: NapField[] = ['name', 'address', 'phone']
  const compared: NapField[] = []
  const differences: NapDifference[] = []

  for (const field of fields) {
    const values = records
      .filter(r => r[field] !== null && r[field] !== '')
      .map(r => ({ source: r.source, value: r[field] as string }))
    if (values.length < 2) continue
    compared.push(field)
    if (new Set(values.map(v => NORMALIZERS[field](v.value))).size > 1) {
      differences.push({ field, values })
    }
  }

  return { mismatches: differences.length, compared, differences }
}
