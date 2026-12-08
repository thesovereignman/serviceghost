'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import s from './trade-v2.module.css'

/**
 * Phone-only sticky "Fix My Leaks" bar for the v2 trade template (GoodUI MO3 / LP16).
 * Shows once the hero button has scrolled off the top. It steps aside while any other
 * Fix My Leaks button is on screen, so one screen never shows the same action twice,
 * and it stays hidden once the closing section is reached so it never covers the footer.
 * There are no form fields on this page for it to cover. Hidden on wider screens by CSS.
 */
export function StickyFixBarV2() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const rows = () => Array.from(document.querySelectorAll<HTMLElement>('[data-tv2-cta]'))
    const update = () => {
      const all = rows()
      const hero = all.find((el) => el.dataset.tv2Cta === 'hero')
      const closer = all.find((el) => el.dataset.tv2Cta === 'closer')
      const vh = window.innerHeight
      const heroGone = !!hero && hero.getBoundingClientRect().bottom < 0
      const twinOnScreen = all.some((el) => {
        const r = el.getBoundingClientRect()
        return r.top < vh - 64 && r.bottom > 0
      })
      const pastCloser = !!closer && closer.getBoundingClientRect().top < vh
      setShow(heroGone && !twinOnScreen && !pastCloser)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className={`${s.stickyFix} ${show ? s.stickyOn : ''}`} aria-hidden={!show}>
      <span>15 minutes, no obligation</span>
      <Link className={s.btnPrimary} href="/book" tabIndex={show ? 0 : -1}>
        Fix My Leaks
      </Link>
    </div>
  )
}
