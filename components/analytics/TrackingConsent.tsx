'use client'

import { useEffect, useState } from 'react'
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

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setAssessmentSlot(pathname === '/assessment' ? document.getElementById('assessment-consent-slot') : null)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [pathname])

  if (consent !== null || isInternalPath(pathname || '/')) return null

  const onAssessment = pathname === '/assessment'
  if (onAssessment && !assessmentSlot) return null

  const banner = (
    <aside
      aria-label="Optional tracking preference"
      style={{
        ...(onAssessment
          ? { position: 'static' as const, width: '100%', margin: '16px 0 0' }
          : { position: 'fixed' as const, bottom: 16, left: 16, right: 16, zIndex: 1000, maxWidth: 720, margin: '0 auto' }),
        padding: 18, background: '#F5F0E3',
        color: '#1D211E', border: '1.5px solid #1D211E', boxShadow: '4px 4px 0 #1D211E',
      }}
    >
      <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.5 }}>
        Optional analytics and advertising measurement help us understand visits and requests. We only load
        those trackers if you allow them. Read the <a href="/privacy" style={{ textDecoration: 'underline' }}>privacy notice</a>.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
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
  padding: '9px 14px', cursor: 'pointer', font: 'inherit', fontSize: 13,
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
