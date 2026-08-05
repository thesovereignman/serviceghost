import { useState, type CSSProperties } from 'react'
import CaptureForm from './CaptureForm'
import { IconCheck } from './Icons'

type Tier = {
  slug: string
  name: string
  amount: string
  period: string
  best: string
  features: string[]
  button: string
  recommended?: boolean
}

const TIERS: Tier[] = [
  {
    slug: 'workshop',
    name: 'Workshop',
    amount: '$199',
    period: 'one-time',
    best: 'founders who want structured prep before reaching out.',
    features: [
      'Live small-group first-sale workshop',
      '1 Buyer Signal Scan',
      '5 outreach drafts in your voice',
      'Email support',
    ],
    button: 'Reserve my workshop spot',
  },
  {
    slug: 'first-sale',
    name: 'First Sale',
    amount: '$499',
    period: 'success fee',
    best: 'founders with a shipped product and zero customers.',
    features: [
      'Full Buyer Signal Scan, refreshed until you close',
      'Unlimited outreach drafts and follow-up schedules',
      'Objection playbook on every reply',
      'Pay only when your first deal closes',
    ],
    button: 'Claim my first-sale spot',
    recommended: true,
  },
  {
    slug: 'growth',
    name: 'Growth',
    amount: '$99',
    period: '/month',
    best: 'founders going from customer one to customer five.',
    features: [
      'Fresh buyer scans every month',
      'Unlimited drafts, follow-ups, and objection help',
      'Full deal-tracker pipeline',
      'Priority support',
    ],
    button: 'Start growing past one',
  },
]

export default function Pricing() {
  const [openTier, setOpenTier] = useState<string | null>(null)

  return (
    <section className="pricing" id="pricing" aria-labelledby="pricing-title">
      <div className="container">
        <h2 id="pricing-title" className="reveal">
          You pay when it works
        </h2>
        <div className="pricing-grid">
          {TIERS.map((tier, i) => (
            <article
              key={tier.slug}
              className={tier.recommended ? 'tier tier--rec reveal' : 'tier reveal'}
              style={{ '--d': `${i * 60}ms` } as CSSProperties}
            >
              {tier.recommended && <span className="tier-badge">Recommended</span>}
              <h3>{tier.name}</h3>
              <p className="tier-price">
                <span className="amount">{tier.amount}</span>
                <span className="period">{tier.period}</span>
              </p>
              <p className="tier-best">Best for: {tier.best}</p>
              <ul className="tier-features">
                {tier.features.map((feature) => (
                  <li key={feature}>
                    <IconCheck width={18} height={18} />
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="tier-cta">
                {openTier === tier.slug ? (
                  <CaptureForm
                    source={`pricing-${tier.slug}`}
                    tier={tier.name}
                    stacked
                    autoFocus
                  />
                ) : (
                  <button
                    className={tier.recommended ? 'btn btn-primary' : 'btn btn-secondary'}
                    onClick={() => setOpenTier(tier.slug)}
                  >
                    {tier.button}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
