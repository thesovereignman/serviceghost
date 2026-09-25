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

test('the sweep is dormant, with no SQS or database work, while every switch is off', async () => {
  const { assessmentSweepDormant } = await import('./sweep-gate')
  assert.equal(assessmentSweepDormant({ NODE_ENV: 'production' }), true)
  assert.equal(assessmentSweepDormant({ NODE_ENV: 'production', SG_ASSESSMENT_REMINDERS_ENABLED: 'true' }), true)
  assert.equal(assessmentSweepDormant({ NODE_ENV: 'production', SG_ASSESSMENT_INTAKE_ENABLED: 'true' }), false)
  assert.equal(assessmentSweepDormant({ NODE_ENV: 'production', SG_ASSESSMENT_EMAIL_ENABLED: 'true' }), false)
  const route = await import('../../app/api/assessment/sweep/route')
  const saved = { ...process.env }
  try {
    for (const key of Object.keys(process.env)) if (key.startsWith('SG_ASSESSMENT_')) delete process.env[key]
    process.env.CRON_SECRET = 'synthetic-cron-secret-0123456789'
    const response = await route.GET(new Request('http://localhost/api/assessment/sweep', { headers: { Authorization: 'Bearer synthetic-cron-secret-0123456789' } }))
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { ok: true, skipped: 'assessment_disabled' })
  } finally {
    process.env = saved
  }
})

test('the durable intake never runs the legacy senders and ignores reminder requests while reminders are off (B7, P22)', async () => {
  const { readFile } = await import('node:fs/promises')
  const source = await readFile('app/(marketing)/assessment/actions.ts', 'utf8')
  const start = source.indexOf('export async function submitScorecardIntake')
  assert.ok(start > 0, 'submitScorecardIntake exists')
  const durable = source.slice(start)
  const fallback = 'if (!isAssessmentIntakeReady()) return submitAssessment(prev, formData)'
  assert.ok(durable.includes(fallback), 'falls back to the legacy capture while the intake is not ready (B5)')
  const body = durable.replace(fallback, '')
  assert.doesNotMatch(body, /sendScorecardConfirmation|syncMarketingLeadToGhl/, 'no legacy owner confirmation or tag-writing CRM sync (B7)')
  assert.match(body, /notifyNewLead\(result\.lead\)/, 'still alerts Jason after commit (B6)')
  assert.match(body, /reminderConsent: remindersEnabled && /, 'reminder consent is forced off while reminders are disabled (P22)')
})

test('/ and /assessment choose the intake at the page from isAssessmentIntakeReady() (B5)', async () => {
  const { readFile } = await import('node:fs/promises')
  const home = await readFile('app/(marketing)/page.tsx', 'utf8')
  assert.match(home, /import \{ isAssessmentIntakeReady \} from '@\/lib\/assessment\/abuse'/)
  assert.match(home, /const intakeReady = isAssessmentIntakeReady\(\)/)
  assert.match(home, /<HeroScanForm intakeReady=\{intakeReady\}/)
  assert.match(home, /intakeReady \? \(\s*<AssessmentIntakeForm surface="landing"/)
  const assessment = await readFile('app/(marketing)/assessment/page.tsx', 'utf8')
  assert.match(assessment, /import \{ isAssessmentIntakeReady \} from '@\/lib\/assessment\/abuse'/)
  assert.match(assessment, /if \(isAssessmentIntakeReady\(\)\) return <DurableAssessmentPage \/>\s*return <LegacyAssessmentPage \/>/)
})

test('the legacy forms refuse role and disposable addresses before any database, DNS or email work (P7)', async () => {
  const saved = { ...process.env }
  try {
    for (const key of Object.keys(process.env)) if (key.startsWith('SG_ASSESSMENT_')) delete process.env[key]
    const { submitAssessment, submitHeroAssessment } = await import('../../app/(marketing)/assessment/actions')
    for (const email of ['postmaster@example.com', 'abuse+x@example.com', 'owner@mailinator.com']) {
      const page = await submitAssessment(null, form({ website: 'example.com', name: 'Synthetic owner', email }))
      assert.equal(page?.status, 'error', email)
      assert.match(page?.status === 'error' ? String(page.fieldErrors?.email) : '', /Role addresses|Disposable/, email)
      const hero = await submitHeroAssessment(null, form({ website: 'example.com', email }))
      assert.equal(hero?.status, 'error', email)
      assert.match(hero?.status === 'error' ? hero.error : '', /Role addresses|Disposable/, `${email}: the hero shows the reason`)
    }
  } finally {
    process.env = saved
  }
})

test('the legacy capture keeps the lead but sends no owner email on a failed MX lookup, a duplicate or missing counters', async () => {
  const { readFile } = await import('node:fs/promises')
  const source = await readFile('app/(marketing)/assessment/actions.ts', 'utf8')
  const capture = source.slice(source.indexOf('async function captureLegacyLead'), source.indexOf('export async function submitAssessment'))
  assert.match(capture, /checkIntakeEmail\(params\.email\)/, 'MX is checked at collection')
  assert.match(capture, /reserveIntakeSlot\(\{ surface: 'legacy_form', ipHash: await requestIpHash\(\), recipient: email, dedupeRecipient: true \}\)/)
  assert.match(capture, /if \(slot\.outcome === 'refused'\) return/, 'a cap refuses the submission')
  assert.match(capture, /const review = address\.mx === 'unverified' \|\| slot\.outcome === 'unavailable'/)
  assert.match(capture, /if \(lead && !duplicate\) \{/, 'no second alert, confirmation or CRM sync for a repeat')
  assert.match(capture, /if \(!review\) await sendScorecardConfirmation/, 'review, not accept')
})
