import CaptureForm from './CaptureForm'

export default function FinalCta() {
  return (
    <section className="final" aria-labelledby="final-title">
      <div className="container">
        <div className="final-card reveal">
          <h2 id="final-title">Your product works. Now get one stranger to pay for it.</h2>
          <p className="final-risk">
            Founding users get early access and their first Buyer Scan free — and on the First Sale
            plan, you owe nothing until the deal closes.
          </p>
          <CaptureForm source="final-cta" center />
        </div>
      </div>
    </section>
  )
}
