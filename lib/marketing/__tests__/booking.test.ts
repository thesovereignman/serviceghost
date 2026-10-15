import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  BOOKING_PREFILL_KEYS,
  buildBookingRedirectUrl,
  launchCallEmbedUrlWithPrefill,
  readBookingPrefill,
} from '../booking'

describe('buildBookingRedirectUrl', () => {
  it('uses PR 81 query keys: first_name, email, phone, trade', () => {
    const url = buildBookingRedirectUrl({
      name: 'Mike Rivera',
      email: 'mike@marinosplumbing.com',
      phone: '+15125550148',
      trade: 'Plumbing',
      website: 'marinosplumbing.com',
    })
    const u = new URL(url, 'https://serviceghost.ai')
    expect(u.pathname).toBe('/book')
    expect(u.searchParams.get(BOOKING_PREFILL_KEYS.firstName)).toBe('Mike')
    expect(u.searchParams.get(BOOKING_PREFILL_KEYS.email)).toBe('mike@marinosplumbing.com')
    expect(u.searchParams.get(BOOKING_PREFILL_KEYS.phone)).toBe('+15125550148')
    expect(u.searchParams.get(BOOKING_PREFILL_KEYS.trade)).toBe('Plumbing')
    expect(u.searchParams.get(BOOKING_PREFILL_KEYS.website)).toBe('marinosplumbing.com')
  })
})

describe('readBookingPrefill + embed', () => {
  it('reads the same keys back and copies them onto the calendar URL', () => {
    const prefill = readBookingPrefill({
      first_name: 'Mike',
      email: 'mike@marinosplumbing.com',
      phone: '+15125550148',
      trade: 'Plumbing',
    })
    expect(prefill.firstName).toBe('Mike')
    const embed = launchCallEmbedUrlWithPrefill(prefill, 'https://api.leadconnectorhq.com/widget/booking/test')
    const u = new URL(embed)
    expect(u.searchParams.get('embed')).toBe('true')
    expect(u.searchParams.get('first_name')).toBe('Mike')
    expect(u.searchParams.get('trade')).toBe('Plumbing')
  })
})

describe('/book public fallback', () => {
  it('does not link visitors to api.leadconnectorhq.com', () => {
    const src = readFileSync(join(process.cwd(), 'components/daylight/booking-embed.tsx'), 'utf8')
    expect(src).not.toMatch(/LAUNCH_CALL_URL/)
    expect(src).not.toMatch(/leadconnectorhq/)
    expect(src).not.toMatch(/Open booking calendar/)
  })
})
