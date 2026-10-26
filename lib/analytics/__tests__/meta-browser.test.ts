import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.useRealTimers()
  vi.resetModules()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('browser Meta events', () => {
  it('excludes private paths, prefill parameters, and internal hosts from PageView', async () => {
    const { isSafeMetaPage, metaPageViewTransition } = await import('@/components/analytics/MetaPixel')
    expect(isSafeMetaPage('/', '?utm_source=meta&fbclid=IwARabc123456789.opaque_token', 'serviceghost.ai')).toBe(true)
    expect(isSafeMetaPage('/book', '?email=owner%40example.com', 'serviceghost.ai')).toBe(false)
    expect(isSafeMetaPage('/scorecard/123/v3', '', 'serviceghost.ai')).toBe(false)
    expect(isSafeMetaPage('/giveaway', '', 'serviceghost.ai')).toBe(false)
    expect(isSafeMetaPage('/', '', 'preview.vercel.app')).toBe(false)
    const first = metaPageViewTransition(null, '/', true)
    expect(first).toEqual({ nextPage: '/', track: true })
    const excluded = metaPageViewTransition(first.nextPage, '/book/confirmed', false)
    expect(excluded).toEqual({ nextPage: null, track: false })
    expect(metaPageViewTransition(excluded.nextPage, '/', true).track).toBe(true)
  })

  it('tracks a confirmed UUID only after consent and strips prefill query', async () => {
    vi.stubEnv('NEXT_PUBLIC_SG_META_ENABLED', 'true')
    vi.stubEnv('NEXT_PUBLIC_SG_META_PIXEL_ID', '2243091132619968')
    const fbq = vi.fn()
    const location = { hostname: 'serviceghost.ai', pathname: '/assessment', search: '?website=example.com' }
    const replaceState = vi.fn(() => { location.search = '' })
    vi.stubGlobal('document', { cookie: 'session=abc; sg_optional_tracking=granted' })
    vi.stubGlobal('navigator', { globalPrivacyControl: false })
    vi.stubGlobal('window', { location, history: { state: null, replaceState }, fbq })
    const { trackConfirmedMetaBrowserEvent } = await import('@/components/analytics/MetaPixel')
    expect(trackConfirmedMetaBrowserEvent('Lead', '123e4567-e89b-12d3-a456-426614174000')).toBe(true)
    expect(replaceState).toHaveBeenCalled()
    expect(fbq).toHaveBeenCalledWith('trackSingle', '2243091132619968', 'Lead', {}, {
      eventID: 'sg-lead-123e4567-e89b-12d3-a456-426614174000',
    })
    expect(trackConfirmedMetaBrowserEvent('Lead', 'not-a-uuid')).toBe(false)
  })

  it('does not track when the preference is denied', async () => {
    vi.stubEnv('NEXT_PUBLIC_SG_META_ENABLED', 'true')
    vi.stubEnv('NEXT_PUBLIC_SG_META_PIXEL_ID', '2243091132619968')
    const fbq = vi.fn()
    vi.stubGlobal('document', { cookie: 'sg_optional_tracking=denied' })
    vi.stubGlobal('navigator', { globalPrivacyControl: false })
    vi.stubGlobal('window', {
      location: { hostname: 'serviceghost.ai', pathname: '/contact', search: '' },
      history: { state: null, replaceState: vi.fn() },
      fbq,
    })
    const { trackConfirmedMetaBrowserEvent } = await import('@/components/analytics/MetaPixel')
    expect(trackConfirmedMetaBrowserEvent('Contact', '123e4567-e89b-12d3-a456-426614174000')).toBe(false)
    expect(fbq).not.toHaveBeenCalled()
  })

  it('waits for the Pixel library with a bounded timeout before booking redirect', async () => {
    vi.useFakeTimers()
    const fbq = Object.assign(vi.fn(), { callMethod: undefined as undefined | (() => void) })
    vi.stubGlobal('window', { fbq, setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms) })
    const { waitForMetaBrowserDispatch } = await import('@/components/analytics/MetaPixel')
    const delivered = waitForMetaBrowserDispatch(300)
    await vi.advanceTimersByTimeAsync(100)
    fbq.callMethod = vi.fn()
    await vi.advanceTimersByTimeAsync(450)
    expect(await delivered).toBe(true)
    fbq.callMethod = undefined
    const blocked = waitForMetaBrowserDispatch(200)
    await vi.advanceTimersByTimeAsync(250)
    expect(await blocked).toBe(false)
  })
})
