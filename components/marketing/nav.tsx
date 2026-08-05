'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Logo } from './logo'
import { PRODUCTS, SOLUTIONS } from './data'
import { ImageBox } from './primitives'

const NAV_LINKS = ['Products', 'Solutions', 'Redesign', 'Pricing', 'Customers', 'Blog'] as const
type NavLink = (typeof NAV_LINKS)[number]

const NAV_HREFS: Record<NavLink, string> = {
  Products:  '/products',
  Solutions: '/solutions',
  Redesign:  '/redesign',
  Pricing:   '/pricing',
  Customers: '/customers',
  Blog:      '/blog',
}

interface NavProps {
  active?: NavLink
}

export function Nav({ active }: NavProps) {
  const [mega, setMega] = useState<'products' | 'solutions' | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '18px 24px',
        borderBottom: '1px solid var(--sg-line)',
        background: 'var(--sg-bg)',
        position: 'relative',
        fontFamily: 'var(--sg-font-sans)',
      }}
      onMouseLeave={() => setMega(null)}
    >
      {/* Left: logo + desktop links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 36, minWidth: 0 }}>
        <Link href="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
          <Logo />
        </Link>

        <nav className="sg-desktop-only" style={{ gap: 22, fontSize: 13 }}>
          {NAV_LINKS.map((l) => {
            const isMegaTrigger = l === 'Products' || l === 'Solutions'
            const isActive = active === l
            return (
              <Link
                key={l}
                href={NAV_HREFS[l]}
                style={{
                  color: isActive ? 'var(--sg-ink)' : 'var(--sg-ink-2)',
                  fontWeight: isActive ? 600 : 400,
                  borderBottom: isActive ? '2px solid var(--sg-accent)' : '2px solid transparent',
                  paddingBottom: 2,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 2,
                }}
                onMouseEnter={() => {
                  if (isMegaTrigger) setMega(l.toLowerCase() as 'products' | 'solutions')
                  else setMega(null)
                }}
              >
                {l}{isMegaTrigger ? ' ▾' : ''}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Right: sign in + CTA (desktop) / hamburger (mobile) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
        <Link
          href="/login"
          className="sg-desktop-only"
          style={{ fontSize: 12, color: 'var(--sg-muted)', textDecoration: 'none', alignItems: 'center' }}
        >
          Sign in
        </Link>
        <Link
          href="/contact"
          className="sg-desktop-only"
          style={{
            background: 'var(--sg-accent)',
            border: '1px solid var(--sg-ink)',
            color: 'var(--sg-ink)',
            padding: '6px 12px',
            borderRadius: 4,
            fontSize: 12,
            fontWeight: 500,
            textDecoration: 'none',
            alignItems: 'center',
          }}
        >
          Get a demo →
        </Link>
        <button
          type="button"
          className="sg-mobile-only sg-hamburger"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? '✕' : '≡'}
        </button>
      </div>

      {/* Mega menu (desktop hover) */}
      {mega && <MegaMenu kind={mega} onClose={() => setMega(null)} />}

      {/* Mobile menu overlay */}
      {mobileOpen && <MobileMenu active={active} onClose={() => setMobileOpen(false)} />}
    </div>
  )
}

function MobileMenu({ active, onClose }: { active?: NavLink; onClose: () => void }) {
  return (
    <div className="sg-mobile-menu" role="dialog" aria-label="Mobile navigation">
      {/* Top bar with logo + close */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <Link href="/" onClick={onClose} style={{ textDecoration: 'none' }}>
          <Logo />
        </Link>
        <button
          type="button"
          className="sg-hamburger"
          aria-label="Close menu"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      {/* Stacked nav links */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 32 }}>
        {NAV_LINKS.map((l) => {
          const isActive = active === l
          return (
            <Link
              key={l}
              href={NAV_HREFS[l]}
              onClick={onClose}
              style={{
                fontSize: 24,
                fontWeight: isActive ? 600 : 500,
                color: 'var(--sg-ink)',
                textDecoration: 'none',
                padding: '12px 0',
                borderBottom: '1px solid var(--sg-line)',
                letterSpacing: 0,
              }}
            >
              {l}
            </Link>
          )
        })}
      </nav>

      {/* CTAs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 'auto' }}>
        <Link
          href="/contact"
          onClick={onClose}
          style={{
            background: 'var(--sg-accent)',
            border: '1px solid var(--sg-ink)',
            color: 'var(--sg-ink)',
            padding: '14px 0',
            borderRadius: 4,
            fontSize: 14,
            fontWeight: 500,
            textDecoration: 'none',
            textAlign: 'center',
          }}
        >
          Get a demo →
        </Link>
        <Link
          href="/login"
          onClick={onClose}
          style={{
            border: '1px solid var(--sg-ink)',
            color: 'var(--sg-ink)',
            padding: '14px 0',
            borderRadius: 4,
            fontSize: 14,
            fontWeight: 500,
            textDecoration: 'none',
            textAlign: 'center',
          }}
        >
          Sign in
        </Link>
      </div>
    </div>
  )
}

function MegaMenu({ kind, onClose }: { kind: 'products' | 'solutions'; onClose: () => void }) {
  const items = kind === 'products'
    ? PRODUCTS.map((p) => [p.name, p.desc, `/products/${p.slug}`] as const)
    : SOLUTIONS.map((s) => [s.name, s.desc, `/solutions/${s.slug}`] as const)

  return (
    <div
      className="sg-desktop-only"
      style={{
        position: 'absolute',
        top: '100%',
        left: 56,
        right: 56,
        background: '#fbf8ee',
        border: '1px solid var(--sg-line)',
        borderRadius: 8,
        padding: 28,
        gridTemplateColumns: '1.2fr 2fr 1fr',
        gap: 32,
        boxShadow: '0 18px 40px -20px rgba(0,0,0,.25)',
        zIndex: 50,
        fontFamily: 'var(--sg-font-sans)',
      }}
    >
      {/* Col 1: title */}
      <div>
        <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-muted)', marginBottom: 8 }}>
          {kind === 'products' ? 'Products' : 'Solutions'}
        </div>
        <div style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.2, marginBottom: 8 }}>
          {kind === 'products' ? 'A growth team in your stack.' : 'Built for the way SMBs actually grow.'}
        </div>
        <div style={{ fontSize: 14, color: 'var(--sg-muted-2)', lineHeight: 1.5 }}>
          Done-for-you outcomes powered by composable AI agents.
        </div>
        <Link
          href={kind === 'products' ? '/products' : '/solutions'}
          style={{ display: 'inline-block', marginTop: 14, fontSize: 13, fontFamily: 'var(--sg-font-mono)', color: 'var(--sg-ink)', textDecoration: 'none' }}
          onClick={onClose}
        >
          See all {kind} →
        </Link>
      </div>

      {/* Col 2: grid of items */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {items.map(([t, d, href]) => (
          <Link
            key={t}
            href={href}
            style={{ padding: '10px 12px', borderRadius: 6, border: '1px solid transparent', textDecoration: 'none', display: 'block' }}
            onClick={onClose}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--sg-ink)' }}>{t}</div>
            <div style={{ fontSize: 12, color: 'var(--sg-muted)', marginTop: 2 }}>{d}</div>
          </Link>
        ))}
      </div>

      {/* Col 3: featured */}
      <div style={{ background: 'var(--sg-bg-2)', borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--sg-muted)' }}>Featured</div>
        <ImageBox ratio="4/3" label="Black Friday playbook" style={{ padding: 10 }} />
        <div style={{ fontSize: 13, fontWeight: 600 }}>New: Black Friday playbook</div>
        <div style={{ fontSize: 12, color: 'var(--sg-muted)' }}>Pre-built campaign that runs itself.</div>
      </div>
    </div>
  )
}
