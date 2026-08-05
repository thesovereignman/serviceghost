'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Logo } from './logo'

const LINKS = [
  { href: '/#offer', label: 'Offer' },
  { href: '/#how', label: 'How it works' },
  { href: '/scorecard', label: 'Scorecard' },
  { href: '/pricing', label: 'Pricing' },
] as const

const BOOK_HREF = process.env.NEXT_PUBLIC_LAUNCH_CALL_URL || '/book'

export function Nav() {
  const [open, setOpen] = useState(false)

  return (
    <header
      style={{
        borderBottom: '1.5px solid var(--sg-ink)',
        background: 'var(--sg-bg)',
      }}
    >
      <div
        className="sg-inner"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 16,
          paddingBottom: 16,
          gap: 16,
        }}
      >
        <Logo />

        <nav className="sg-desktop-only" style={{ gap: 28, alignItems: 'center', fontSize: 13 }}>
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              style={{ color: 'var(--sg-ink)', textDecoration: 'none', fontWeight: 500 }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href={BOOK_HREF}
            className="sg-btn"
            style={{
              background: 'var(--sg-madder)',
              color: '#f5f0e3',
              border: '1.5px solid var(--sg-ink)',
              padding: '10px 16px',
              fontSize: 11,
              fontWeight: 500,
              textDecoration: 'none',
              borderRadius: 0,
            }}
          >
            Book Launch Call
          </Link>
        </nav>

        <button
          type="button"
          className="sg-hamburger sg-mobile-only"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          style={{ borderRadius: 0 }}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      {open ? (
        <div className="sg-mobile-menu" style={{ borderTop: '1px solid var(--sg-line)' }}>
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              style={{
                display: 'block',
                padding: '14px 20px',
                borderBottom: '1px solid var(--sg-line)',
                color: 'var(--sg-ink)',
                textDecoration: 'none',
              }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href={BOOK_HREF}
            onClick={() => setOpen(false)}
            className="sg-btn"
            style={{
              display: 'block',
              margin: 16,
              textAlign: 'center',
              background: 'var(--sg-madder)',
              color: '#f5f0e3',
              border: '1.5px solid var(--sg-ink)',
              padding: '12px 16px',
              fontSize: 11,
              textDecoration: 'none',
              borderRadius: 0,
            }}
          >
            Book Launch Call
          </Link>
        </div>
      ) : null}
    </header>
  )
}
