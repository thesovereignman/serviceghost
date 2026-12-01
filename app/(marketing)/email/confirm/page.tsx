import { noIndexMetadata } from '@/lib/seo/metadata'
import { EmailConfirmView } from '@/components/marketing/email-confirm-view'
import { confirmEmailAction } from './actions'

export const dynamic = 'force-dynamic'

export const metadata = noIndexMetadata(
  'Confirm your email',
  'Confirm your email to receive your Job Leak Scorecard.'
)

export default async function ConfirmEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const params = await searchParams
  const token = Array.isArray(params.token) ? params.token[0] : params.token
  if (!token) return <EmailConfirmView status="invalid" />

  // Never confirm on GET. Email scanners and bots follow the link automatically;
  // only a POST from this button counts as consent. The 1 Dec 2026 fritzwinter.de
  // spam confirmed both scorecard requests in about 20 seconds via GET.
  return (
    <div className="sg-rail">
      <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 96 }}>
        <div style={{ maxWidth: 640 }}>
          <div className="sg-eyebrow" style={{ marginBottom: 20 }}>Confirm your email</div>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', lineHeight: 1.04, margin: '0 0 16px' }}>
            One click sends the scorecard.
          </h1>
          <p style={{ fontSize: 17, marginBottom: 28 }}>
            Click the button and we will email your Job Leak Scorecard.
          </p>
          <form action={confirmEmailAction}>
            <input type="hidden" name="token" value={token} />
            <button type="submit" className="sg-btn sg-btn-primary">Confirm my email</button>
          </form>
        </div>
      </section>
    </div>
  )
}
