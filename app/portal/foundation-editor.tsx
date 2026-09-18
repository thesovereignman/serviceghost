'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { BusinessFoundation } from '@/lib/platform/business-foundation'
import { foundationMeasures, foundationSections } from '@/lib/platform/foundation-fields'
import { foundationAction } from './foundation-actions'

function valueAt(content: BusinessFoundation | undefined, path: string): string {
  let value: unknown = content
  for (const part of path.split('.')) value = value && typeof value === 'object' ? (value as Record<string, unknown>)[part] : undefined
  return value === null || value === undefined ? '' : String(value)
}

export function FoundationEditor({ tenantId, version, content, readOnly = false }: { tenantId: string; version: number; content?: BusinessFoundation; readOnly?: boolean }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const text = (path: string, label: string) => <label key={path}>{label}<textarea name={path} required maxLength={4000} defaultValue={valueAt(content, path)} /></label>
  return <form onSubmit={async (event) => {
    event.preventDefault(); setPending(true); setError('')
    try { const result = await foundationAction(new FormData(event.currentTarget)); if (!result.ok) setError(result.message); else { router.push(`/portal/${tenantId}/foundation`); router.refresh() } }
    catch { setError('Connection interrupted. Reload to check whether your version was saved before retrying.') }
    finally { setPending(false) }
  }}>
    <input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="expectedVersion" value={version} /><input type="hidden" name="mode" value="save" />
    <fieldset disabled={readOnly || pending}>
      {foundationSections.map((section) => <section className="sg-room-section" key={section.key}><h2>{section.label}</h2><div className="sg-room-grid">{section.fields.map(([key, label]) => text(`${section.key}.${key}`, label))}</div></section>)}
      <section className="sg-room-section"><h2>Economics and capacity</h2><p>Leave an unknown value blank and select Unknown. Record estimates as Assumed, owner statements as Reported, and sourced records as Measured. Amounts are currency units, not cents. Adjust job units to match your business.</p>
        <label>Currency code<input name="economics.currency" required pattern="[A-Z]{3}" defaultValue={content?.economics.currency ?? 'USD'} /></label>
        <div className="sg-room-grid">{foundationMeasures.map(([path, label, unit]) => <section key={path} className="sg-room-card"><h3>{label}</h3>
          <label>{label}: value<input name={`${path}.value`} type="number" min="0" step="any" defaultValue={valueAt(content, `${path}.value`)} /></label>
          <label>{label}: unit<input name={`${path}.unit`} required defaultValue={valueAt(content, `${path}.unit`) || unit} /></label>
          <label>{label}: basis<select name={`${path}.basis`} defaultValue={valueAt(content, `${path}.basis`) || 'unknown'}>{['unknown', 'reported', 'measured', 'assumed'].map((basis) => <option key={basis} value={basis}>{basis}</option>)}</select></label>
          {text(`${path}.source`, `${label}: source or reason unknown`)}
          <label>{label}: observed at (UTC)<input name={`${path}.observedAt`} type="datetime-local" step="1" defaultValue={valueAt(content, `${path}.observedAt`) ? new Date(valueAt(content, `${path}.observedAt`)).toISOString().slice(0, 19) : ''} /></label>
          {text(`${path}.limitations`, `${label}: limitations`)}
        </section>)}</div>{text('capacity.constraints', 'Fulfillment and staffing constraints')}
      </section>
      <section className="sg-room-section"><h2>One business outcome</h2>{text('goal.metric', 'Goal metric')}<label>Target (in baseline units)<input name="goal.target" required type="number" min="0" step="any" defaultValue={valueAt(content, 'goal.target')} /></label>
        <label>Direction<select name="goal.direction" defaultValue={content?.goal.direction ?? 'increase'}><option value="increase">Increase</option><option value="decrease">Decrease</option></select></label>
        <label>Goal deadline (UTC)<input name="goal.dueAt" required type="datetime-local" step="1" defaultValue={content ? new Date(content.goal.dueAt).toISOString().slice(0, 19) : ''} /></label>
        {text('goal.whyItMatters', 'Why this outcome matters')}{text('nonNegotiables', 'Non-negotiables')}
      </section>
      {!readOnly && <button disabled={pending} type="submit">{pending ? 'Saving…' : 'Save new context version'}</button>}
    </fieldset>{error && <p className="sg-room-error" role="alert">{error}</p>}
  </form>
}

export function FoundationConfirmation({ tenantId, version, contentHash }: { tenantId: string; version: number; contentHash: string }) {
  const router = useRouter(); const [pending, setPending] = useState(false); const [error, setError] = useState('')
  return <form onSubmit={async (event) => {
    event.preventDefault(); setPending(true); setError('')
    try { const result = await foundationAction(new FormData(event.currentTarget)); if (!result.ok) setError(result.message); else router.refresh() }
    catch { setError('Confirmation could not be verified. Reload to check its status.') } finally { setPending(false) }
  }}><input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="expectedVersion" value={version} /><input type="hidden" name="contentHash" value={contentHash} /><input type="hidden" name="mode" value="confirm" />
    <label className="sg-room-check"><input required type="checkbox" name="acknowledge" value="yes" />I reviewed this saved version and its unknowns and assumptions. Confirmation does not approve spending or publishing.</label>
    <button disabled={pending}>Confirm context version {version}</button>{error && <p role="alert" className="sg-room-error">{error}</p>}
  </form>
}
