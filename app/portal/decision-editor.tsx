'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { DecisionBrief, Evidence } from '@/lib/platform/decisions'
import type { CollectedEvidence } from '@/lib/platform/snapshot-evidence'
import { saveDecisionAction } from './decision-actions'

/** Everything a decision page may show about the retrieval an owner could
 * attach. Scalars only — no snapshot jsonb, no records, no stage identifiers. */
export type AttachableSnapshot =
  | { state: 'none' }
  | { state: 'unreadable'; storedAt: string }
  | { state: 'ready'; retrieval: 'fresh' | 'stale' | 'unreadable_time' | 'stored_before_retrieved'; storedAt: string
      evidence: CollectedEvidence
      display: { asOf: string; coverage: 'complete' | 'partial'; retrievedCount: number
        counts: { open: number; won: number; lost: number; abandoned: number }
        agingOpen: number; unknownOpenStageAge: number; missingValues: number; stageAgeDays: number; limitations: string[] } }

type EvidenceRow = { key: string; item?: Evidence; bound?: CollectedEvidence }

function coverageText(coverage: 'complete' | 'partial') {
  return coverage === 'complete' ? 'Traversal reached an empty page' : 'Partial — page budget reached'
}

/** The retrieval an owner can attach, described in the terms the data supports.
 * A saved authorization is not data, and a dated retrieval is not a result. */
function CollectionCard({ tenantId, collected, onAttach, canAttach }: { tenantId: string; collected: AttachableSnapshot; onAttach: () => void; canAttach: boolean }) {
  const request = <Link href={`/portal/${tenantId}/connections`}>Request a collection →</Link>
  if (collected.state === 'none') {
    return <section className="sg-room-card"><h3>Your collected CRM data</h3>
      <p>Nothing collected yet. A saved authorization is not data. {request} — the retrieval date appears here once the collection worker runs.</p>
      <p>Anything you type below is your own report, not a measurement.</p></section>
  }
  if (collected.state === 'unreadable' || collected.retrieval === 'unreadable_time') {
    return <section className="sg-room-card"><h3>Your collected CRM data</h3>
      <p className="sg-room-error">The stored retrieval from {collected.storedAt} could not be read. Request another collection before using it as evidence.</p>{request}</section>
  }
  if (collected.retrieval === 'stored_before_retrieved') {
    return <section className="sg-room-card"><h3>Your collected CRM data</h3>
      <p className="sg-room-error">This retrieval reports a retrieval time later than when it was stored, so its date cannot be trusted. Request another collection before using it as evidence.</p>{request}</section>
  }
  const { display, evidence, retrieval } = collected
  return <section className="sg-room-card"><h3>Your collected CRM data</h3>
    <p className="sg-room-status">Retrieved {evidence.observedAt} (UTC) · {coverageText(display.coverage)} · {display.retrievedCount} opportunity records{retrieval === 'fresh' ? ' · Collected within the last day.' : ''}</p>
    <p>Open {display.counts.open} · Won {display.counts.won} · Lost {display.counts.lost} · Abandoned {display.counts.abandoned}</p>
    <p>Open and unchanged for {display.stageAgeDays}+ days: {display.agingOpen}. Open with unknown stage age: {display.unknownOpenStageAge}. Records with no value recorded: {display.missingValues}.</p>
    <p>These are CRM record counts, not collected cash, deposits, profit, unique customers or attribution.</p>
    <p>A collected retrieval expires one day after it was retrieved. Submit for review, approve and start within that day, or collect again and revise this decision.</p>
    {retrieval === 'stale' && <><p className="sg-room-error">This retrieval is over a day old. Treat it as dated evidence, not your current pipeline. You can attach it to this draft, but you cannot submit it for review, approve it or start it until you collect again.</p>{request}</>}
    <button type="button" onClick={onAttach} disabled={!canAttach}>Attach the collected retrieval</button>
  </section>
}

function Field({ name, label, value, type = 'text', optional = false }: { name: string; label: string; value?: string | number | null; type?: string; optional?: boolean }) {
  return <label>{label}<input name={name} type={type} defaultValue={value ?? ''} required={!optional} maxLength={4000} step={type === 'number' ? 'any' : type === 'datetime-local' ? 1 : undefined} /></label>
}
function LongField({ name, label, value }: { name: string; label: string; value?: string }) {
  return <label>{label}<textarea name={name} defaultValue={value ?? ''} required maxLength={4000} /></label>
}
function Choice({ name, label, value, options }: { name: string; label: string; value?: string; options: [string, string][] }) {
  return <label>{label}<select name={name} defaultValue={value ?? ''} required><option value="" disabled>Choose explicitly</option>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
}

export function DecisionEditor({ tenantId, decisionId, version, brief, collected = { state: 'none' } }: { tenantId: string; decisionId?: string; version?: number; brief?: DecisionBrief; collected?: AttachableSnapshot }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  // Keyed rows: a row's identity, its hidden id and its typed text can never
  // desync, and a bound row can be removed or replaced without shifting indexes.
  const [rows, setRows] = useState<EvidenceRow[]>(() => brief?.evidence.map((item) => ({
    key: item.id, item, bound: item.snapshotId ? (item as CollectedEvidence) : undefined,
  })) ?? [{ key: crypto.randomUUID() }])
  const boundRow = rows.find((row) => row.bound)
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
    <input type="hidden" name="evidenceCount" value={rows.length} /><input type="hidden" name="optionCount" value={optionCount} />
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
      <CollectionCard tenantId={tenantId} collected={collected} canAttach={!boundRow && rows.length < 30}
        onAttach={() => collected.state === 'ready' && setRows((current) => [...current, { key: crypto.randomUUID(), bound: collected.evidence }])} />
      {rows.map((row, index) => {
        const prefix = `evidence.${index}.`
        if (row.bound) {
          const bound = row.bound
          // Generated, never typed. Hidden inputs carry exactly what the server
          // will re-derive and byte-compare; the instants travel at full
          // precision, never through a datetime-local field.
          return <section className="sg-room-card" key={row.key}><h3>Evidence {index + 1} · Collected retrieval</h3>
            <input type="hidden" name={`${prefix}id`} value={row.item?.id ?? ''} />
            {(['snapshotId', 'kind', 'statement', 'source', 'observedAt', 'validUntil', 'limitations'] as const).map((field) =>
              <input key={field} type="hidden" name={prefix + field} value={bound[field]} />)}
            <p>{bound.statement}</p>
            <p>Source: {bound.source}</p>
            <p>Retrieved {bound.observedAt} (UTC) · Recheck after {bound.validUntil} (UTC)</p>
            <p>Evidence type: Reported — an attributed read of your CRM at that moment, not an independent measurement.</p>
            <p>{bound.limitations}</p>
            <p>This row is generated from the stored retrieval and cannot be edited. Remove it and attach the latest collection to change it.</p>
            {collected.state === 'ready' && collected.evidence.snapshotId !== bound.snapshotId &&
              <button type="button" onClick={() => setRows((current) => current.map((entry) => entry.key === row.key ? { ...entry, bound: collected.evidence } : entry))}>Replace with the latest retrieval</button>}
            <button type="button" disabled={rows.length <= 1} onClick={() => setRows((current) => current.filter((entry) => entry.key !== row.key))}>Remove this evidence</button>
          </section>
        }
        const item = row.item
        return <section className="sg-room-card" key={row.key}><h3>Evidence {index + 1}</h3><input type="hidden" name={`${prefix}id`} value={item?.id ?? ''} />
          <LongField name={`${prefix}statement`} label="What does this evidence tell us?" value={item?.statement} />
          <Choice name={`${prefix}kind`} label="Evidence type" value={item?.kind} options={[
            ['measured', 'Measured — observed in a source system'], ['reported', 'Reported — attributed to someone'], ['inferred', 'Inferred — an interpretation'], ['assumed', 'Assumed — not yet established'],
          ]} />
          <Field name={`${prefix}source`} label="Source / person / record" value={item?.source} />
          <Field name={`${prefix}sourceUrl`} label="Source URL (optional)" value={item?.sourceUrl} type="url" optional />
          <div className="sg-room-grid"><Field name={`${prefix}observedAt`} label="Observed at (UTC)" type="datetime-local" value={item ? new Date(item.observedAt).toISOString().slice(0, 19) : ''} /><Field name={`${prefix}validUntil`} label="Recheck after (UTC)" type="datetime-local" value={item ? new Date(item.validUntil).toISOString().slice(0, 19) : ''} /></div>
          <LongField name={`${prefix}limitations`} label="What does this not establish?" value={item?.limitations} />
          <button type="button" disabled={rows.length <= 1} onClick={() => setRows((current) => current.filter((entry) => entry.key !== row.key))}>Remove this evidence</button>
        </section>
      })}
      <button type="button" disabled={rows.length >= 30} onClick={() => setRows((current) => [...current, { key: crypto.randomUUID() }])}>Add evidence</button>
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
