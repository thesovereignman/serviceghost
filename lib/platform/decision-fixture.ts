import { decisionBriefSchema, type DecisionBrief } from './decisions'

export function fixtureBrief(): DecisionBrief {
  // Synthetic test data only. Never imported by customer pages or seed scripts.
  return decisionBriefSchema.parse({
    title: 'Test a bounded follow-up process', question: 'Should we test follow-up before increasing lead spend?',
    domain: 'revenue_operations', goal: 'Learn whether response time is the bottleneck',
    evidence: [{ id: '10000000-0000-4000-8000-000000000001', statement: 'Owner reports delayed follow-up',
      kind: 'reported', source: 'Synthetic owner interview', observedAt: '2026-09-16T12:00:00Z', validUntil: '2026-09-24T12:00:00Z', limitations: 'Not yet independently measured' }],
    options: [
      { id: '20000000-0000-4000-8000-000000000001', kind: 'act', label: 'Run a manual trial', rationale: 'Test the constraint', upside: 'Learn with bounded spend', downside: 'Owner time', costCeilingCents: 0, ownerHours: 2, capacityImpact: 'Two hours reserved', reversibility: 'Stop at any time' },
      { id: '20000000-0000-4000-8000-000000000002', kind: 'do_nothing', label: 'Keep current process', rationale: 'Preserve capacity', upside: 'No additional work', downside: 'Learning delayed', costCeilingCents: 0, ownerHours: 0, capacityImpact: 'No change', reversibility: 'Can start later' },
    ],
    recommendedOptionId: '20000000-0000-4000-8000-000000000001', recommendation: 'Test before adding spend',
    uncertainty: 'Small sample', whatWouldChangeOurMind: 'Follow-up is already timely', owner: 'Test owner', reviewAt: '2026-10-01T12:00:00Z',
    success: { metric: 'Median response time', unit: 'minutes', baseline: null, target: 10, direction: 'decrease', source: 'Timestamped trial log' },
    stopCondition: 'Owner time exceeds two hours', learningQuestion: 'Was follow-up the actual constraint?',
  })
}
