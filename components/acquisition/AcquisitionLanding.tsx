import styles from './acquisition.module.css'

const STORY_URL = 'https://www.companyarc.com/service-ghost'
const COMPANYARC_URL = 'https://www.companyarc.com/'
const FORM_FALLBACK_URL =
  'https://go.companyarc.com/start/q/campaign-request?team=companyarc'
const CONTACT_EMAIL = 'team@companyarc.com'

export function AcquisitionLanding() {
  return (
    <main className={styles.page}>
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className={styles.inner}>
        <p className={styles.brand}>Service Ghost</p>
        <h1 className={styles.headline}>
          Service Ghost has been acquired by CompanyArc.
        </h1>
        <p className={styles.lede}>
          Service Ghost is now part of CompanyArc. We help businesses get seen
          in AI search.
        </p>

        <div className={styles.ctaRow}>
          <a className={styles.primaryCta} href={STORY_URL}>
            Read our story on CompanyArc
          </a>
          <a className={styles.secondaryLink} href={COMPANYARC_URL}>
            Visit CompanyArc
          </a>
        </div>

        <section className={styles.formSection} aria-labelledby="request-heading">
          <h2 id="request-heading" className={styles.formTitle}>
            Submit a request
          </h2>
          <p className={styles.formHint}>
            If the form does not load, use the{' '}
            <a href={FORM_FALLBACK_URL} rel="noopener noreferrer">
              direct request form
            </a>
            {' '}or email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
          <div className={styles.formEmbed}>
            <script
              src="https://go.companyarc.com/embed.js"
              data-team="companyarc"
              async
            />
            <div data-talk-form="campaign-request" />
          </div>
        </section>
      </div>
    </main>
  )
}
