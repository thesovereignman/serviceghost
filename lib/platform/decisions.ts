import { createHash } from 'node:crypto'
import { z } from 'zod'

const prose = z.string().trim().min(1).max(4000)
const money = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER)
const instant = z.string().datetime({ offset: true })

/** The fixed mark Service Ghost writes into a generated collection source. An
 * evidence row carrying it must cite the retrieval it came from. */
export const COLLECTED_SOURCE_MARK = 'collected by Service Ghost (collection '

/** Evidence is not made true by an AI confidence score. Preserve its provenance. */
export const evidenceSchema = z.object({
  id: z.string().uuid(),
  statement: prose,
  kind: z.enum(['measured', 'reported', 'inferred', 'assumed']),
  source: prose,
  sourceUrl: z.string().url().refine((value) => /^https?:\/\//.test(value)).optional(),
  // Plain .optional(): an absent key stays absent through parse, so adding this
  // field does not move briefHash for any already-approved brief.
  snapshotId: z.string().uuid().optional(),
  observedAt: instant,
  validUntil: instant,
  limitations: prose,
}).strict().refine((item) => Date.parse(item.validUntil) >= Date.parse(item.observedAt), {
  message: 'Evidence expiry cannot precede observation',
})

export const optionSchema = z.object({
  id: z.string().uuid(),
  label: z.string().trim().min(1).max(180),
  kind: z.enum(['act', 'do_nothing']),
  rationale: prose,
  upside: prose,
  downside: prose,
  costCeilingCents: money,
  ownerHours: z.number().finite().min(0).max(10000),
  capacityImpact: prose,
  reversibility: prose,
}).strict()

export const decisionBriefSchema = z.object({
  title: z.string().trim().min(1).max(180),
  question: prose,
  domain: z.enum(['revenue_operations', 'market_intelligence', 'customer_mix', 'offer', 'search']),
  goal: prose,
  evidence: z.array(evidenceSchema).min(1).max(30),
  options: z.array(optionSchema).min(2).max(3),
  recommendedOptionId: z.string().uuid(),
  recommendation: prose,
  uncertainty: prose,
  whatWouldChangeOurMind: prose,
  owner: z.string().trim().min(1).max(180),
  reviewAt: instant,
  success: z.object({
    metric: z.string().trim().min(1).max(180),
    unit: z.string().trim().min(1).max(60),
    baseline: z.number().finite().nullable(),
    target: z.number().finite(),
    direction: z.enum(['increase', 'decrease']),
    source: prose,
  }).strict(),
  stopCondition: prose,
  learningQuestion: prose,
}).strict().superRefine((brief, ctx) => {
  if (brief.options.filter((option) => option.kind === 'do_nothing').length !== 1) {
    ctx.addIssue({ code: 'custom', path: ['options'], message: 'Include exactly one do-nothing alternative' })
  }
  for (const field of ['options', 'evidence'] as const) {
    if (new Set(brief[field].map((item) => item.id)).size !== brief[field].length) {
      ctx.addIssue({ code: 'custom', path: [field], message: 'IDs must be unique' })
    }
  }
  if (!brief.options.some((option) => option.id === brief.recommendedOptionId)) {
    ctx.addIssue({ code: 'custom', path: ['recommendedOptionId'], message: 'Recommendation must identify an option' })
  }
  if (brief.evidence.filter((item) => item.snapshotId).length > 1) {
    ctx.addIssue({ code: 'custom', path: ['evidence'], message: 'Cite one collected retrieval per decision' })
  }
  brief.evidence.forEach((item, index) => {
    // A collected retrieval is a dated read of the customer's own CRM: an
    // attributed report, never an independent measurement, and it has no
    // separate source link to open.
    if (item.snapshotId && (item.kind !== 'reported' || item.sourceUrl !== undefined)) {
      ctx.addIssue({ code: 'custom', path: ['evidence', index], message: 'A collected retrieval is an attributed report of your CRM with no separate source link' })
    }
    // Service Ghost attribution cannot outlive its citation, and cannot be typed
    // onto a row the server never generated.
    if (!item.snapshotId && item.source.includes(COLLECTED_SOURCE_MARK)) {
      ctx.addIssue({ code: 'custom', path: ['evidence', index, 'source'], message: 'Evidence attributed to a Service Ghost collection must cite that retrieval' })
    }
  })
})

export type DecisionBrief = z.infer<typeof decisionBriefSchema>
export type Evidence = z.infer<typeof evidenceSchema>
export const decisionStatusSchema = z.enum(['draft', 'in_review', 'approved', 'running', 'reviewed', 'rejected', 'cancelled'])
export type DecisionStatus = z.infer<typeof decisionStatusSchema>
export type TenantRole = 'owner' | 'member' | 'sg_operator'

export const reviewSchema = z.object({
  observedAt: instant,
  actual: z.number().finite().nullable(),
  source: prose,
  outcome: z.enum(['met', 'not_met', 'inconclusive']),
  explanation: prose,
  confounders: prose,
  lesson: prose,
  nextMove: z.enum(['continue', 'change', 'stop', 'collect_more_evidence']),
}).strict()
export type DecisionReview = z.infer<typeof reviewSchema>

export class DecisionError extends Error {
  constructor(public readonly code: 'forbidden' | 'conflict' | 'invalid' | 'not_found', message: string) {
    super(message)
    this.name = 'DecisionError'
  }
}

// Stable key ordering prevents harmless JSON object ordering from changing approvals.
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value !== null && typeof value === 'object') {
    return `{${Object.entries(value).filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(',')}}`
  }
  return JSON.stringify(value)
}

export function briefHash(brief: DecisionBrief): string {
  return createHash('sha256').update(canonical(decisionBriefSchema.parse(brief))).digest('hex')
}

export function requireDecisionRole(role: TenantRole, action: 'read' | 'edit' | 'approve' | 'execute') {
  const allowed = action === 'read' ||
    (action === 'approve' ? role === 'owner' : role === 'owner' || role === 'sg_operator')
  if (!allowed) throw new DecisionError('forbidden', 'Your membership cannot perform this action')
}

export function assertReviewReady(brief: DecisionBrief, now: Date) {
  if (Date.parse(brief.reviewAt) <= now.getTime()) throw new DecisionError('invalid', 'Choose a future review date')
  if (brief.evidence.some((item) => Date.parse(item.observedAt) > now.getTime())) {
    throw new DecisionError('invalid', 'Evidence cannot be observed in the future')
  }
  if (brief.evidence.some((item) => Date.parse(item.validUntil) <= now.getTime())) {
    throw new DecisionError('invalid', 'Refresh expired evidence before approval')
  }
  if (!brief.evidence.some((item) => item.kind === 'measured' || item.kind === 'reported')) {
    throw new DecisionError('invalid', 'At least one dated measurement or attributed report is required')
  }
}

export function assertRevision(actual: number, expected: number) {
  if (actual !== expected) throw new DecisionError('conflict', 'This decision changed. Reload before acting.')
}

export function assertTransition(from: DecisionStatus, to: DecisionStatus) {
  const allowed: Record<DecisionStatus, readonly DecisionStatus[]> = {
    draft: ['in_review', 'cancelled'],
    in_review: ['draft', 'approved', 'rejected', 'cancelled'],
    approved: ['draft', 'running', 'cancelled'],
    running: ['reviewed', 'cancelled'],
    reviewed: [], rejected: ['draft'], cancelled: [],
  }
  if (!allowed[from].includes(to)) throw new DecisionError('conflict', `Cannot move ${from} to ${to}`)
}

export function validateReview(brief: DecisionBrief, input: unknown, now: Date): DecisionReview {
  const review = reviewSchema.parse(input)
  if (Date.parse(review.observedAt) > now.getTime()) throw new DecisionError('invalid', 'Outcome cannot be dated in the future')
  if (review.actual === null && review.outcome !== 'inconclusive') {
    throw new DecisionError('invalid', 'Missing measurements must be marked inconclusive')
  }
  if (review.actual !== null && review.outcome !== 'inconclusive') {
    const met = brief.success.direction === 'increase' ? review.actual >= brief.success.target : review.actual <= brief.success.target
    if ((review.outcome === 'met') !== met) throw new DecisionError('invalid', 'Outcome must agree with the approved success target')
  }
  return review
}
