import assert from 'node:assert/strict'
import { test } from 'node:test'

// Behavioural guard for the public intake actions. No database, provider or
// network is reachable: the database URL points nowhere and every sender is
// unconfigured, so a legacy insert would surface as the generic error.
process.env.SKIP_ENV_VALIDATION = '1'
process.env.DATABASE_URL = 'postgres://synthetic@127.0.0.1:1/none'
delete process.env.DATABASE_URL_POOLED

function form(fields: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

test('once the durable intake is ready, the legacy actions go through its Turnstile gate', async () => {
  const saved = { ...process.env }
  try {
    // Readiness outside production needs only the switch (abuse.ts); no
    // Turnstile secret means the challenge is "unavailable", so the durable
    // path must refuse before any lead, email or CRM write.
    Object.assign(process.env, { NODE_ENV: 'test', SG_ASSESSMENT_INTAKE_ENABLED: 'true', SG_ASSESSMENT_PUBLIC_ORIGIN: 'https://serviceghost.ai' })
    delete process.env.SG_ASSESSMENT_TURNSTILE_SECRET_KEY
    const { submitAssessment, submitHeroAssessment } = await import('../../app/(marketing)/assessment/actions')
    const legacy = await submitAssessment(null, form({ website: 'example.com', name: 'Synthetic owner', email: 'owner@example.test' }))
    const hero = await submitHeroAssessment(null, form({ website: 'example.com', email: 'owner@example.test' }))
    for (const result of [legacy, hero]) {
      assert.equal(result?.status, 'error')
      assert.match(result?.status === 'error' ? result.error : '', /verification/i)
    }
  } finally {
    process.env = saved
  }
})
