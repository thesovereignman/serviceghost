import { describe, expect, it } from 'vitest'
import {
  acquisitionHomeUrl,
  shouldSkipAcquisitionRedirect,
} from '@/lib/acquisition-redirect'

describe('acquisition redirects', () => {
  it('keeps the root landing page and crawler files', () => {
    expect(shouldSkipAcquisitionRedirect('/')).toBe(true)
    expect(shouldSkipAcquisitionRedirect('/robots.txt')).toBe(true)
    expect(shouldSkipAcquisitionRedirect('/sitemap.xml')).toBe(true)
    expect(shouldSkipAcquisitionRedirect('/llms.txt')).toBe(true)
    expect(shouldSkipAcquisitionRedirect('/favicon.ico')).toBe(true)
    expect(shouldSkipAcquisitionRedirect('/_next/static/chunk.js')).toBe(true)
    expect(shouldSkipAcquisitionRedirect('/brand/logo.png')).toBe(true)
  })

  it('redirects public subpages', () => {
    expect(shouldSkipAcquisitionRedirect('/pricing')).toBe(false)
    expect(shouldSkipAcquisitionRedirect('/about')).toBe(false)
    expect(shouldSkipAcquisitionRedirect('/for/roofing')).toBe(false)
  })

  it('preserves query params on the home URL', () => {
    expect(acquisitionHomeUrl('?utm_source=test').toString()).toBe(
      'https://serviceghost.ai/?utm_source=test'
    )
  })
})
