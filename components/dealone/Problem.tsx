import type { CSSProperties, ReactNode } from 'react'
import { IconRocket, IconSend, IconBookOpen, IconHourglass } from './Icons'

const PAINS: { icon: ReactNode; text: string }[] = [
  {
    icon: <IconRocket />,
    text: 'You launched on Product Hunt, got the upvotes, wrote the blog post. Revenue still reads zero.',
  },
  {
    icon: <IconSend />,
    text: 'You messaged old LinkedIn contacts. They said “cool” and never opened their wallet.',
  },
  {
    icon: <IconBookOpen />,
    text: "Sales advice keeps selling you frameworks and mindset. You don't need a mindset. You need one stranger to pay.",
  },
  {
    icon: <IconHourglass />,
    text: 'Every week at zero makes you wonder if the product was ever real — and that doubt is what kills good products.',
  },
]

export default function Problem() {
  return (
    <section className="problem band-surface" aria-labelledby="problem-title">
      <div className="container">
        <h2 id="problem-title" className="reveal">
          You built it. Nobody came.
        </h2>
        <ul className="problem-list">
          {PAINS.map((pain, i) => (
            <li key={i} className="reveal" style={{ '--d': `${i * 60}ms` } as CSSProperties}>
              {pain.icon}
              <p>{pain.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
