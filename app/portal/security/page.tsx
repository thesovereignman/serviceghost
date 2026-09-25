import Link from 'next/link'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { platformAuth, platformEnabled } from '@/lib/platform/auth'
import { hasSessionMfa } from '@/lib/platform/mfa'
import { SecurityControls } from './security-controls'

export default async function SecurityPage() {
  if (!platformEnabled()) notFound()
  const identity = await platformAuth().api.getSession({ headers: await headers() })
  if (!identity?.user.emailVerified) redirect('/portal/sign-in')
  const verified = await hasSessionMfa(identity.session.id, identity.user.id)
  return <section className="sg-room-narrow"><Link href="/portal">← Workspaces</Link><h1>Verify the person behind the session.</h1><p>Operator access requires an authenticator check for this session. Verification expires after 30 minutes and does not carry over to a new sign-in.</p><SecurityControls enabled={Boolean(identity.user.twoFactorEnabled)} verified={verified} /><p className="sg-room-muted">Keep recovery codes in your password manager. If both your authenticator and recovery codes are lost, access stays closed pending an identity-verified recovery process.</p></section>
}
