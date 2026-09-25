import { scoreHeadline, scoreSummary } from '@/lib/assessment/rubric'
import type { WebsiteAssessment, AssessmentFinding } from '@/lib/assessment/types'
import type { AssessmentPlan } from '@/lib/assessment/repository'

function evidenceUrl(value: string) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.toString() : null } catch { return null }
}

function Observation({ item }: { item: AssessmentFinding }) {
  const href = evidenceUrl(item.sourceUrl)
  return <article style={{ borderTop: '1px solid var(--sg-rule, #24211d35)', padding: '22px 0' }}>
    <h3 style={{ fontSize: 21, margin: '0 0 10px' }}>{item.title}</h3>
    <p style={{ lineHeight: 1.7, margin: '0 0 12px' }}>{item.observation}</p>
    <p style={{ lineHeight: 1.7, color: 'var(--sg-muted, #625d54)', margin: '0 0 12px' }}>{item.whyItMatters}</p>
    {href && <a href={href} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, overflowWrap: 'anywhere' }}>View source →</a>}
  </article>
}

export function WebsiteResult({ result }: { result: WebsiteAssessment }) {
  // D6: points over the assessed checks; /100 only when all ten were assessed.
  const summary = scoreSummary(result)
  const headline = scoreHeadline(summary)
  const collected = result.collectedAt ? new Date(result.collectedAt) : null
  const snapshotDate = collected && Number.isFinite(collected.getTime()) ? collected.toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' }) : null
  return <>
    <section style={{ border: '1.5px solid var(--sg-ink, #24211d)', padding: 'clamp(22px, 4vw, 34px)', margin: '28px 0' }}>
      <div className="sg-eyebrow">Public website score · Higher is stronger</div>
      {snapshotDate && <p style={{ fontSize: 12, color: 'var(--sg-muted, #625d54)', margin: '10px 0' }}>Website snapshot: {snapshotDate} UTC</p>}
      <div style={{ fontFamily: 'var(--sg-font-serif, var(--font-instrument-serif))', fontSize: headline ? 70 : 36, lineHeight: 1.2, margin: '16px 0' }}>{headline ? <>{headline.value}<span style={{ fontSize: 28 }}>{headline.unit}</span></> : 'Not scored yet'}</div>
      <p style={{ lineHeight: 1.7, margin: '0 0 12px' }}>{result.summary}</p>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--sg-muted, #625d54)', margin: 0 }}>{summary.assessed} of {summary.total} checks assessed. {summary.complete ? 'This measures the public website, not the health or revenue of your business.' : 'Points count only the checks we could assess. A total out of 100 appears only when all ten are assessed. Unknown does not mean failed.'}</p>
    </section>
    <section>
      <h2 style={{ fontSize: 32, margin: '36px 0 18px' }}>What we found</h2>
      {result.findings.length ? result.findings.slice(0, 3).map((item) => <Observation key={item.checkId} item={item} />) : <p style={{ lineHeight: 1.7 }}>No supported problem was identified by the completed checks. We have not inferred a problem from missing information.</p>}
    </section>
    {result.strengths.length > 0 && <section><h2 style={{ fontSize: 32, margin: '36px 0 18px' }}>What is working</h2>{result.strengths.slice(0, 3).map((item) => <Observation key={item.checkId} item={item} />)}</section>}
    <details style={{ margin: '32px 0', borderTop: '1px solid var(--sg-rule, #24211d35)', paddingTop: 20 }}>
      <summary style={{ cursor: 'pointer', fontWeight: 600 }}>See all ten checks and their evidence status</summary>
      {result.checks.map((check) => <div key={check.id} style={{ padding: '18px 0', borderBottom: '1px solid var(--sg-rule, #24211d35)' }}><strong>{check.label}</strong><span style={{ display: 'block', fontSize: 13, margin: '5px 0' }}>{check.status === 'unknown' ? 'Unknown · not scored' : `${check.status === 'pass' ? 'Passed' : 'Needs attention'} · ${check.points}/${check.maxPoints} points`}</span><p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--sg-muted, #625d54)', margin: 0 }}>{check.explanation}</p></div>)}
      <p style={{ fontSize: 12, color: 'var(--sg-muted, #625d54)' }}>Ten checks contribute up to ten points each. Missing checks do not change the points available. The total appears only when every check is assessed.</p>
    </details>
  </>
}

export function ReviewedPlan({ plan }: { plan: AssessmentPlan }) {
  return <section>
    <h2 style={{ fontSize: 34, margin: '0 0 18px' }}>Your 30-day action plan</h2>
    <p style={{ fontSize: 17, lineHeight: 1.7 }}>{plan.summary}</p>
    {plan.actions.map((action, index) => <article key={index} style={{ border: '1px solid var(--sg-rule, #24211d35)', padding: 24, margin: '20px 0' }}>
      <div className="sg-eyebrow">Priority {index + 1} · By day {action.dueDay}</div><h3 style={{ fontSize: 25, margin: '12px 0' }}>{action.title}</h3>
      <p style={{ lineHeight: 1.7 }}><strong>Owner:</strong> {action.owner}</p><p style={{ lineHeight: 1.7 }}><strong>Why this priority:</strong> {action.evidence}</p><p style={{ lineHeight: 1.7 }}><strong>What success looks like:</strong> {action.successMeasure}</p><p style={{ lineHeight: 1.7 }}><strong>Estimated effort:</strong> {action.effortEstimate}</p><p style={{ lineHeight: 1.7 }}><strong>Tradeoff:</strong> {action.tradeoff}</p>
    </article>)}
    {plan.assumptions.length > 0 && <div><h3>What still needs confirming</h3><ul>{plan.assumptions.map((assumption, index) => <li key={index} style={{ lineHeight: 1.7 }}>{assumption}</li>)}</ul></div>}
  </section>
}
