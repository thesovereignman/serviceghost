'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import {
  browserOptionalTrackingConsent,
  browserHasGlobalPrivacyControl,
  setOptionalTrackingConsent,
  type OptionalTrackingConsent,
} from '@/lib/analytics/consent'
import { isInternalPath } from '@/lib/analytics/internal'

export function useOptionalTrackingConsent(): OptionalTrackingConsent | 'unread' {
  const [consent, setConsent] = useState<OptionalTrackingConsent | 'unread'>('unread')

  useEffect(() => {
    const refresh = () => setConsent(browserOptionalTrackingConsent())
    refresh()
    window.addEventListener('sg:optional-tracking-changed', refresh)
    return () => window.removeEventListener('sg:optional-tracking-changed', refresh)
  }, [])

  return consent
}

export function TrackingConsentBanner() {
  const pathname = usePathname()
  const consent = useOptionalTrackingConsent()
  const [assessmentSlot, setAssessmentSlot] = useState<HTMLElement | null>(null)
  // Wait until the visitor scrolls past the first screen, so the banner never
  // sits on top of the hero CTA. Optional trackers stay off until consent either way.
  const [pastHero, setPastHero] = useState(false)
  // Once the footer is on screen the banner drops into the page flow below it,
  // so it never covers the footer. While it floats, its height is published as
  // --sg-consent-h so phone sticky bars can sit above it instead of under it.
  const [atFooter, setAtFooter] = useState(false)
  // While the floating banner would sit on top of an in-page button or link, it
  // slides out of the way. It comes back as soon as the visitor scrolls on, so
  // the choice is still offered but never covers a call to action.
  const [covering, setCovering] = useState(false)
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const check = () => {
      const foot = document.querySelector('footer')
      setAtFooter(!!foot && foot.getBoundingClientRect().top < window.innerHeight)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || atFooter || !pastHero) {
      setCovering(false)
      return
    }
    let frame = 0
    const measure = () => {
      frame = 0
      const box = el.getBoundingClientRect()
      const height = el.offsetHeight
      const top = window.innerHeight - 12 - height
      const left = box.left
      const right = box.right
      const controls = document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary')
      let hit = false
      for (const control of Array.from(controls)) {
        if (el.contains(control) || control.closest('[class*="sticky"], [class*="Sticky"], [aria-hidden="true"]')) continue
        const r = control.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) continue
        if (typeof control.checkVisibility === 'function' && !control.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
        if (r.bottom > top - 8 && r.top < window.innerHeight && r.right > left && r.left < right) {
          hit = true
          break
        }
      }
      setCovering(hit)
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [atFooter, pastHero, pathname, consent])

  useEffect(() => {
    const root = document.documentElement
    const el = ref.current
    if (!el || atFooter || covering) {
      root.style.removeProperty('--sg-consent-h')
      return
    }
    const publish = () => root.style.setProperty('--sg-consent-h', `${el.offsetHeight + 12}px`)
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty('--sg-consent-h')
    }
  }, [atFooter, covering, pastHero, pathname, consent])

  useEffect(() => {
    if (pastHero) return
    const check = () => {
      const tall = document.documentElement.scrollHeight > window.innerHeight * 1.4
      if (!tall || window.scrollY > window.innerHeight * 0.6) setPastHero(true)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [pastHero])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setAssessmentSlot(pathname === '/assessment' ? document.getElementById('assessment-consent-slot') : null)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [pathname])

  if (consent !== null || isInternalPath(pathname || '/')) return null

  const onAssessment = pathname === '/assessment'
  if (onAssessment && !assessmentSlot) return null
  if (!onAssessment && !pastHero) return null

  const banner = (
    <aside
      ref={ref}
      aria-label="Optional tracking preference"
      style={{
        ...(onAssessment
          ? { position: 'static' as const, width: '100%', margin: '16px 0 0' }
          : atFooter
          ? { position: 'static' as const, maxWidth: 760, margin: '12px auto' }
          : {
              position: 'fixed' as const, bottom: 12, left: 12, right: 12, zIndex: 1000, maxWidth: 760, margin: '0 auto',
              transition: 'transform 160ms ease, opacity 160ms ease, visibility 0s linear 160ms',
              ...(covering
                ? { transform: 'translateY(calc(100% + 24px))', opacity: 0, visibility: 'hidden' as const }
                : { transform: 'none', opacity: 1, visibility: 'visible' as const, transitionDelay: '0s' }),
            }),
        padding: '12px 14px', background: '#F5F0E3', fontFamily: 'var(--sg-font-sans)',
        color: '#1D211E', border: '1.5px solid #1D211E', boxShadow: '3px 3px 0 #1D211E',
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px',
      }}
    >
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, flex: '1 1 320px' }}>
        Optional analytics and advertising measurement help us understand visits and requests. We only load
        those trackers if you allow them. Read the <a href="/privacy" style={{ textDecoration: 'underline' }}>privacy notice</a>.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" onClick={() => setOptionalTrackingConsent('granted')} style={buttonStyle}>
          Allow optional tracking
        </button>
        <button type="button" onClick={() => setOptionalTrackingConsent('denied')} style={buttonStyle}>
          Decline
        </button>
      </div>
    </aside>
  )
  return onAssessment ? createPortal(banner, assessmentSlot!) : banner
}

const buttonStyle: React.CSSProperties = {
  border: '1.5px solid currentColor', background: 'transparent', color: 'inherit',
  padding: '7px 12px', cursor: 'pointer', font: 'inherit', fontSize: 13, minHeight: 44,
}

export function TrackingConsentSettings() {
  const consent = useOptionalTrackingConsent()
  const gpc = consent !== 'unread' && browserHasGlobalPrivacyControl()
  return (
    <section id="tracking-preference" style={{ borderTop: '1px solid currentColor', paddingTop: 20, marginTop: 28 }}>
      <h2 style={{ fontSize: 20, margin: '0 0 10px' }}>Optional tracking preference</h2>
      <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.6 }}>
        Current choice: {consent === 'granted' ? 'allowed' : consent === 'denied' ? 'declined' : consent === 'unread' ? 'loading' : 'no choice saved'}.
        {gpc
          ? ' Your browser sends Global Privacy Control, so optional tracking stays off.'
          : ' You can change it at any time. Declining stops future optional browser tracking after this page reloads.'}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button type="button" disabled={gpc} onClick={() => setOptionalTrackingConsent('granted')} style={buttonStyle}>
          Allow optional tracking
        </button>
        <button type="button" onClick={() => setOptionalTrackingConsent('denied')} style={buttonStyle}>
          Decline optional tracking
        </button>
      </div>
    </section>
  )
}
