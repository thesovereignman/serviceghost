import type { CSSProperties } from 'react'
import CaptureForm from './CaptureForm'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1 id="hero-title" className="reveal">
            Get your first paying customer — or pay nothing.
          </h1>
          <p className="hero-sub reveal" style={{ '--d': '60ms' } as CSSProperties}>
            For bootstrapped founders: we find your three likeliest buyers, write the outreach in
            your voice, and you pay after the sale closes.
          </p>
          <div className="hero-capture reveal" style={{ '--d': '120ms' } as CSSProperties}>
            <CaptureForm source="hero" id="get-scan" inputId="hero-email" />
          </div>
          <p className="hero-cred small reveal" style={{ '--d': '180ms' } as CSSProperties}>
            86% of bootstrapped founders are stuck at zero or minimal revenue. A working product is
            no longer the hard part.
          </p>
        </div>
        <div className="hero-visual reveal" style={{ '--d': '120ms' } as CSSProperties}>
          <img
            src="/dealone/hero.webp"
            alt='Laptop on a desk showing a green "$500.00 — Payment received" notification on a clean white dashboard'
            width={1200}
            height={805}
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  )
}
