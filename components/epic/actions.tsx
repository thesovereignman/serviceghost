'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Check, Copy, Printer } from 'lucide-react'
import { captureEvent } from '@/lib/analytics/posthog'
import { useOptionalTrackingConsent } from '@/components/analytics/TrackingConsent'

export function EpicLandingView() {
  const tracked = useRef(false)
  const consent = useOptionalTrackingConsent()
  useEffect(() => {
    if (tracked.current || consent !== 'granted') return
    tracked.current = true
    captureEvent('epic_landing_view', { page: '/epic' })
  }, [consent])
  return null
}

export function EpicRewardLink({ children, className, print = false }: { children: ReactNode; className?: string; print?: boolean }) {
  return (
    <Link
      href={print ? '/epic/job-capture-kit#print' : '/epic/job-capture-kit'}
      className={className}
      onClick={() => captureEvent('epic_bonus_opened', { page: '/epic/thanks', action: print ? 'print_options' : 'open' })}
    >
      {children}
    </Link>
  )
}

export function EpicBookingLink() {
  return (
    <Link href="/book" className="epic-text-link" onClick={() => captureEvent('epic_booking_clicked', { page: '/epic/thanks', destination: '/book' })}>
      Book a call with Jason <ArrowUpRight size={17} aria-hidden="true" />
    </Link>
  )
}

export function PrintKitButton() {
  return <button type="button" className="btn btn-m btn-ink epic-print" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> Print or save as PDF</button>
}

export function CopyScriptButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied')
    } catch {
      setStatus('Select the script to copy it.')
    }
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus(''), 4000)
  }
  return (
    <span className="epic-copy-control">
      <button type="button" className="btn btn-m btn-secondary" onClick={copy} aria-label={`Copy ${label}`}>
        {status === 'Copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {status === 'Copied' ? 'Copied' : 'Copy script'}
      </button>
      <span role="status" className="cap">{status && status !== 'Copied' ? status : status === 'Copied' ? 'Script copied to clipboard.' : ''}</span>
    </span>
  )
}
