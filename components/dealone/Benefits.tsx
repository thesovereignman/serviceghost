import type { CSSProperties, ReactNode } from 'react'
import { IconCrosshair, IconPen, IconCalendarCheck, IconChatBubble, IconCoin } from './Icons'

const BENEFITS: { icon: ReactNode; title: string; body: string }[] = [
  {
    icon: <IconCrosshair />,
    title: 'Named buyers, not a cold list.',
    body: 'Start with three people who show real buying signals, not 500 scraped emails.',
  },
  {
    icon: <IconPen />,
    title: 'Outreach that sounds like you.',
    body: 'Drafts match your writing, so prospects hear a founder, not a sequence.',
  },
  {
    icon: <IconCalendarCheck />,
    title: "Follow-ups you'll never drop.",
    body: 'Most first deals die on the third unsent message — the schedule sends you back in.',
  },
  {
    icon: <IconChatBubble />,
    title: 'An answer for every objection.',
    body: '“Too expensive,” “not now,” “who else uses it” — handled without caving on price.',
  },
  {
    icon: <IconCoin />,
    title: 'Pay from revenue, not savings.',
    body: 'The fee comes out of the deal you just closed. No close, no fee.',
  },
]

export default function Benefits() {
  return (
    <section className="benefits band-surface" aria-labelledby="benefits-title">
      <div className="container">
        <h2 id="benefits-title" className="reveal">
          What you get
        </h2>
        <div className="benefits-grid">
          {BENEFITS.map((benefit, i) => (
            <div
              key={benefit.title}
              className="benefit-card reveal"
              style={{ '--d': `${(i % 3) * 60}ms` } as CSSProperties}
            >
              {benefit.icon}
              <h3>{benefit.title}</h3>
              <p>{benefit.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
