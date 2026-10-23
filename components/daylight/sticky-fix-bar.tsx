'use client'

import { useEffect, useState } from 'react'

/**
 * Phone-only sticky "Fix My Leaks" bar. Appears once the visitor scrolls past
 * the hero, hides again near the top. Hidden on wider screens via CSS.
 */
export function StickyFixBar() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 560)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className={show ? 'sticky-fix is-on' : 'sticky-fix'} aria-hidden={!show}>
      <span>15 minutes, no obligation</span>
      <a className="btn btn-primary" href="/book" tabIndex={show ? 0 : -1}>
        Fix My Leaks
      </a>
    </div>
  )
}
