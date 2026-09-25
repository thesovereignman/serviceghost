'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { operatorAssessmentAction } from './actions'
import type { AssessmentPlan } from '@/lib/assessment/repository'

const stages = [
  ['requested', 'Requested'], ['teaser_ready', 'Scorecard ready'], ['booked', 'Call booked'], ['attended', 'Assessment attended'], ['qualified', 'Qualified'], ['assessment_complete', 'Assessment complete'], ['proposal', 'Proposal made'], ['won', 'Paid'], ['delivered', 'Delivered'], ['retained', 'Retained'], ['lost', 'Lost'], ['not_fit', 'No offer fit'],
] as const
const blankAction = () => ({ title: '', owner: '', dueDay: 30, successMeasure: '', evidence: '', tradeoff: '', effortEstimate: '' })

function useOperatorAction(caseId: string) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  function run(input: Record<string, unknown>, success: string) {
    setMessage(null)
    startTransition(async () => {
      try {
        const result = await operatorAssessmentAction({ caseId, ...input })
        if (!result.ok) { setMessage({ ok: false, text: result.error || 'The change could not be saved.' }); return }
        setMessage({ ok: true, text: success })
        router.refresh()
      } catch { setMessage({ ok: false, text: 'The change could not be saved. Check your session and try again.' }) }
    })
  }
  return { pending, run, feedback: message && <p role={message.ok ? 'status' : 'alert'} className={message.ok ? undefined : 'sg-room-error'}>{message.text}</p> }
}

export function AssessmentOperations({ caseId, stage, status, hasResult, eligibility }: { caseId: string; stage: string; status: string; hasResult: boolean; eligibility: string | null }) {
  const { pending, run, feedback } = useOperatorAction(caseId)
  return <section className="sg-room-section"><h2>Move the work forward</h2>{feedback}
    <div className="sg-room-grid">
      <form action={(form) => run({ action: 'stage', stage: form.get('stage'), note: form.get('note') }, 'Stage recorded.')}><h3>Record the outcome</h3><label>Stage<select name="stage" defaultValue={stage}>{stage === 'plan_released' && <option value="plan_released" disabled>Plan released</option>}{stages.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Evidence, qualification, or loss reason<textarea name="note" maxLength={2000} required /></label><button disabled={pending}>Save outcome</button></form>
      <form action={(form) => run({ action: 'record_time', minutes: Number(form.get('minutes')), note: form.get('note') }, 'Time added.')}><h3>Record all assessment time</h3><label>Minutes<input name="minutes" type="number" min={1} max={480} required /></label><label>Activity<textarea name="note" placeholder="Preparation, call, follow-up, or corrections" maxLength={2000} required /></label><button disabled={pending}>Add time</button></form>
      <form action={(form) => run({ action: String(form.get('action')), note: form.get('note') }, 'Review decision saved.')}><h3>Review scorecard evidence</h3><p>Current state: {status}. A hold stays in place, even through a new website collection, until you approve. Approval releases the saved observations and queues the emails the hold paused.</p><label>Decision<select name="action"><option value="hold">Hold for review</option><option value="retry_collection">Retry website collection</option><option value="suppress">Stop automatic email</option>{hasResult && <option value="approve_result">Approve existing result</option>}</select></label><label>What did you verify?<textarea name="note" maxLength={2000} required /></label><button disabled={pending}>Save review decision</button></form>
      {eligibility !== null && <form action={(form) => run({ action: 'set_eligibility', eligibility: form.get('eligibility'), note: form.get('note') }, 'Eligibility saved and the evidence scored again. Nothing was sent.')}><h3>Set eligibility and re-score</h3><p>Collected eligibility: {eligibility}. Choose whether this is a supported local-service business; the saved evidence is scored again. Nothing is sent: approve the result to release it. Not eligible holds the case and cancels its queued email.</p><label>Eligibility<select name="eligibility" defaultValue={eligibility === 'ineligible' ? 'ineligible' : 'eligible'}><option value="eligible">Eligible: a supported local-service business</option><option value="ineligible">Not eligible</option></select></label><label>What did you check on the site?<textarea name="note" maxLength={2000} required /></label><button disabled={pending}>Save eligibility and re-score</button></form>}
    </div>
  </section>
}

export function AssessmentContactLink({ caseId, contactId, locationId }: { caseId: string; contactId: string | null; locationId: string | null }) {
  const { pending, run, feedback } = useOperatorAction(caseId)
  return <details className="sg-room-section"><summary>Link the sales calendar contact</summary><p>Use the matching contact in the verified Service Ghost sales location. This connects booking events to this assessment. Check the owner and business before linking.</p><form action={(form) => run({ action: 'link_contact', contactId: form.get('contactId'), locationId: form.get('locationId'), note: form.get('note') }, 'Sales contact linked.')}><label>Sales contact ID<input name="contactId" defaultValue={contactId || ''} maxLength={200} required /></label><label>Sales location ID<input name="locationId" defaultValue={locationId || ''} maxLength={200} required /></label><label>Matching evidence<textarea name="note" maxLength={2000} required /></label><button disabled={pending}>Link contact</button>{feedback}</form><button type="button" disabled={pending} onClick={() => run({ action: 'resolve_events' }, 'Matching pending events checked.')}>Recheck pending booking events</button></details>
}

export function OperatorQuestionnaire({ caseId, initial }: { caseId: string; initial: Record<string, string> | null }) {
  const { pending, run, feedback } = useOperatorAction(caseId)
  const fields = [['priority', 'Owner’s priority'], ['inquirySource', 'Best enquiry sources'], ['inquiryVolume', 'Enquiry volume and period'], ['responseProcess', 'Response and follow-up process'], ['constraint', 'Capacity and other constraints'], ['decisionMaker', 'Decision makers']] as const
  return <details className="sg-room-section"><summary>{initial ? 'Review or correct owner answers' : 'Capture the owner’s answers on the call'}</summary><p>Record what the owner actually says. Keep unknowns explicit. These answers are visible in their private assessment.</p><form action={(form) => run({ action: 'save_questionnaire', answers: Object.fromEntries(fields.map(([key]) => [key, String(form.get(key) ?? '')])), note: 'Owner answers recorded or corrected during assessment.' }, 'Owner answers saved.')}>
    {fields.map(([key, label]) => <label key={key}>{label}<textarea name={key} defaultValue={initial?.[key] || ''} required={key === 'priority'} maxLength={2000} /></label>)}<button disabled={pending}>Save owner answers</button>{feedback}</form></details>
}

export function AssessmentPlanEditor({ caseId, initial, version, released, hasQuestionnaire }: { caseId: string; initial: AssessmentPlan | null; version: number; released: boolean; hasQuestionnaire: boolean }) {
  const { pending, run, feedback } = useOperatorAction(caseId)
  const [actions, setActions] = useState(initial?.actions || [blankAction()])
  function save(form: FormData) {
    const plan = {
      summary: String(form.get('summary') || ''),
      actions: actions.map((_, index) => ({ title: String(form.get(`title_${index}`) || ''), owner: String(form.get(`owner_${index}`) || ''), dueDay: Number(form.get(`dueDay_${index}`)), successMeasure: String(form.get(`successMeasure_${index}`) || ''), evidence: String(form.get(`evidence_${index}`) || ''), tradeoff: String(form.get(`tradeoff_${index}`) || ''), effortEstimate: String(form.get(`effortEstimate_${index}`) || '') })),
      assumptions: String(form.get('assumptions') || '').split('\n').map((line) => line.trim()).filter(Boolean),
    }
    run({ action: 'save_plan', plan }, 'New draft version saved. Review this version before releasing it.')
  }
  return <section className="sg-room-section"><h2>Prepare the 30-day plan</h2><p>Up to three priorities. Saving creates a private draft. Release only after reviewing the evidence and the owner’s answers.</p>{feedback}
    <form action={save}>
      <label>Assessment summary<textarea name="summary" defaultValue={initial?.summary || ''} required maxLength={3000} /></label>
      {actions.map((action, index) => <fieldset key={index} className="sg-room-card" style={{ margin: '20px 0' }}><legend>Priority {index + 1}</legend>
        <label>Action to take<input name={`title_${index}`} defaultValue={action.title} required maxLength={300} /></label>
        <div className="sg-room-grid"><label>Accountable owner<input name={`owner_${index}`} defaultValue={action.owner} required maxLength={200} /></label><label>Due by day<input name={`dueDay_${index}`} defaultValue={action.dueDay} type="number" min={1} max={30} required /></label></div>
        <label>What success looks like<textarea name={`successMeasure_${index}`} defaultValue={action.successMeasure} required maxLength={1000} /></label>
        <label>Evidence or owner statement supporting this priority<textarea name={`evidence_${index}`} defaultValue={action.evidence} required maxLength={2000} /></label>
        <label>Estimated effort and resources<textarea name={`effortEstimate_${index}`} defaultValue={action.effortEstimate} required maxLength={500} placeholder="Who needs how much time, which access, and what costs? Label estimates." /></label>
        <label>Tradeoff, cost, or alternative<textarea name={`tradeoff_${index}`} defaultValue={action.tradeoff} required maxLength={1000} /></label>
      </fieldset>)}
      <button type="button" disabled={pending || actions.length >= 3} onClick={() => setActions([...actions, blankAction()])}>Add a priority</button><button type="button" disabled={pending || actions.length <= 1} onClick={() => setActions(actions.slice(0, -1))}>Remove last priority</button>
      <label>Assumptions still to verify (one per line)<textarea name="assumptions" defaultValue={initial?.assumptions.join('\n') || ''} maxLength={5000} /></label>
      <button disabled={pending}>Save new draft version</button>
    </form>
    {version > 0 && <div className="sg-room-card" style={{ marginTop: 24 }}><h3>Release saved version {version}</h3><p>{released ? 'This version has already been released to the owner.' : 'The saved version below this editor is what will be released. Unsaved edits above are not included.'}</p>{!hasQuestionnaire && <p className="sg-room-error">Record the owner’s answers before releasing a plan.</p>}{!released && <form action={(form) => run({ action: 'release_plan', expectedVersion: version, note: form.get('note') }, 'The reviewed plan was released and its email was queued.')}><label>Review note<textarea name="note" placeholder="State what you verified and any remaining uncertainty." required maxLength={2000} /></label><label className="sg-room-check"><input type="checkbox" required />I reviewed the saved version and checked that its priorities are supported by the evidence and owner answers.</label><button disabled={pending || !hasQuestionnaire}>Release saved version {version}</button></form>}</div>}
  </section>
}

export function AssessmentEconomics({ caseId, costCents, cashCollectedCents, fulfillmentCostCents, acquisitionCostCents }: { caseId: string; costCents: number; cashCollectedCents: number; fulfillmentCostCents: number; acquisitionCostCents: number }) {
  const { pending, run, feedback } = useOperatorAction(caseId)
  const totals = [['cashCollectedCents', 'Cash received', cashCollectedCents], ['costCents', 'Assessment tool and provider cost', costCents], ['fulfillmentCostCents', 'Fulfillment cost, including delivery labor', fulfillmentCostCents], ['acquisitionCostCents', 'Allocated acquisition cost', acquisitionCostCents]] as const
  return <details className="sg-room-section"><summary>Record cash and costs</summary><p>Enter cumulative totals in US dollars. These replace the previous totals; do not enter only the latest payment. Use collected cash, not proposal value. Assessment labor is tracked separately in minutes.</p><form action={(form) => run({ action: 'record_economics', ...Object.fromEntries(totals.map(([key]) => [key, Math.round(Number(form.get(key)) * 100)])), note: form.get('note') }, 'Cumulative economics saved.')}>
    <div className="sg-room-grid">{totals.map(([key, label, cents]) => <label key={key}>{label} (USD)<input name={key} type="number" min={0} step="0.01" defaultValue={(cents / 100).toFixed(2)} required /></label>)}</div><label>Source and reason for this update<textarea name="note" maxLength={2000} required placeholder="Payment reference, cost record, allocation method, and period." /></label><button disabled={pending}>Save cumulative totals</button>{feedback}</form></details>
}

/** P15: put an uncertain, failed or cancelled email back in the queue, with an audit note. */
export function OutboxRequeue({ caseId, outboxId, state }: { caseId: string; outboxId: string; state: string }) {
  const { pending, run, feedback } = useOperatorAction(caseId)
  return <form action={(form) => run({ action: 'requeue_email', outboxId, note: form.get('note') }, 'Email queued again. The next sweep checks it and sends it if it is still allowed.')}>
    {state === 'uncertain' && <p className="sg-room-error">SES may already have accepted this email. Requeue only after the SES events and the send log show it was not accepted; otherwise the owner gets it twice. The guard sends one email per message a day, so a requeued email waits until 24 hours after the uncertain attempt.</p>}
    <label>Why is it safe to send again?<textarea name="note" maxLength={2000} required /></label><button disabled={pending}>Requeue this email</button>{feedback}</form>
}
