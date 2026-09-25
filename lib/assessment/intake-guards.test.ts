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
    // P8: queue URLs on a preview deployment are refused, and the sweep says so without touching SQS.
    process.env.SG_ASSESSMENT_SES_QUEUE_URL = 'https://sqs.us-west-2.amazonaws.com/195458690489/sg-assessment-events'
    process.env.SG_ASSESSMENT_SES_DLQ_URL = 'https://sqs.us-west-2.amazonaws.com/195458690489/sg-assessment-events-dlq'
    process.env.VERCEL_ENV = 'preview'
    const preview = await route.GET(new Request('http://localhost/api/assessment/sweep', { headers: { Authorization: 'Bearer synthetic-cron-secret-0123456789' } }))
    assert.deepEqual(await preview.json(), { ok: true, skipped: 'assessment_disabled', events: { configured: false, refused: 'non_production' } })
  } finally {
    process.env = saved
  }
})

test('P8: the SES event queue is refused outside VERCEL_ENV=production unless explicitly allowed', async () => {
  const { assessmentEventQueue, sesEventQueueConfigured, ASSESSMENT_EVENT_QUEUE_URL, ASSESSMENT_EVENT_DLQ_URL } = await import('./sweep-gate')
  const e = (vars: Record<string, string>) => vars as NodeJS.ProcessEnv
  const urls = { SG_ASSESSMENT_SES_QUEUE_URL: ASSESSMENT_EVENT_QUEUE_URL, SG_ASSESSMENT_SES_DLQ_URL: ASSESSMENT_EVENT_DLQ_URL }
  assert.deepEqual(assessmentEventQueue(e({ VERCEL_ENV: 'production' })), { status: 'unset' })
  assert.deepEqual(assessmentEventQueue(e({ ...urls, VERCEL_ENV: 'production' })), { status: 'ready', queueUrl: ASSESSMENT_EVENT_QUEUE_URL, deadLetterQueueUrl: ASSESSMENT_EVENT_DLQ_URL })
  for (const env of [{ VERCEL_ENV: 'preview' }, { VERCEL_ENV: 'development' }, {}, { NODE_ENV: 'production' }, { VERCEL_ENV: 'preview', SG_ASSESSMENT_ALLOW_NONPROD_QUEUE: '1' }] as Record<string, string>[]) {
    assert.deepEqual(assessmentEventQueue(e({ ...urls, ...env })), { status: 'non_production' }, JSON.stringify(env))
    assert.equal(sesEventQueueConfigured(e({ ...urls, ...env })), false)
  }
  assert.equal(assessmentEventQueue(e({ ...urls, VERCEL_ENV: 'preview', SG_ASSESSMENT_ALLOW_NONPROD_QUEUE: 'true' })).status, 'ready')
  // A wrong URL is not silently skipped: the drain throws and the sweep reports a failure.
  assert.deepEqual(assessmentEventQueue(e({ ...urls, SG_ASSESSMENT_SES_QUEUE_URL: `${ASSESSMENT_EVENT_QUEUE_URL}-other`, VERCEL_ENV: 'production' })), { status: 'unapproved' })
  assert.equal(sesEventQueueConfigured(e({ ...urls, SG_ASSESSMENT_SES_QUEUE_URL: `${ASSESSMENT_EVENT_QUEUE_URL}-other`, VERCEL_ENV: 'production' })), true)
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

test('the legacy actions hand every submission, with its Turnstile token, to the tested capture (P4, P6)', async () => {
  // Behaviour (one transaction, over-cap and duplicate leads kept, owner email
  // only for an accepted, MX-verified, challenged request) is covered against
  // PostgreSQL in lib/assessment/database.integration.test.ts.
  const { readFile } = await import('node:fs/promises')
  const actions = await readFile('app/(marketing)/assessment/actions.ts', 'utf8')
  assert.equal(actions.match(/captureLegacyLead\(\{[^\n]*challengeToken: formData\.get\('cf-turnstile-response'\) \}\)/g)?.length, 2)
  assert.doesNotMatch(actions, /sendScorecardConfirmation|syncMarketingLeadToGhl/, 'only the capture module sends or syncs')
  const capture = await readFile('lib/intake/legacy-capture.ts', 'utf8')
  assert.match(capture, /intakeIpOverCap\(ipHash\)[\s\S]*checkIntakeEmail\(/, 'the IP cap is checked before any DNS lookup')
  assert.match(capture, /platformDb\(\)\.transaction\(async \(tx\) => \{\s*const decision = await reserveIntakeSlot\([^)]*\}, tx\)\s*const \[row\] = await tx\.insert\(leads\)/, 'slot and lead commit together')
  assert.match(capture, /if \(slot\.outcome === 'accepted' && address\.mx === 'verified' && challenge\.ok\) await confirm\(/)
  for (const form of ['components/marketing/assessment-form.tsx', 'components/marketing/hero-scan-form.tsx']) {
    assert.match(await readFile(form, 'utf8'), /<IntakeVerification /, `${form} renders Turnstile`)
  }
})
