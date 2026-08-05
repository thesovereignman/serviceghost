'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { captureEvent } from '@/lib/analytics/posthog'

type BillingMode = 'monthly' | 'quarterly'

interface Tier {
  name: string
  desc: string
  cta: string
  ctaHref: string
  dark: boolean
  features: string[]
  monthlyPrice: string
  monthlyPeriod: string
  quarterlyPrice: string
  quarterlyPeriod: string
  quarterlyNote: string
}

const TIERS: Tier[] = [
  {
    name: 'Solo',
    monthlyPrice: '$1,490',
    monthlyPeriod: '/mo',
    quarterlyPrice: '$1,267',
    quarterlyPeriod: '/mo',
    quarterlyNote: 'Billed quarterly at $3,801',
    desc: 'One product. One channel. Ideal for businesses just starting to systematize growth.',
    cta: 'Get started',
    ctaHref: '/contact',
    dark: false,
    features: [
      'One product module',
      'Up to 2 ad accounts',
      'Weekly performance report',
      'Slack alerts',
      'Monthly strategy call',
      'Standard SLA',
    ],
  },
  {
    name: 'Growth',
    monthlyPrice: '$3,490',
    monthlyPeriod: '/mo',
    quarterlyPrice: '$2,967',
    quarterlyPeriod: '/mo',
    quarterlyNote: 'Billed quarterly at $8,901',
    desc: 'Three products running in parallel. Built for businesses ready to compound.',
    cta: 'Get started',
    ctaHref: '/contact',
    dark: true,
    features: [
      'Three product modules',
      'Unlimited ad accounts',
      'Daily performance report',
      'Slack + email alerts',
      'Weekly strategy call',
      'Priority SLA',
      'Creative Studio access',
      'Custom reporting dashboard',
    ],
  },
  {
    name: 'Outcomes',
    monthlyPrice: 'Custom',
    monthlyPeriod: '',
    quarterlyPrice: 'Custom',
    quarterlyPeriod: '',
    quarterlyNote: 'Structured around your KPI model',
    desc: 'Full stack. Dedicated strategist. Outcome-based billing tied to your metrics.',
    cta: 'Talk to us',
    ctaHref: '/contact',
    dark: false,
    features: [
      'All six product modules',
      'Dedicated strategist',
      'Outcome-based billing',
      'Custom agent development',
      'Executive reporting',
      'White-glove onboarding',
      'SLA with uptime guarantee',
      'Quarterly roadmap review',
    ],
  },
]

export function PricingPlans() {
  const [billingMode, setBillingMode] = useState<BillingMode>('monthly')

  return (
    <>
      <div style={{ display: 'inline-flex', background: 'var(--sg-bg-2)', border: '1px solid var(--sg-line)', borderRadius: 6, padding: 3 }}>
        <BillingToggleButton
          active={billingMode === 'monthly'}
          onClick={() => setBillingMode('monthly')}
        >
          Monthly
        </BillingToggleButton>
        <BillingToggleButton
          active={billingMode === 'quarterly'}
          onClick={() => setBillingMode('quarterly')}
        >
          Quarterly (save 15%)
        </BillingToggleButton>
      </div>

      <section style={{ padding: '0 0 80px' }}>
        <div className="sg-inner">
          <div className="sg-grid-3" style={{ gap: 20, alignItems: 'start' }}>
            {TIERS.map((tier) => {
              const price = billingMode === 'monthly' ? tier.monthlyPrice : tier.quarterlyPrice
              const period = billingMode === 'monthly' ? tier.monthlyPeriod : tier.quarterlyPeriod
              const note = billingMode === 'monthly' ? 'Month-to-month billing' : tier.quarterlyNote

              return (
                <div
                  key={tier.name}
                  style={{
                    background: tier.dark ? 'var(--sg-ink)' : 'var(--sg-card)',
                    border: `1px solid ${tier.dark ? 'var(--sg-ink)' : 'var(--sg-line)'}`,
                    borderRadius: 8,
                    padding: 28,
                    color: tier.dark ? '#f5f1e8' : 'var(--sg-ink)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                    <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: tier.dark ? 'var(--sg-accent)' : 'var(--sg-muted)' }}>
                      {tier.name}
                    </div>
                    {billingMode === 'quarterly' && tier.name !== 'Outcomes' && (
                      <span
                        style={{
                          padding: '4px 8px',
                          borderRadius: 999,
                          fontSize: 11,
                          fontFamily: 'var(--sg-font-mono)',
                          background: tier.dark ? 'rgba(255, 214, 49, 0.16)' : 'rgba(43, 212, 130, 0.14)',
                          color: tier.dark ? 'var(--sg-accent)' : 'var(--sg-ok)',
                        }}
                      >
                        Save 15%
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 8 }}>
                    <span style={{ fontSize: 40, fontWeight: 600, letterSpacing: '-.02em' }}>{price}</span>
                    <span style={{ fontSize: 14, color: tier.dark ? '#9c978a' : 'var(--sg-muted)' }}>{period}</span>
                  </div>
                  <p style={{ fontSize: 12, color: tier.dark ? '#c5c1b5' : 'var(--sg-muted)', lineHeight: 1.5, marginBottom: 12 }}>
                    {note}
                  </p>
                  <p style={{ fontSize: 13, color: tier.dark ? '#9c978a' : 'var(--sg-muted)', lineHeight: 1.5, marginBottom: 24 }}>{tier.desc}</p>
                  <Link
                    href={tier.ctaHref}
                    onClick={() =>
                      captureEvent('pricing_cta_click', {
                        tier: tier.name,
                        billing: billingMode,
                      })
                    }
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      background: tier.dark ? 'var(--sg-accent)' : 'var(--sg-ink)',
                      border: '1px solid',
                      borderColor: tier.dark ? 'var(--sg-ink)' : 'var(--sg-ink)',
                      color: tier.dark ? 'var(--sg-ink)' : '#f5f1e8',
                      padding: '10px 0',
                      borderRadius: 4,
                      fontSize: 13,
                      fontWeight: 500,
                      textDecoration: 'none',
                      marginBottom: 24,
                    }}
                  >
                    {tier.cta} →
                  </Link>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                    {tier.features.map((feature) => (
                      <li key={feature} style={{ fontSize: 13, color: tier.dark ? '#c5c1b5' : 'var(--sg-ink-2)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <span style={{ color: tier.dark ? 'var(--sg-accent)' : 'var(--sg-mint)', flexShrink: 0, marginTop: 1 }}>✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}

function BillingToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      style={{
        padding: '6px 14px',
        borderRadius: 4,
        fontSize: 13,
        cursor: 'pointer',
        background: active ? '#fff' : 'transparent',
        border: active ? '1px solid var(--sg-line)' : '1px solid transparent',
        color: 'var(--sg-ink)',
        fontFamily: 'var(--sg-font-sans)',
      }}
    >
      {children}
    </button>
  )
}
