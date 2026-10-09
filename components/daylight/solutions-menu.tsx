'use client'

import Link from 'next/link'
import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from 'react'
import { MenuEntryIcon } from '@/components/daylight/menu-icons'
import {
  SERVICES_LABEL,
  SOLUTIONS_SEE_ALL,
  WHO_WE_SERVE_LABEL,
  type SolutionsEntry,
  servicesGuides,
  servicesOffers,
  solutionsWhat,
  solutionsWho,
} from '@/lib/marketing/solutions-menu'

function Caret() {
  return (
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
  )
}

function EntryLink({
  entry,
  onNavigate,
}: {
  entry: SolutionsEntry
  onNavigate: () => void
}) {
  return (
    <Link href={entry.href} className="mega-item" onClick={onNavigate}>
      <MenuEntryIcon href={entry.href} />
      <span className="mega-item-copy">
        <span className="mega-item-label">{entry.label}</span>
        <span className="mega-item-desc">{entry.description}</span>
      </span>
    </Link>
  )
}

function EntryList({
  entries,
  labelledBy,
  onNavigate,
}: {
  entries: SolutionsEntry[]
  labelledBy: string
  onNavigate: () => void
}) {
  return (
    <div className="mega-what" role="list" aria-labelledby={labelledBy}>
      {entries.map((entry) => (
        <div key={entry.href} role="listitem">
          <EntryLink entry={entry} onNavigate={onNavigate} />
        </div>
      ))}
    </div>
  )
}

function WhoWeServeBody({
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
    <div className="mega-inner">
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
          <MenuEntryIcon href={SOLUTIONS_SEE_ALL.href} />
          <span className="mega-item-copy">
            <span className="mega-item-label">{SOLUTIONS_SEE_ALL.label}</span>
            <span className="mega-item-desc">{SOLUTIONS_SEE_ALL.description}</span>
          </span>
        </Link>
      </div>
      <div className="mega-col mega-col-what">
        <p className="mega-heading" id={whatId}>
          What it does
        </p>
        <EntryList entries={what} labelledBy={whatId} onNavigate={onNavigate} />
      </div>
    </div>
  )
}

function ServicesBody({
  onNavigate,
  headingId,
}: {
  onNavigate: () => void
  headingId: string
}) {
  const offersId = `${headingId}-offers`
  const guidesId = `${headingId}-guides`
  return (
    <div className="mega-inner mega-inner-services">
      <div className="mega-col">
        <p className="mega-heading" id={offersId}>
          Offers
        </p>
        <EntryList entries={servicesOffers()} labelledBy={offersId} onNavigate={onNavigate} />
      </div>
      <div className="mega-col">
        <p className="mega-heading" id={guidesId}>
          Guides
        </p>
        <EntryList entries={servicesGuides()} labelledBy={guidesId} onNavigate={onNavigate} />
      </div>
    </div>
  )
}

function MegaDesktop({
  label,
  active,
  children,
}: {
  label: string
  active: boolean
  children: (args: { onNavigate: () => void; headingId: string }) => ReactNode
}) {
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
        {label}
        <Caret />
      </button>
      <div id={panelId} className="mega" hidden={!open} role="region" aria-label={label}>
        <div className="wrap">{children({ headingId: panelId, onNavigate: () => close() })}</div>
      </div>
    </div>
  )
}

function MegaAccordion({
  label,
  active,
  children,
}: {
  label: string
  active: boolean
  children: (args: { onNavigate: () => void; headingId: string }) => ReactNode
}) {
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
        {label}
        <Caret />
      </button>
      <div id={panelId} className="mega-acc" hidden={!open} role="region" aria-label={label}>
        {children({ headingId: panelId, onNavigate: () => setOpen(false) })}
      </div>
    </div>
  )
}

export function WhoWeServeDesktop({ active }: { active: boolean }) {
  return (
    <MegaDesktop label={WHO_WE_SERVE_LABEL} active={active}>
      {(p) => <WhoWeServeBody {...p} />}
    </MegaDesktop>
  )
}

export function WhoWeServeAccordion({ active }: { active: boolean }) {
  return (
    <MegaAccordion label={WHO_WE_SERVE_LABEL} active={active}>
      {(p) => <WhoWeServeBody {...p} />}
    </MegaAccordion>
  )
}

export function ServicesDesktop({ active }: { active: boolean }) {
  return (
    <MegaDesktop label={SERVICES_LABEL} active={active}>
      {(p) => <ServicesBody {...p} />}
    </MegaDesktop>
  )
}

export function ServicesAccordion({ active }: { active: boolean }) {
  return (
    <MegaAccordion label={SERVICES_LABEL} active={active}>
      {(p) => <ServicesBody {...p} />}
    </MegaAccordion>
  )
}
