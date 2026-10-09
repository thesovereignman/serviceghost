import { describe, expect, it } from 'vitest'
import { gasparBookUrl, launchCallEmbedUrlWithPrefill } from '../booking'
import { launchCallEmbedUrl } from '@/lib/marketing/urls'

const BASE = 'https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi'

describe('booking prefill', () => {
  it('keeps the embed URL byte-identical when there is no prefill', () => {
    expect(launchCallEmbedUrlWithPrefill(BASE, {})).toBe(launchCallEmbedUrl(BASE))
  })

  it('adds GHL query params only when values exist', () => {
    const url = launchCallEmbedUrlWithPrefill(BASE, {
      name: 'Pat Roof',
      email: 'pat@example.com',
      phone: '5551234567',
    })
    const parsed = new URL(url)
    expect(parsed.searchParams.get('embed')).toBe('true')
    expect(parsed.searchParams.get('first_name')).toBe('Pat')
    expect(parsed.searchParams.get('last_name')).toBe('Roof')
    expect(parsed.searchParams.get('email')).toBe('pat@example.com')
    expect(parsed.searchParams.get('phone')).toBe('5551234567')
  })

  it('builds /book with prefill and without origin by default', () => {
    expect(gasparBookUrl()).toBe('/book')
    expect(gasparBookUrl({ name: 'Pat Roof', email: 'pat@example.com' })).toBe(
      '/book?first_name=Pat&last_name=Roof&name=Pat+Roof&email=pat%40example.com'
    )
    expect(gasparBookUrl({ email: 'a@b.co' }, 'https://serviceghost.ai')).toBe(
      'https://serviceghost.ai/book?email=a%40b.co'
    )
  })
})
