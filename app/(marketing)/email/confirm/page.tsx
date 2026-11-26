import { headers } from 'next/headers'
import { noIndexMetadata } from '@/lib/seo/metadata'
import { completeScorecardOptIn, type OptInStatus } from '@/lib/email/opt-in'
import { EmailConfirmView } from '@/components/marketing/email-confirm-view'
import { confirmEmailAction } from './actions'

export const dynamic = 'force-dynamic'

export const metadata = noIndexMetadata(
  'Confirm your email',
  'Confirm your email to receive your Job Leak Scorecard.'
)

function isPrefetch(headerList: Headers): boolean {
  const purpose = [
    headerList.get('purpose'),
    headerList.get('sec-purpose'),
    headerList.get('x-purpose'),
    headerList.get('x-moz'),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return purpose.includes('prefetch') || purpose.includes('preview')
}

export default async function ConfirmEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const params = await searchParams
  const token = Array.isArray(params.token) ? params.token[0] : params.token
  if (!token) return <EmailConfirmView status="invalid" />

  const headerList = await headers()
  if (isPrefetch(headerList)) {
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

  let status: OptInStatus = 'error'
  try {
    status = (await completeScorecardOptIn(token)).status
  } catch {
    status = 'error'
  }
  return <EmailConfirmView status={status} />
}
