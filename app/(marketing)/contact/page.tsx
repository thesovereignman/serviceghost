import { CtaPair } from '@/components/marketing/cta'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { ContactForm } from '@/components/marketing/contact-form'
import { COPY } from '@/lib/commerce/offer'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'Contact',
  description: 'Reach Service Ghost — Launch Call or Job Leak Scorecard for home-service companies across the US.',
  path: '/contact',
})

export default function ContactPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <NavSite />
      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-pad" style={{ paddingTop: 64, paddingBottom: 64, borderRight: '1.5px solid var(--sg-rule)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 14 }}>
            Contact
          </div>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 48px)', margin: '0 0 16px' }}>Talk to Service Ghost</h1>
          <p style={{ color: 'var(--sg-muted)', maxWidth: 420, marginBottom: 24 }}>
            {COPY.geography} Prefer a calendar or the free Scorecard:
          </p>
          <CtaPair location="contact-page" />
        </div>
        <div className="sg-pad" style={{ paddingTop: 64, paddingBottom: 64, background: 'var(--sg-raised)' }}>
          <ContactForm />
        </div>
      </section>
      <FooterSite />
    </div>
  )
}
