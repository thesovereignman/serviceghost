import type { Metadata } from 'next'
import Link from 'next/link'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { SocialLinks } from '@/components/marketing/social-links'
import {
  ContractorInterestForm,
  RoofEstimateCalculator,
} from '@/components/marketing/roof-estimate-calculator'

export const metadata: Metadata = {
  title: 'Roof replacement estimate calculator',
  description:
    'White-label roof quote widget for contractors — address in, ballpark out, inspection booked. Neutral conversion layer for the CRM you already run.',
  robots: { index: false, follow: false },
}

/**
 * Ideabrowser experiment — Roof Quote Layer.
 * Fenced from Job Capture CTAs. Not linked from primary nav.
 */
export default function RoofEstimatePage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <header className="sg-header">
        <Link href="/" className="sg-lockup">
          <GhostMark size={24} />
          <span className="sg-wordmark">Service Ghost</span>
        </Link>
        <div className="sg-header-end">
          <SocialLinks variant="nav" />
          <span className="sg-eyebrow" style={{ margin: 0 }}>
            Lab · Ideabrowser
          </span>
        </div>
      </header>

      <section
        className="sg-split-2"
        style={{ borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div
          className="sg-pad"
          style={{
            paddingTop: 64,
            paddingBottom: 56,
            borderRight: '1.5px solid var(--sg-ink)',
          }}
        >
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 18 }}>
            Roof Quote Layer
          </div>
          <h1
            style={{
              fontSize: 'clamp(40px, 5.8vw, 64px)',
              lineHeight: 1.02,
              letterSpacing: '-0.02em',
              margin: '0 0 20px',
              maxWidth: '14ch',
            }}
          >
            Show the number before they call three other roofers.
          </h1>
          <p
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: 'var(--sg-muted)',
              maxWidth: '46ch',
              margin: '0 0 28px',
            }}
          >
            White-label estimate calculator for roofing sites. Homeowner gets a confidence-graded
            ballpark; you get the lead in the CRM you already run — GoHighLevel, ServiceTitan, JobNimbus,
            AccuLynx, or a webhook.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a href="#demo" className="sg-btn sg-btn-primary">
              Try the homeowner flow
            </a>
            <a href="#contractors" className="sg-btn sg-btn-ghost">
              Get the widget
            </a>
          </div>
        </div>

        <div
          className="sg-pad"
          style={{
            paddingTop: 64,
            paddingBottom: 56,
            background:
              'linear-gradient(160deg, var(--sg-raised) 0%, transparent 55%), radial-gradient(120% 80% at 100% 0%, color-mix(in oklab, var(--sg-madder) 14%, transparent), transparent 60%)',
          }}
        >
          <div className="sg-eyebrow" style={{ marginBottom: 16 }}>
            Why this exists
          </div>
          {(
            [
              ['$92.5B market', '~109k roofing contractors. Almost none show a price before the sales call.'],
              ['Storm surge', 'Hail hits, 72 hours of shoppers, voicemail fills up. Widget doesn’t sleep.'],
              ['Neutral layer', 'Keep your brands, site, and OS. We only own the conversion front door.'],
            ] as const
          ).map(([label, body]) => (
            <div key={label} style={{ marginBottom: 22, maxWidth: '40ch' }}>
              <div
                style={{
                  fontFamily: 'var(--sg-font-serif)',
                  fontSize: 22,
                  lineHeight: 1.15,
                  marginBottom: 6,
                }}
              >
                {label}
              </div>
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: 'var(--sg-muted)' }}>
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="demo" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 16 }}>
          <div className="sg-eyebrow" style={{ marginBottom: 12 }}>
            Six-step homeowner demo
          </div>
          <h2
            style={{
              fontFamily: 'var(--sg-font-serif)',
              fontSize: 'clamp(30px, 4vw, 42px)',
              lineHeight: 1.08,
              margin: '0 0 10px',
              maxWidth: '20ch',
            }}
          >
            Address in. Ballpark out. Inspection booked.
          </h2>
          <p style={{ margin: '0 0 28px', color: 'var(--sg-muted)', maxWidth: '54ch', fontSize: 15.5 }}>
            v0 prices from size bands and contractor rate cards (Tampa defaults). Satellite geometry
            is a later upgrade — the wedge is the conversion UX.
          </p>
        </div>
        <div className="sg-pad" style={{ paddingTop: 0, paddingBottom: 56, maxWidth: 720 }}>
          <RoofEstimateCalculator />
        </div>
      </section>

      <section
        id="contractors"
        className="sg-split-2"
        style={{ borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div
          className="sg-pad"
          style={{ paddingTop: 56, paddingBottom: 56, borderRight: '1.5px solid var(--sg-ink)' }}
        >
          <div className="sg-eyebrow" style={{ marginBottom: 14 }}>
            For roofing owners
          </div>
          <h2
            style={{
              fontFamily: 'var(--sg-font-serif)',
              fontSize: 'clamp(30px, 4vw, 40px)',
              lineHeight: 1.08,
              margin: '0 0 14px',
              maxWidth: '16ch',
            }}
          >
            Bolt it on. Don’t rip out your stack.
          </h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '46ch' }}>
            Independents: turn more paid traffic into booked inspections (~$149/mo target). PE
            platforms: one conversion layer across acquired local brands without forcing a shared
            website or CRM (~$2,500+/mo portfolio tier).
          </p>
          <ul
            style={{
              margin: '22px 0 0',
              paddingLeft: 18,
              fontSize: 15,
              lineHeight: 1.65,
              maxWidth: '46ch',
            }}
          >
            <li>Your pricing rules, your materials, your service area</li>
            <li>Confidence-graded ranges — not fake exact bids</li>
            <li>Webhook / CRM first; natives later</li>
            <li>Not another AccuLynx. Not another JobNimbus.</li>
          </ul>
        </div>
        <div className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <ContractorInterestForm />
        </div>
      </section>

      <footer className="sg-footer-site" style={{ alignItems: 'center' }}>
        <span>Service Ghost Lab</span>
        <SocialLinks variant="footer" />
        <span>
          Ideabrowser experiment ·{' '}
          <Link href="/assessment" className="sg-hide-hand">
            Job Leak Assessment
          </Link>{' '}
          stays the cold wedge
        </span>
      </footer>
    </div>
  )
}
