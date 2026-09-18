'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { DecisionBrief } from '@/lib/platform/decisions'
import { saveDecisionAction } from './decision-actions'

function Field({ name, label, value, type = 'text', optional = false }: { name: string; label: string; value?: string | number | null; type?: string; optional?: boolean }) {
  return <label>{label}<input name={name} type={type} defaultValue={value ?? ''} required={!optional} maxLength={4000} step={type === 'number' ? 'any' : type === 'datetime-local' ? 1 : undefined} /></label>
}
function LongField({ name, label, value }: { name: string; label: string; value?: string }) {
  return <label>{label}<textarea name={name} defaultValue={value ?? ''} required maxLength={4000} /></label>
}
function Choice({ name, label, value, options }: { name: string; label: string; value?: string; options: [string, string][] }) {
  return <label>{label}<select name={name} defaultValue={value ?? ''} required><option value="" disabled>Choose explicitly</option>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
}

export function DecisionEditor({ tenantId, decisionId, version, brief }: { tenantId: string; decisionId?: string; version?: number; brief?: DecisionBrief }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [evidenceCount, setEvidenceCount] = useState(brief?.evidence.length ?? 1)
  const [optionCount, setOptionCount] = useState(brief?.options.length ?? 2)
  return <form onSubmit={async (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPending(true); setMessage('')
    try {
      const result = await saveDecisionAction(data)
      if (result.ok) { router.push(result.href); router.refresh(); setMessage('Saved as a draft. Review and approval are separate steps.') }
      else setMessage(result.message)
    } catch { setMessage('Connection interrupted. Check the journal before retrying to avoid a duplicate decision.') }
    finally { setPending(false) }
  }}>
    <input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="decisionId" value={decisionId ?? ''} /><input type="hidden" name="version" value={version ?? ''} />
    <input type="hidden" name="evidenceCount" value={evidenceCount} /><input type="hidden" name="optionCount" value={optionCount} />
    <fieldset disabled={pending}><legend><h2>1. Name the decision</h2></legend>
      <Field name="title" label="Short title" value={brief?.title} />
      <LongField name="question" label="What choice must this business make?" value={brief?.question} />
      <Choice name="domain" label="Decision area" value={brief?.domain} options={[
        ['revenue_operations', 'Revenue operations'], ['market_intelligence', 'Market intelligence'], ['customer_mix', 'Customer / service mix'], ['offer', 'Offer'], ['search', 'Search presence'],
      ]} />
      <LongField name="goal" label="What business outcome are we trying to improve?" value={brief?.goal} />
    </fieldset>
    <fieldset disabled={pending} className="sg-room-section"><legend><h2>2. Show your evidence</h2></legend>
      <p>Separate observations from interpretations. An attributed report is not an independently verified fact. All date/time fields below use UTC.</p>
      {Array.from({ length: evidenceCount }, (_, index) => {
        const item = brief?.evidence[index]; const prefix = `evidence.${index}.`
        return <section className="sg-room-card" key={index}><h3>Evidence {index + 1}</h3><input type="hidden" name={`${prefix}id`} value={item?.id ?? ''} />
          <LongField name={`${prefix}statement`} label="What does this evidence tell us?" value={item?.statement} />
          <Choice name={`${prefix}kind`} label="Evidence type" value={item?.kind} options={[
            ['measured', 'Measured — observed in a source system'], ['reported', 'Reported — attributed to someone'], ['inferred', 'Inferred — an interpretation'], ['assumed', 'Assumed — not yet established'],
          ]} />
          <Field name={`${prefix}source`} label="Source / person / record" value={item?.source} />
          <Field name={`${prefix}sourceUrl`} label="Source URL (optional)" value={item?.sourceUrl} type="url" optional />
          <div className="sg-room-grid"><Field name={`${prefix}observedAt`} label="Observed at (UTC)" type="datetime-local" value={item ? new Date(item.observedAt).toISOString().slice(0, 19) : ''} /><Field name={`${prefix}validUntil`} label="Recheck after (UTC)" type="datetime-local" value={item ? new Date(item.validUntil).toISOString().slice(0, 19) : ''} /></div>
          <LongField name={`${prefix}limitations`} label="What does this not establish?" value={item?.limitations} />
        </section>
      })}
      <button type="button" disabled={evidenceCount >= 30} onClick={() => setEvidenceCount((count) => count + 1)}>Add evidence</button>
      <button type="button" disabled={evidenceCount <= 1} onClick={() => setEvidenceCount((count) => count - 1)}>Remove last evidence</button>
    </fieldset>
    <fieldset disabled={pending} className="sg-room-section"><legend><h2>3. Compare the alternatives</h2></legend><p>Include exactly one option to do nothing. State its downside as carefully as the proposed action’s. Cost ceilings are in USD cents.</p>
      {Array.from({ length: optionCount }, (_, index) => {
        const option = brief?.options[index]; const prefix = `options.${index}.`
        return <section key={index} className="sg-room-card"><h3>Option {index + 1}</h3><input type="hidden" name={`${prefix}id`} value={option?.id ?? ''} />
          <Choice name={`${prefix}kind`} label="Option type" value={option?.kind} options={[[ 'act', 'Take action' ], [ 'do_nothing', 'Do nothing / keep current course' ]]} />
          <Field name={`${prefix}label`} label="Option name" value={option?.label} />
          {(['rationale', 'upside', 'downside', 'capacityImpact', 'reversibility'] as const).map((key) => <LongField key={key} name={prefix + key} label={{ rationale: 'Why consider it?', upside: 'Potential upside (not a promise)', downside: 'Downside / failure risk', capacityImpact: 'Capacity and workload impact', reversibility: 'How can we undo or stop it?' }[key]} value={option?.[key]} />)}
          <div className="sg-room-grid"><Field name={`${prefix}costCeilingCents`} label="Maximum incremental cost (USD cents; 0 if none)" value={option?.costCeilingCents} type="number" /><Field name={`${prefix}ownerHours`} label="Owner hours required" value={option?.ownerHours} type="number" /></div>
        </section>
      })}
      <button type="button" disabled={optionCount >= 3} onClick={() => setOptionCount(3)}>Add third option</button>
      <button type="button" disabled={optionCount <= 2} onClick={() => setOptionCount(2)}>Remove third option</button>
      <Choice name="recommendedOptionIndex" label="Which option do you recommend?" value={brief ? String(brief.options.findIndex((option) => option.id === brief.recommendedOptionId)) : undefined} options={Array.from({ length: optionCount }, (_, index) => [String(index), `Option ${index + 1}`])} />
      <LongField name="recommendation" label="Why this option over the alternatives?" value={brief?.recommendation} />
      <LongField name="uncertainty" label="What remains uncertain?" value={brief?.uncertainty} />
      <LongField name="whatWouldChangeOurMind" label="What evidence would change your mind?" value={brief?.whatWouldChangeOurMind} />
    </fieldset>
    <fieldset disabled={pending} className="sg-room-section"><legend><h2>4. Set the limits and review</h2></legend>
      <div className="sg-room-grid"><Field name="owner" label="Accountable person" value={brief?.owner} /><Field name="reviewAt" label="Review date and time (UTC)" type="datetime-local" value={brief ? new Date(brief.reviewAt).toISOString().slice(0, 19) : ''} /></div>
      <Field name="success.metric" label="Success metric" value={brief?.success.metric} />
      <div className="sg-room-grid"><Field name="success.unit" label="Metric unit (e.g. minutes, qualified calls)" value={brief?.success.unit} /><Field name="success.baseline" label="Measured baseline (leave empty if unknown)" type="number" value={brief?.success.baseline} optional /><Field name="success.target" label="Target value" type="number" value={brief?.success.target} /></div>
      <Choice name="success.direction" label="Desired direction" value={brief?.success.direction} options={[[ 'increase', 'Increase' ], [ 'decrease', 'Decrease' ]]} />
      <Field name="success.source" label="Where will the result be measured?" value={brief?.success.source} />
      <LongField name="stopCondition" label="When must we stop the experiment?" value={brief?.stopCondition} />
      <LongField name="learningQuestion" label="What do you want to learn even if the target is missed?" value={brief?.learningQuestion} />
      <p>Saving {brief ? 'creates a new version and invalidates previous approval' : 'creates a draft'}. This does not authorize external execution.</p>
      <button type="submit">{pending ? 'Saving…' : 'Save decision draft'}</button>
    </fieldset><p role="status" className="sg-room-error">{message}</p>
  </form>
}
