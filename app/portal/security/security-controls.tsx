'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export function SecurityControls({ enabled, verified }: { enabled: boolean; verified: boolean }) {
  const router = useRouter()
  const [enrollment, setEnrollment] = useState<{ totpURI: string; backupCodes: string[] } | null>(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [recovery, setRecovery] = useState(false)
  async function request(path: string, body: Record<string, unknown>) {
    const response = await fetch(`/api/platform-auth/two-factor/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (!response.ok) throw new Error(response.status === 429 ? 'Too many attempts. Wait before retrying.' : 'Unable to verify or change security settings. Check your code and session.')
    return response.json()
  }
  return <>
    {verified && <p role="status">This session has verified MFA. <Link href="/portal">Return to workspaces →</Link></p>}
    {!enabled && !enrollment && <button disabled={pending} type="button" onClick={async () => {
      setPending(true); setMessage('')
      try {
        const result = await request('enable', {})
        if (typeof result.totpURI !== 'string' || !Array.isArray(result.backupCodes)) throw new Error('Enrollment could not be confirmed')
        setEnrollment({ totpURI: result.totpURI, backupCodes: result.backupCodes })
      } catch (error) { setMessage(error instanceof Error ? error.message : 'Enrollment unavailable') }
      finally { setPending(false) }
    }}>{pending ? 'Preparing…' : 'Set up authenticator'}</button>}
    {enrollment && <section className="sg-room-card"><h2>Save your recovery access</h2><p>Open this link on a device with an authenticator, or manually add the secret below. Store your recovery codes before verifying.</p><a href={enrollment.totpURI}>Add to authenticator app</a><label>Manual setup secret<input readOnly value={new URL(enrollment.totpURI).searchParams.get('secret') ?? ''} autoComplete="off" /></label><h3>One-use recovery codes</h3><pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{enrollment.backupCodes.join('\n')}</pre><p>These codes are only shown here during enrollment. They are not saved in browser storage.</p></section>}
    {(enabled || enrollment) && <form onSubmit={async (event) => {
      event.preventDefault(); const data = new FormData(event.currentTarget)
      setPending(true); setMessage('')
      try {
        await request(recovery ? 'verify-backup-code' : 'verify-totp', { code: String(data.get('code')).trim(), trustDevice: false })
        setEnrollment(null); setMessage('Code accepted. Session verification is being refreshed.'); router.refresh()
      } catch (error) { setMessage(error instanceof Error ? error.message : 'Verification unavailable') }
      finally { setPending(false) }
    }}><fieldset disabled={pending}><legend><h2>{recovery ? 'Use a recovery code' : 'Verify authenticator'}</h2></legend><label>{recovery ? 'Recovery code' : 'Six-digit authenticator code'}<input key={String(recovery)} name="code" inputMode={recovery ? 'text' : 'numeric'} autoComplete="one-time-code" required pattern={recovery ? undefined : '[0-9]{6}'} maxLength={recovery ? 128 : 6} /></label>{enrollment && <label className="sg-room-check"><input type="checkbox" required />I saved my recovery codes securely.</label>}<button type="submit">{pending ? 'Verifying…' : 'Verify this session'}</button></fieldset></form>}
    {enabled && <button type="button" disabled={pending} onClick={() => setRecovery((value) => !value)}>{recovery ? 'Use authenticator instead' : 'Use a recovery code instead'}</button>}
    <p role="status">{message}</p>
  </>
}
