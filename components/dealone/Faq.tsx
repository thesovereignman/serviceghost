import { IconPlus } from './Icons'

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Is this available yet?',
    a: "Not yet — this page is how we pick our founding users. Sign up and you'll get early access in small batches, in signup order, with your first Buyer Scan free. We work closely with the founding group, so spots are limited.",
  },
  {
    q: 'What do I actually risk?',
    a: 'On the First Sale plan, nothing up front. The $499 fee is due only when your first deal closes, paid out of the revenue it produced. No close, no fee.',
  },
  {
    q: 'Will the outreach sound like spam?',
    a: "No. Drafts are built from a sample of your own writing, and nothing sends without your approval. You're contacting three people who showed a buying signal — not blasting a list.",
  },
  {
    q: 'How is this different from Apollo or a sales coach?',
    a: 'Lead-gen tools hand you contacts and leave the hard part to you. Coaches teach frameworks. Dealone finds the buyer, writes the message, schedules the follow-up, and helps you answer objections — the whole path to a closed deal.',
  },
  {
    q: 'My product is niche and technical. Will this work?',
    a: 'Niche is easier, not harder. Narrow products leave sharper buying signals — a specific complaint in a review, a specific ask in a forum. The scan is built to find exactly that.',
  },
  {
    q: 'How much of my time does this take?',
    a: 'About an hour a week. You paste your description once, approve drafts, and reply when buyers respond. You keep building; the process keeps moving.',
  },
]

export default function Faq() {
  return (
    <section className="faq band-surface" id="faq" aria-labelledby="faq-title">
      <div className="container">
        <h2 id="faq-title" className="reveal">
          FAQ
        </h2>
        <div className="faq-inner reveal">
          {FAQS.map((item) => (
            <details key={item.q} className="faq-item">
              <summary>
                {item.q}
                <IconPlus width={20} height={20} />
              </summary>
              <p className="faq-a">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
