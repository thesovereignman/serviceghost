'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { requestSyncAction } from './sync-actions'

export function SyncControls({ tenantId, connectionVersion }: { tenantId: string; connectionVersion: number }) {
  const router = useRouter()
  // One key per attempt: a retry after a failed or lost response resolves to the
  // same queued job instead of queuing a second read.
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID())
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  return <form onSubmit={async (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPending(true); setMessage('')
    try {
      const result = await requestSyncAction(data)
      if (result.ok) { setMessage('Collection queued. Nothing is collected until the worker runs; this page shows the retrieval date when it does.'); setRequestKey(crypto.randomUUID()); router.refresh() }
      else setMessage(result.message)
    } catch { setMessage('Connection interrupted. Reload to check whether the collection was queued before retrying.') }
    finally { setPending(false) }
  }}>
    <input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="connectionVersion" value={connectionVersion} /><input type="hidden" name="requestKey" value={requestKey} />
    <fieldset disabled={pending}>
      <p>SG reads this location’s opportunity records with the token you authorized. This does not send, publish, spend or change anything in your CRM.</p>
      <button type="submit" disabled={pending}>{pending ? 'Queueing…' : 'Request a collection'}</button>
    </fieldset><p role="status">{message}</p>
  </form>
}
