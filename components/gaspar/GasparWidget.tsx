'use client'

import { useEffect, useState, type ComponentType } from 'react'
import { captureEvent } from '@/lib/analytics/posthog'
import { GASPAR_POSTHOG_EVENTS } from '@/lib/gaspar/facts'
import { GasparOrb } from './GasparOrb'
import styles from './gaspar.module.css'

export function GasparWidget() {
  const [open, setOpen] = useState(false)
  const [nudge, setNudge] = useState(false)
  const [Panel, setPanel] = useState<ComponentType<{ onClose: () => void }> | null>(null)

  useEffect(() => {
    if (open) return
    const id = window.setTimeout(() => setNudge(true), 8000)
    return () => window.clearTimeout(id)
  }, [open])

  useEffect(() => {
    if (!open || Panel) return
    let cancelled = false
    import('./GasparPanel').then((mod) => {
      if (!cancelled) setPanel(() => mod.GasparPanel)
    })
    return () => {
      cancelled = true
    }
  }, [open, Panel])

  function openPanel() {
    setOpen(true)
    setNudge(false)
    captureEvent(GASPAR_POSTHOG_EVENTS.widgetOpen, { surface: 'gaspar' })
  }

  return (
    <div className={styles.layer} data-open={open ? 'true' : 'false'}>
      {open ? (
        Panel ? (
          <Panel onClose={() => setOpen(false)} />
        ) : (
          <div className={styles.panel} role="status">
            <div className={styles.body}>Loading Gaspar…</div>
          </div>
        )
      ) : (
        <>
          {nudge ? (
            <div className={styles.nudge}>Got a missed-call question? Ask me out loud.</div>
          ) : null}
          <button type="button" className={styles.launcher} onClick={openPanel}>
            <GasparOrb />
            <span className={styles.launcherLabel}>
              <span className={styles.talk}>Talk to Gaspar</span>
              <span className={styles.ai}>AI</span>
            </span>
          </button>
        </>
      )}
    </div>
  )
}
