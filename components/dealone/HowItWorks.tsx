import type { CSSProperties } from 'react'

const STEPS: { lead: string; rest: string }[] = [
  {
    lead: 'Paste your product description.',
    rest: 'Get a scan naming your three likeliest first buyers, the signal that marks each one ready, and where to find them.',
  },
  {
    lead: 'Approve outreach written in your voice.',
    rest: "Follow-ups run on a set schedule, so no thread goes cold while you're heads-down building.",
  },
  {
    lead: 'When a buyer pushes back, get the exact response that handles the objection and holds your price.',
    rest: 'Close the deal. Pay us from the revenue.',
  },
]

export default function HowItWorks() {
  return (
    <section className="how" id="how-it-works" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="reveal">
          Three steps to a closed deal
        </h2>
        <div className="how-grid">
          {STEPS.map((step, i) => (
            <div
              key={i}
              className="step-card reveal"
              style={{ '--d': `${i * 60}ms` } as CSSProperties}
            >
              <span className="step-badge">Step {i + 1}</span>
              <p className="step-text">
                <strong className="step-lead">{step.lead}</strong>
                {step.rest}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
