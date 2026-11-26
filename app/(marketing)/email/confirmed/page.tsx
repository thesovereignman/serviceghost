import { noIndexMetadata } from '@/lib/seo/metadata'
import { EmailConfirmView } from '@/components/marketing/email-confirm-view'
import type { OptInStatus } from '@/lib/email/opt-in'

export const metadata = noIndexMetadata(
  'Email confirmed',
  'Your Job Leak Scorecard email is on its way.'
)

const STATUSES = new Set<OptInStatus>(['confirmed', 'already', 'expired', 'invalid', 'error'])

export default async function EmailConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const resolved = STATUSES.has(status as OptInStatus) ? (status as OptInStatus) : 'invalid'
  return <EmailConfirmView status={resolved} />
}
