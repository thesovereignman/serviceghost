'use client'

import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import {
  SOLUTIONS_SEE_ALL,
  WHO_WE_SERVE_LABEL,
  type SolutionsEntry,
  solutionsWhat,
  solutionsWho,
} from '@/lib/marketing/solutions-menu'

function EntryLink({
  entry,
  onNavigate,
}: {
  entry: SolutionsEntry
  onNavigate: () => void
}) {
  return (
    <Link href={entry.href} className="mega-item" onClick={onNavigate}>
      <span className="mega-item-label">{entry.label}</span>
      <span className="mega-item-desc">{entry.description}</span>
    </Link>
  )
}

function PanelBody({
  onNavigate,
  headingId,
}: {
  onNavigate: () => void
  headingId: string
}) {
  const who = solutionsWho()
  const what = solutionsWhat()
  const whoId = `${headingId}-who`
  const whatId = `${headingId}-what`
  return (
    <>
      <div className="mega-col">
        <p className="mega-heading" id={whoId}>
          Who it&apos;s for
        </p>
        <div className="mega-who" role="list" aria-labelledby={whoId}>
          {who.map((entry) => (
            <div key={entry.href} role="listitem">
              <EntryLink entry={entry} onNavigate={onNavigate} />
            </div>
          ))}
        </div>
        <Link href={SOLUTIONS_SEE_ALL.href} className="mega-see-all" onClick={onNavigate}>
          <span className="mega-item-label">{SOLUTIONS_SEE_ALL.label}</span>
          <span className="mega-item-desc">{SOLUTIONS_SEE_ALL.description}</span>
        </Link>
      </div>
      <div className="mega-col mega-col-what">
        <p className="mega-heading" id={whatId}>
          What it does
        </p>
        <div className="mega-what" role="list" aria-labelledby={whatId}>
          {what.map((entry) => (
            <div key={entry.href} role="listitem">
              <EntryLink entry={entry} onNavigate={onNavigate} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export function SolutionsDesktop({ active }: { active: boolean }) {
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const leaveTimer = useRef<number | null>(null)
  const hoverOpenedAt = useRef(0)

  const close = useCallback((restoreFocus = false) => {
    setOpen(false)
    if (restoreFocus) buttonRef.current?.focus()
  }, [])

  const clearLeave = () => {
    if (leaveTimer.current != null) {
      window.clearTimeout(leaveTimer.current)
      leaveTimer.current = null
    }
  }

  const onEnter = () => {
    clearLeave()
    setOpen((wasOpen) => {
      if (!wasOpen) hoverOpenedAt.current = Date.now()
      return true
    })
  }

  const onLeave = () => {
    clearLeave()
    leaveTimer.current = window.setTimeout(() => setOpen(false), 140)
  }

  const onTriggerClick = () => {
    // Hover already opened the panel; a follow-up click pins it instead of closing.
    if (Date.now() - hoverOpenedAt.current < 400) return
    setOpen((v) => !v)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close(true)
      }
    }
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onPointer)
    }
  }, [open, close])

  useEffect(() => () => clearLeave(), [])

  return (
    <div
      ref={rootRef}
      className={`solutions-desk${open ? ' is-open' : ''}`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`solutions-trigger${active ? ' on' : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={panelId}
        onClick={onTriggerClick}
      >
        {WHO_WE_SERVE_LABEL}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path
            d="M2.4 4.2 6 7.8l3.6-3.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <div
        id={panelId}
        className="mega"
        hidden={!open}
        role="region"
        aria-label={WHO_WE_SERVE_LABEL}
      >
        <div className="wrap mega-inner">
          <PanelBody headingId={panelId} onNavigate={() => close()} />
        </div>
      </div>
    </div>
  )
}

export function SolutionsAccordion({ active }: { active: boolean }) {
  const panelId = useId()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className={`solutions-acc${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className={`solutions-trigger${active ? ' on' : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {WHO_WE_SERVE_LABEL}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path
            d="M2.4 4.2 6 7.8l3.6-3.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <div id={panelId} className="mega-acc" hidden={!open} role="region" aria-label={WHO_WE_SERVE_LABEL}>
        <PanelBody headingId={panelId} onNavigate={() => setOpen(false)} />
      </div>
    </div>
  )
}
