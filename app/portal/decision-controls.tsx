'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { DecisionStatus } from '@/lib/platform/decisions'
import { transitionDecisionAction } from './decision-actions'

const actions: Record<DecisionStatus, [string, string][]> = {
  draft: [['in_review', 'Submit for owner review'], ['cancelled', 'Cancel decision']],
  in_review: [['approved', 'Approve this recommendation and its limits'], ['rejected', 'Reject recommendation'], ['cancelled', 'Cancel decision']],
  approved: [['running', 'Record that the bounded experiment has started'], ['cancelled', 'Cancel decision']],
  running: [['reviewed', 'Record the outcome and lesson'], ['cancelled', 'Stop and cancel experiment']],
  reviewed: [], rejected: [], cancelled: [],
}

export function DecisionControls({ tenantId, decisionId, version, contentHash, status, role }: { tenantId: string; decisionId: string; version: number; contentHash: string; status: DecisionStatus; role: 'owner' | 'sg_operator' }) {
  const router = useRouter()
  const [selected, setSelected] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const availableActions = actions[status].filter(([action]) => role === 'owner' || !['approved', 'rejected'].includes(action))
  if (!availableActions.length) return <p>This decision is {status}. Its history is preserved.</p>
  return <form onSubmit={async (event) => {
    event.preventDefault(); const data = new FormData(event.currentTarget)
    setPending(true); setMessage('')
    try {
      const result = await transitionDecisionAction(data)
      if (result.ok) { setSelected(''); setMessage('Recorded.'); router.refresh() }
      else setMessage(result.message)
    } catch { setMessage('Connection interrupted. Refresh to check the decision’s current state before retrying.') }
    finally { setPending(false) }
  }}>
    <input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="decisionId" value={decisionId} /><input type="hidden" name="version" value={version} /><input type="hidden" name="contentHash" value={contentHash} />
    <fieldset disabled={pending}><legend><h2>Record your next step</h2></legend>
      <label>Action<select name="to" required value={selected} onChange={(event) => setSelected(event.target.value)}><option value="" disabled>Choose explicitly</option>{availableActions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Reason / execution note<textarea name="note" required maxLength={4000} /></label>
      {selected === 'approved' && <label className="sg-room-check"><input type="checkbox" name="acknowledge" value="yes" required />I reviewed version {version}, its evidence, recommendation, cost, owner time, stop condition and review date. This is not permission to publish, send messages, change prices or spend.</label>}
      {selected === 'running' && <p>This records a start, not an automated action. Confirm the required operational approvals separately before starting any external work.</p>}
      {selected === 'reviewed' && <>
        <div className="sg-room-grid"><label>Result observed at (UTC)<input name="observedAt" type="datetime-local" step="1" required /></label><label>Actual measured value (blank if unavailable)<input name="actual" type="number" step="any" /></label></div>
        <label>Measurement source<input name="source" required maxLength={4000} /></label>
        <label>Result<select name="outcome" defaultValue="" required><option value="" disabled>Choose explicitly</option><option value="met">Met the approved target</option><option value="not_met">Did not meet the approved target</option><option value="inconclusive">Inconclusive / insufficient evidence</option></select></label>
        <label>What happened?<textarea name="explanation" required maxLength={4000} /></label>
        <label>What else could explain the result?<textarea name="confounders" required maxLength={4000} /></label>
        <label>What will you carry into the next decision?<textarea name="lesson" required maxLength={4000} /></label>
        <label>Next move<select name="nextMove" defaultValue="" required><option value="" disabled>Choose explicitly</option><option value="continue">Continue</option><option value="change">Change approach</option><option value="stop">Stop</option><option value="collect_more_evidence">Collect more evidence</option></select></label>
        <p>A favorable outcome does not establish that this experiment caused it. Preserve confounders and uncertainty.</p>
      </>}
      <button disabled={!selected} type="submit">{pending ? 'Recording…' : 'Record decision step'}</button>
    </fieldset><p role="status">{message}</p>
  </form>
}
