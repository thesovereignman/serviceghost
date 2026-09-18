'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { changeConnectionAction } from './connection-actions'

export function ConnectionControls({ tenantId, version, locationId, mode }: { tenantId: string; version: number; locationId?: string; mode: 'authorize' | 'revoke' }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  return <form onSubmit={async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    // Remove secrets from the visible input immediately, including on failure.
    const token = form.elements.namedItem('accessToken')
    if (token instanceof HTMLInputElement) token.value = ''
    setPending(true); setMessage('')
    try {
      const result = await changeConnectionAction(data)
      if (result.ok) { setMessage(mode === 'revoke' ? 'Access revoked in SG.' : 'Read authorization saved. Provider access is not yet verified.'); router.refresh() }
      else setMessage(result.message)
    } catch { setMessage('Connection interrupted. Reload to verify the saved state before retrying.') }
    finally { data.delete('accessToken'); setPending(false) }
  }}>
    <input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="expectedVersion" value={version} /><input type="hidden" name="mode" value={mode} />
    <fieldset disabled={pending}>
      {mode === 'authorize' && <><label>Customer GHL location ID<input name="locationId" required pattern="[A-Za-z0-9_-]{1,200}" defaultValue={locationId ?? ''} autoComplete="off" /></label><label>Customer private integration token<input type="password" name="accessToken" required maxLength={10000} autoComplete="off" spellCheck={false} /></label><p>Use this customer’s sub-account token with opportunities.readonly access. Do not use SG’s sales-location token. SG does not need write access for this connection.</p></>}
      <label className="sg-room-check"><input type="checkbox" name="acknowledge" value="yes" required />{mode === 'authorize' ? 'I own or am authorized to connect this customer location. I authorize SG to read its opportunity data; this does not authorize sending, publishing, or spending.' : 'Revoke SG’s access using this saved connection. I understand this does not revoke the token at HighLevel or erase historical snapshots/backups.'}</label>
      <button type="submit" disabled={pending}>{pending ? 'Saving…' : mode === 'authorize' ? 'Authorize customer CRM reads' : 'Revoke saved connection'}</button>
    </fieldset><p role="status">{message}</p>
  </form>
}
