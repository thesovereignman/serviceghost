// Shared field inventory keeps the guided form and parser in agreement.
export const foundationSections = [
  { key: 'business', label: 'Your business', fields: [['name', 'Business name'], ['industry', 'Industry'], ['serviceArea', 'Service area'], ['services', 'Services and products']] },
  { key: 'customers', label: 'Customer fit', fields: [['bestFit', 'Best-fit customers'], ['poorFit', 'Poor-fit customers'], ['buyingTriggers', 'What triggers a purchase?']] },
  { key: 'positioning', label: 'Offer and evidence', fields: [['offer', 'Current offer'], ['differentiation', 'Why choose you?'], ['evidenceOfValue', 'Evidence supporting your value']] },
  { key: 'voice', label: 'Voice and claims', fields: [['tone', 'Brand tone'], ['example', 'Example in your voice'], ['prohibitedClaims', 'Claims we must not make']] },
] as const
export const foundationMeasures = [
  ['economics.averageCollectedRevenuePerJob', 'Average collected revenue per job', 'USD'],
  ['economics.averageDirectCostPerJob', 'Average direct cost per job', 'USD'],
  ['economics.monthlyMarketingBudget', 'Monthly marketing budget', 'USD'],
  ['capacity.weeklyAvailable', 'Total weekly fulfillment capacity', 'jobs/week'],
  ['capacity.weeklyCommitted', 'Weekly capacity already committed', 'jobs/week'],
  ['capacity.ownerHoursAvailable', 'Owner time available', 'hours/week'],
  ['goal.baseline', 'Goal baseline', ''],
] as const
