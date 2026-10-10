import Link from 'next/link'
import { CheckoutStripeButton } from '@/components/marketing/checkout-stripe-button'
import { STRIPE_CHECKOUT_URL } from '@/lib/marketing/urls'

export function CheckoutContent() {
  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="crumbs">
            <a href="/">Home</a> / Checkout
          </div>
          <div className="eyebrow" style={{ marginTop: 18 }}>
            Secure · Stripe
          </div>
          <h1>Pay for Ghost System.</h1>
          <p className="lede">
            $4,997. Month 1 of Ghost Care included. Live in 72 business hours of intake and access,
            or we work free until it is.
          </p>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className="grid2" style={{ alignItems: 'stretch' }}>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3>Due today</h3>
              <div className="price">$4,997</div>
              <p>One payment for Ghost System. Month 1 of Ghost Care is included.</p>
              <CheckoutStripeButton href={STRIPE_CHECKOUT_URL} />
              <p className="tert">
                Prefer to talk first? <Link href="/book">Fix My Leaks</Link>. 15 minutes, no
                obligation.
              </p>
            </div>
            <div className="card-sand">
              <div className="eyebrow">Ghost System</div>
              <h3 style={{ marginTop: 12 }}>What you are paying for</h3>
              <ul className="check" style={{ marginTop: 14 }}>
                <li>
                  <span>Live lead-capture website you own, in 72 business hours</span>
                </li>
                <li>
                  <span>
                    Ghost on the phones: answers missed and after-hours calls, then hands off by
                    message to the lead manager
                  </span>
                </li>
                <li>
                  <span>Google Business Profile cleanup</span>
                </li>
                <li>
                  <span>Month 1 of Ghost Care included</span>
                </li>
                <li>
                  <span>You own your account and data</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
