import { createHash } from 'node:crypto'
import { z } from 'zod'

const prose = z.string().trim().min(1).max(4000)
const instant = z.string().datetime({ offset: true })

/** Unknown is a state, never a zero. Owner reports are not measurements. */
export const businessMeasureSchema = z.object({
  value: z.number().finite().nonnegative().nullable(),
  unit: z.string().trim().min(1).max(100),
  basis: z.enum(['unknown', 'reported', 'measured', 'assumed']),
  source: prose,
  observedAt: instant.nullable(),
  limitations: prose,
}).strict().superRefine((measure, ctx) => {
  if ((measure.basis === 'unknown') !== (measure.value === null)) {
    ctx.addIssue({ code: 'custom', path: ['value'], message: 'Unknown requires null; known values require a number' })
  }
  if (measure.basis !== 'unknown' && measure.observedAt === null) {
    ctx.addIssue({ code: 'custom', path: ['observedAt'], message: 'Known values require an observation date' })
  }
})

export const businessFoundationSchema = z.object({
  business: z.object({ name: prose, industry: prose, serviceArea: prose, services: prose }).strict(),
  customers: z.object({ bestFit: prose, poorFit: prose, buyingTriggers: prose }).strict(),
  positioning: z.object({ offer: prose, differentiation: prose, evidenceOfValue: prose }).strict(),
  voice: z.object({ tone: prose, example: prose, prohibitedClaims: prose }).strict(),
  economics: z.object({
    currency: z.string().regex(/^[A-Z]{3}$/),
    averageCollectedRevenuePerJob: businessMeasureSchema,
    averageDirectCostPerJob: businessMeasureSchema,
    monthlyMarketingBudget: businessMeasureSchema,
  }).strict(),
  capacity: z.object({
    weeklyAvailable: businessMeasureSchema,
    weeklyCommitted: businessMeasureSchema,
    ownerHoursAvailable: businessMeasureSchema,
    constraints: prose,
  }).strict(),
  goal: z.object({
    metric: prose,
    baseline: businessMeasureSchema,
    target: z.number().finite().nonnegative(),
    direction: z.enum(['increase', 'decrease']),
    dueAt: instant,
    whyItMatters: prose,
  }).strict(),
  nonNegotiables: prose,
}).strict().superRefine((foundation, ctx) => {
  const { weeklyAvailable, weeklyCommitted, ownerHoursAvailable } = foundation.capacity
  if (weeklyAvailable.unit !== weeklyCommitted.unit) {
    ctx.addIssue({ code: 'custom', path: ['capacity', 'weeklyCommitted', 'unit'], message: 'Capacity units must match' })
  }
  if (ownerHoursAvailable.unit !== 'hours/week' || (ownerHoursAvailable.value !== null && ownerHoursAvailable.value > 168)) {
    ctx.addIssue({ code: 'custom', path: ['capacity', 'ownerHoursAvailable'], message: 'Owner capacity must be hours/week, at most 168' })
  }
  for (const key of ['averageCollectedRevenuePerJob', 'averageDirectCostPerJob', 'monthlyMarketingBudget'] as const) {
    if (foundation.economics[key].unit !== foundation.economics.currency) {
      ctx.addIssue({ code: 'custom', path: ['economics', key, 'unit'], message: 'Money units must match the foundation currency' })
    }
  }
})

export type BusinessFoundation = z.infer<typeof businessFoundationSchema>

/** Parse before hashing so object insertion order cannot alter the fingerprint. */
export function foundationHash(input: unknown): string {
  return createHash('sha256').update(JSON.stringify(businessFoundationSchema.parse(input))).digest('hex')
}

export function foundationReadiness(input: unknown, now = new Date()): string[] {
  const foundation = businessFoundationSchema.parse(input)
  const gaps: string[] = []
  const measures = {
    ...foundation.economics,
    weeklyAvailable: foundation.capacity.weeklyAvailable,
    weeklyCommitted: foundation.capacity.weeklyCommitted,
    ownerHoursAvailable: foundation.capacity.ownerHoursAvailable,
    baseline: foundation.goal.baseline,
  }
  for (const [name, measure] of Object.entries(measures)) {
    if (typeof measure === 'string') continue
    if (measure.basis === 'unknown' || measure.basis === 'assumed') gaps.push(`${name}: ${measure.basis}`)
    if (measure.observedAt && Date.parse(measure.observedAt) > now.getTime()) gaps.push(`${name}: future observation`)
  }
  if (Date.parse(foundation.goal.dueAt) <= now.getTime()) gaps.push('goal: deadline has passed')
  return gaps
}
