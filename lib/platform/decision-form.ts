import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { decisionBriefSchema } from './decisions'

export function formText(data: FormData, name: string) {
  const value = data.get(name)
  return typeof value === 'string' ? value.trim() : ''
}
export function formNumber(data: FormData, name: string) {
  const value = formText(data, name)
  return value === '' ? NaN : Number(value)
}
export function formInstant(data: FormData, name: string) {
  const value = formText(data, name)
  // UI explicitly labels these fields UTC. Never infer the server's timezone.
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return `${value}:00Z`
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(value) ? `${value}Z` : value
}
export function parseDecisionForm(data: FormData) {
  const evidenceCount = z.number().int().min(1).max(30).parse(formNumber(data, 'evidenceCount'))
  const optionCount = z.number().int().min(2).max(3).parse(formNumber(data, 'optionCount'))
  const options = Array.from({ length: optionCount }, (_, index) => {
    const prefix = `options.${index}.`
    return {
      id: formText(data, `${prefix}id`) || randomUUID(),
      kind: formText(data, `${prefix}kind`),
      ...Object.fromEntries(['label', 'rationale', 'upside', 'downside', 'capacityImpact', 'reversibility'].map((key) => [key, formText(data, prefix + key)])),
      costCeilingCents: formNumber(data, `${prefix}costCeilingCents`),
      ownerHours: formNumber(data, `${prefix}ownerHours`),
    }
  })
  const selected = z.number().int().min(0).max(optionCount - 1).parse(formNumber(data, 'recommendedOptionIndex'))
  return decisionBriefSchema.parse({
    ...Object.fromEntries(['title', 'question', 'domain', 'goal', 'recommendation', 'uncertainty', 'whatWouldChangeOurMind', 'owner', 'stopCondition', 'learningQuestion'].map((key) => [key, formText(data, key)])),
    reviewAt: formInstant(data, 'reviewAt'),
    options, recommendedOptionId: options[selected].id,
    evidence: Array.from({ length: evidenceCount }, (_, index) => {
      const prefix = `evidence.${index}.`
      return {
        id: formText(data, `${prefix}id`) || randomUUID(),
        ...Object.fromEntries(['statement', 'kind', 'source', 'limitations'].map((key) => [key, formText(data, prefix + key)])),
        ...(formText(data, `${prefix}sourceUrl`) ? { sourceUrl: formText(data, `${prefix}sourceUrl`) } : {}),
        // Mirrors sourceUrl: an unattached row omits the key rather than sending ''.
        ...(formText(data, `${prefix}snapshotId`) ? { snapshotId: formText(data, `${prefix}snapshotId`) } : {}),
        observedAt: formInstant(data, `${prefix}observedAt`), validUntil: formInstant(data, `${prefix}validUntil`),
      }
    }),
    success: {
      ...Object.fromEntries(['metric', 'unit', 'direction', 'source'].map((key) => [key, formText(data, `success.${key}`)])),
      baseline: formText(data, 'success.baseline') === '' ? null : formNumber(data, 'success.baseline'),
      target: formNumber(data, 'success.target'),
    },
  })
}
