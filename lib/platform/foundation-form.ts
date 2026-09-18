import { businessFoundationSchema } from './business-foundation'
import { foundationMeasures, foundationSections } from './foundation-fields'
import { formInstant, formNumber, formText } from './decision-form'

export function parseFoundationForm(data: FormData) {
  const result: Record<string, Record<string, unknown> | string> = {}
  for (const section of foundationSections) {
    result[section.key] = Object.fromEntries(section.fields.map(([key]) => [key, formText(data, `${section.key}.${key}`)]))
  }
  result.economics = { currency: formText(data, 'economics.currency') }
  result.capacity = { constraints: formText(data, 'capacity.constraints') }
  result.goal = { metric: formText(data, 'goal.metric'), target: formNumber(data, 'goal.target'), direction: formText(data, 'goal.direction'), dueAt: formInstant(data, 'goal.dueAt'), whyItMatters: formText(data, 'goal.whyItMatters') }
  for (const [path] of foundationMeasures) {
    const [section, key] = path.split('.')
    const value = formText(data, `${path}.value`)
    ;(result[section] as Record<string, unknown>)[key] = {
      value: value === '' ? null : formNumber(data, `${path}.value`),
      unit: formText(data, `${path}.unit`), basis: formText(data, `${path}.basis`),
      source: formText(data, `${path}.source`), limitations: formText(data, `${path}.limitations`),
      observedAt: formText(data, `${path}.observedAt`) === '' ? null : formInstant(data, `${path}.observedAt`),
    }
  }
  result.nonNegotiables = formText(data, 'nonNegotiables')
  return businessFoundationSchema.parse(result)
}
