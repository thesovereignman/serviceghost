import { test, expect, type Page, type BrowserContext } from '@playwright/test'
import { createHash, createHmac, randomUUID } from 'node:crypto'
import postgres from 'postgres'
import { fixtureBrief } from '../../lib/platform/decision-fixture'

const tenantA = '11111111-1111-4111-8111-111111111111'
const tenantB = '22222222-2222-4222-8222-222222222222'
const database = process.env.SG_TEST_DATABASE_NAME!
if (!/^sg_platform_e2e_[a-f0-9]{32}$/.test(database)) throw new Error('Disposable test database required')
const sql = postgres({ host: process.env.SG_TEST_PG_SOCKET, port: 55439, database, max: 2 })
test.beforeEach(async () => { await sql`delete from platform_rate_limits` })
test.afterAll(async () => { await sql.end() })

async function signIn(context: BrowserContext, email = 'owner@example.test') {
  // Test setup inserts a one-use token, not a session or auth bypass. The real
  // HTTP verification endpoint consumes it and mints the browser's cookie.
  const token = randomUUID() + randomUUID()
  const identifier = createHash('sha256').update(token).digest('base64url')
  await sql`insert into platform_verifications (id, identifier, value, expires_at) values (${randomUUID()}, ${identifier}, ${JSON.stringify({ email })}, now() + interval '5 minutes')`
  const response = await context.request.get(`/api/platform-auth/magic-link/verify?token=${encodeURIComponent(token)}&callbackURL=%2Fportal`, { maxRedirects: 0 })
  expect(response.status()).toBe(302)
  expect(response.headers().location).toBe('http://localhost:3137/portal')
}

async function fillBrief(page: Page, title: string) {
  const brief = fixtureBrief()
  brief.title = title
  const now = Date.now()
  brief.evidence[0].observedAt = new Date(now - 86400000).toISOString()
  brief.evidence[0].validUntil = new Date(now + 86400000 * 7).toISOString()
  brief.reviewAt = new Date(now + 86400000 * 14).toISOString()
  const values: Record<string, string> = {}
  for (const [key, value] of Object.entries(brief)) if (typeof value === 'string') values[key] = value
  for (const collection of ['evidence', 'options'] as const) brief[collection].forEach((item, index) => {
    for (const [key, value] of Object.entries(item)) if (value !== undefined && key !== 'id') values[`${collection}.${index}.${key}`] = String(value)
  })
  for (const [key, value] of Object.entries(brief.success)) values[`success.${key}`] = value === null ? '' : String(value)
  values.recommendedOptionIndex = '0'
  delete values.recommendedOptionId
  for (const [name, value] of Object.entries(values)) {
    const field = page.locator(`[name="${name}"]`)
    if (await field.evaluate((element) => element.tagName) === 'SELECT') await field.selectOption(value)
    else await field.fill(name.endsWith('At') || name.endsWith('Until') ? new Date(value).toISOString().slice(0, 19) : value)
  }
}

async function create(page: Page, title: string) {
  await page.goto(`/portal/${tenantA}/decisions/new`)
  await fillBrief(page, title)
  await page.getByRole('button', { name: 'Save decision draft' }).click()
  await expect(page).toHaveURL(new RegExp(`/portal/${tenantA}/decisions/[a-f0-9-]{36}$`))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  return page.url().split('/').pop()!
}

async function change(page: Page, action: string) {
  await page.getByRole('combobox', { name: 'Action', exact: true }).selectOption(action)
  await page.getByLabel('Reason / execution note').fill('Synthetic browser test: explicit recorded rationale')
  if (action === 'approved') await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Record decision step' }).click()
}

test('business context onboarding preserves unknowns, confirms exact versions and rejects stale confirmation', async ({ page, context }) => {
  await signIn(context)
  await page.goto(`/portal/${tenantA}/foundation`)
  const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Save new context version' }) })
  for (const field of await form.locator('textarea').all()) await field.fill('Synthetic owner report; independently unverified')
  await form.locator('[name="business.name"]').fill('Synthetic context business')
  await form.locator('[name="goal.baseline.unit"]').fill('qualified calls/week')
  await form.locator('[name="goal.target"]').fill('5')
  await form.locator('[name="goal.dueAt"]').fill(new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 19))
  await form.getByRole('button', { name: 'Save new context version' }).click()
  await expect(page.locator('.sg-room-status')).toContainText('Version 1 · Awaiting owner confirmation')
  const [stored] = await sql`select content from business_foundations where tenant_id = ${tenantA} and version = 1`
  expect(stored.content.economics.monthlyMarketingBudget.value).toBeNull()
  const stale = await context.newPage()
  await stale.goto(`/portal/${tenantA}/foundation`)
  await page.getByRole('link', { name: 'Prepare a new context version' }).click()
  const edit = page.locator('form').filter({ has: page.getByRole('button', { name: 'Save new context version' }) })
  await edit.locator('[name="business.name"]').fill('Synthetic revised context business')
  await edit.getByRole('button', { name: 'Save new context version' }).click()
  await expect(page.locator('.sg-room-status')).toContainText('Version 2 · Awaiting owner confirmation')
  await stale.getByRole('checkbox').check()
  await stale.getByRole('button', { name: 'Confirm context version 1' }).click()
  await expect(stale.locator('.sg-room-error')).toContainText('current business context')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Confirm context version 2' }).click()
  await expect(page.locator('.sg-room-status')).toContainText('Version 2 · Owner confirmed')
  expect((await sql`select version from foundation_confirmations where tenant_id = ${tenantA}`).map((row) => row.version)).toEqual([2])
  await page.reload()
  await expect(page.locator('.sg-room-status')).toContainText('Owner confirmed')
  await stale.close()
})

test('owner creates, approves, starts and reviews a real persisted decision through the UI', async ({ page, context }, testInfo) => {
  await signIn(context)
  const id = await create(page, 'Synthetic end-to-end decision')
  await change(page, 'in_review')
  await expect(page.locator('.sg-room-status').first()).toContainText('in review')
  await change(page, 'approved')
  await expect(page.locator('.sg-room-status').first()).toContainText('approved')
  await change(page, 'running')
  await expect(page.locator('.sg-room-status').first()).toContainText('running')
  const [started] = await sql`select created_at from decision_events where decision_id = ${id} and kind = 'running'`
  const observation = Math.ceil(new Date(started.created_at).getTime() / 1000) * 1000
  await expect.poll(() => Date.now()).toBeGreaterThanOrEqual(observation)
  await page.getByRole('combobox', { name: 'Action', exact: true }).selectOption('reviewed')
  await page.getByLabel('Reason / execution note').fill('Synthetic measured review')
  await page.getByLabel('Result observed at (UTC)').fill(new Date(observation).toISOString().slice(0, 19))
  await page.getByLabel('Actual measured value').fill('9')
  await page.getByLabel('Measurement source', { exact: true }).fill('Synthetic timestamp log')
  await page.getByRole('combobox', { name: 'Result', exact: true }).selectOption('met')
  await page.getByLabel('What happened?').fill('The synthetic trial met its target')
  await page.getByLabel('What else could explain').fill('Small synthetic sample; no causal inference')
  await page.getByLabel('What will you carry').fill('Measure the bottleneck before increasing spend')
  await page.getByLabel('Next move').selectOption('collect_more_evidence')
  await page.getByRole('button', { name: 'Record decision step' }).click()
  await expect(page.locator('.sg-room-status').first()).toContainText('reviewed')
  await page.reload()
  await expect(page.getByText('Measure the bottleneck before increasing spend')).toBeVisible()
  const events = await sql`select kind from decision_events where decision_id = ${id} order by created_at`
  expect(events.map((row) => row.kind)).toEqual(['created', 'in_review', 'approved', 'running', 'reviewed'])
  await page.screenshot({ path: testInfo.outputPath('reviewed-desktop.png'), fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('reviewed-mobile.png'), fullPage: true })
})

test('editing invalidates a stale approval and keeps earlier versions', async ({ page, context }) => {
  await signIn(context)
  const id = await create(page, 'Synthetic revision race')
  await change(page, 'in_review')
  await expect(page.locator('.sg-room-status').first()).toContainText('in review')
  const stale = await context.newPage()
  await stale.goto(page.url())
  await page.getByText('Revise this decision — new approval required').click()
  await page.getByLabel('Short title').fill('Synthetic revision race — revised')
  await page.getByRole('button', { name: 'Save decision draft' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synthetic revision race — revised')
  await change(stale, 'approved')
  await expect(stale.getByText('This decision changed. Reload before acting.')).toBeVisible()
  const [decision] = await sql`select version, status from commercial_decisions where id = ${id}`
  expect(decision).toMatchObject({ version: 2, status: 'draft' })
  expect((await sql`select id from decision_events where decision_id = ${id} and kind = 'approved'`).length).toBe(0)
  expect((await sql`select version from decision_revisions where decision_id = ${id}`).length).toBe(2)
  await stale.close()
})

test('member and cross-tenant access are enforced by the server, not just hidden buttons', async ({ page, context }) => {
  await signIn(context)
  const id = await create(page, 'Synthetic authorization boundary')
  await change(page, 'in_review')
  await expect(page.locator('.sg-room-status').first()).toContainText('in review')
  // Keep an owner-rendered form but replace the authenticated browser identity.
  await context.clearCookies(); await signIn(context, 'member@example.test')
  await change(page, 'approved')
  await expect(page.getByText('Your membership cannot perform this action')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('combobox', { name: 'Action', exact: true })).toHaveCount(0)
  await expect(page.getByText('Revise this decision — new approval required')).toHaveCount(0)
  const response = await page.goto(`/portal/${tenantB}/decisions/${id}`)
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Synthetic authorization boundary' })).toHaveCount(0)
  const newResponse = await page.goto(`/portal/${tenantA}/decisions/new`)
  expect(newResponse?.status()).toBe(404)
  await page.goto('/portal')
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page).toHaveURL(/\/portal\/sign-in$/)
  await page.goto(`/portal/${tenantA}`)
  await expect(page).toHaveURL(/\/portal\/sign-in$/)
})

function testTotp(secret: string) {
  // RFC 6238 generator for synthetic test enrollment only. Production code
  // delegates verification/encryption to the authentication library.
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = ''
  for (const character of secret.toUpperCase().replace(/=+$/, '')) bits += alphabet.indexOf(character).toString(2).padStart(5, '0')
  const bytes = Buffer.from((bits.match(/.{8}/g) ?? []).map((value) => parseInt(value, 2)))
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)))
  const digest = createHmac('sha1', bytes).update(counter).digest()
  const offset = digest[digest.length - 1] & 15
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, '0')
}

test('operator MFA binds to the verified session, expires, and cannot be reset by mailbox access alone', async ({ page, context }) => {
  await signIn(context, 'operator@example.test')
  expect((await page.goto(`/portal/${tenantA}`))?.status()).toBe(404)
  await page.goto('/portal/security')
  await page.getByRole('button', { name: 'Set up authenticator' }).click()
  const secret = await page.getByLabel('Manual setup secret').inputValue()
  const recoveryCodes = (await page.locator('pre').innerText()).split('\n')
  await page.getByLabel('Six-digit authenticator code').fill(testTotp(secret))
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Verify this session' }).click()
  await expect(page.getByText('This session has verified MFA.')).toBeVisible()
  await page.goto(`/portal/${tenantA}`)
  await expect(page.getByRole('heading', { name: 'Your decision journal.' })).toBeVisible()
  await create(page, 'Synthetic operator-prepared decision')
  await change(page, 'in_review')
  await expect(page.locator('.sg-room-status').first()).toContainText('in review')
  const action = page.getByRole('combobox', { name: 'Action', exact: true })
  await expect(action.locator('option[value="approved"]')).toHaveCount(0)
  // Forge the missing choice to prove authority is checked server-side too.
  await action.evaluate((element) => (element as HTMLSelectElement).add(new Option('Forged approve', 'approved')))
  await change(page, 'approved')
  await expect(page.getByText('Your membership cannot perform this action')).toBeVisible()
  const [grant] = await sql`select session_id, factor_id from platform_mfa_grants where user_id = 'e2e-operator'`
  expect(grant).toBeTruthy()

  // A fresh magic-link login does not inherit the old session's assurance.
  await context.clearCookies(); await signIn(context, 'operator@example.test')
  expect((await page.goto(`/portal/${tenantA}`))?.status()).toBe(404)
  for (const endpoint of ['enable', 'disable', 'get-totp-uri', 'generate-backup-codes']) {
    const response = await context.request.post(`/api/platform-auth/two-factor/${endpoint}`, { headers: { Origin: 'http://localhost:3137' }, data: {} })
    expect(response.status()).toBe(403)
  }
  await page.goto('/portal/security')
  await page.getByLabel('Six-digit authenticator code').fill('invalid') // browser-side format check is not the security boundary
  const badCode = await context.request.post('/api/platform-auth/two-factor/verify-totp', { headers: { Origin: 'http://localhost:3137' }, data: { code: 'invalid' } })
  expect(badCode.ok()).toBe(false)
  expect((await sql`select session_id from platform_mfa_grants where user_id = 'e2e-operator'`).length).toBe(1)
  await page.getByLabel('Six-digit authenticator code').fill(testTotp(secret))
  await page.getByRole('button', { name: 'Verify this session' }).click()
  await expect(page.getByText('This session has verified MFA.')).toBeVisible()
  expect((await sql`select session_id from platform_mfa_grants where user_id = 'e2e-operator'`).length).toBe(2)

  // Expiry closes tenant access, independent of the longer-lived login cookie.
  await sql`update platform_mfa_grants set expires_at = now() - interval '1 second' where user_id = 'e2e-operator'`
  expect((await page.goto(`/portal/${tenantA}`))?.status()).toBe(404)
  await sql`delete from platform_rate_limits`
  await page.goto('/portal/security')
  await page.getByRole('button', { name: 'Use a recovery code instead' }).click()
  await page.getByLabel('Recovery code', { exact: true }).fill(recoveryCodes[0])
  await page.getByRole('button', { name: 'Verify this session' }).click()
  await expect(page.getByText('This session has verified MFA.')).toBeVisible()
  const replay = await context.request.post('/api/platform-auth/two-factor/verify-backup-code', { headers: { Origin: 'http://localhost:3137' }, data: { code: recoveryCodes[0] } })
  expect(replay.ok()).toBe(false)
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page).toHaveURL(/\/portal\/sign-in$/)
  expect((await sql`select session_id from platform_mfa_grants where user_id = 'e2e-operator' and expires_at > now()`).length).toBe(0)
})

test('MFA step-up attempt limits follow the account across changing client IPs', async ({ page, context }) => {
  await signIn(context, 'operator@example.test')
  for (let attempt = 0; attempt < 9; attempt++) {
    const response = await context.request.post('/api/platform-auth/two-factor/verify-totp', {
      headers: { Origin: 'http://localhost:3137', 'x-forwarded-for': `192.0.2.${attempt + 1}` }, data: { code: 'invalid' },
    })
    expect(response.ok()).toBe(false)
    if (attempt === 8) expect(response.status()).toBe(429)
  }
  const [budget] = await sql`select count from platform_rate_limits where key = 'sg-mfa-account:e2e-operator'`
  expect(budget.count).toBe(9)
  expect((await page.goto(`/portal/${tenantA}`))?.status()).toBe(404)
})

test('context edits preserve bound decisions and unconfirmed context blocks new review', async ({ page, context }) => {
  await signIn(context)
  const existing = await create(page, 'Synthetic context-bound decision')
  const [before] = await sql`select foundation_version from decision_revisions where decision_id = ${existing} and version = 1`
  expect(before.foundation_version).toBe(2)
  await expect(page.getByText('Bound to owner-confirmed business context version 2.', { exact: false })).toBeVisible()
  await page.goto(`/portal/${tenantA}/foundation?edit=1`)
  const edit = page.locator('form').filter({ has: page.getByRole('button', { name: 'Save new context version' }) })
  await edit.locator('[name="capacity.constraints"]').fill('Synthetic capacity changed: technician unavailable')
  await edit.getByRole('button', { name: 'Save new context version' }).click()
  await expect(page.locator('.sg-room-status')).toContainText('Version 3 · Awaiting owner confirmation')
  await page.goto(`/portal/${tenantA}/decisions/${existing}`)
  await expect(page.getByText('Bound to owner-confirmed business context version 2.', { exact: false })).toBeVisible()
  await change(page, 'in_review')
  await expect(page.getByRole('status').filter({ hasText: 'Business context changed' })).toBeVisible()
  const draft = await create(page, 'Synthetic missing-context decision')
  await change(page, 'in_review')
  await expect(page.getByRole('status').filter({ hasText: 'Confirm business context, then save' })).toBeVisible()
  const [stored] = await sql`select d.status, r.foundation_version from commercial_decisions d join decision_revisions r on r.decision_id = d.id and r.version = d.version where d.id = ${draft}`
  expect(stored.status).toBe('draft')
  expect(stored.foundation_version).toBeNull()
})

test('concurrent context saves serialize and a member cannot submit an owner-rendered context form', async ({ page, context }) => {
  await signIn(context)
  const other = await context.newPage()
  await Promise.all([page.goto(`/portal/${tenantA}/foundation?edit=1`), other.goto(`/portal/${tenantA}/foundation?edit=1`)])
  await Promise.all([page.getByRole('button', { name: 'Save new context version' }).click(), other.getByRole('button', { name: 'Save new context version' }).click()])
  await expect.poll(async () => Number((await sql`select max(version) as version from business_foundations where tenant_id = ${tenantA}`)[0].version)).toBe(4)
  await expect.poll(async () => (await page.locator('.sg-room-error').count()) + (await other.locator('.sg-room-error').count())).toBe(1)
  expect((await sql`select version from business_foundations where tenant_id = ${tenantA}`).length).toBe(4)
  await page.goto(`/portal/${tenantA}/foundation?edit=1`)
  await context.clearCookies()
  await signIn(context, 'member@example.test')
  await page.getByRole('button', { name: 'Save new context version' }).click()
  await expect(page.locator('.sg-room-error')).toContainText('membership cannot')
  expect((await sql`select version from business_foundations where tenant_id = ${tenantA}`).length).toBe(4)
  expect((await page.goto(`/portal/${tenantB}/foundation`))?.status()).toBe(404)
  await other.close()
})

test('customer connection saves encrypted authorization, rejects stale and member changes, and clears revoked credentials', async ({ page, context }) => {
  await signIn(context)
  await page.goto(`/portal/${tenantA}/connections`)
  const token = `synthetic-token-${randomUUID()}`
  const authorize = page.locator('form').filter({ has: page.getByRole('button', { name: 'Authorize customer CRM reads' }) })
  await authorize.getByLabel('Customer GHL location ID').fill('synthetic-customer-location')
  await authorize.getByLabel('Customer private integration token').fill(token)
  await authorize.getByRole('checkbox').check()
  await authorize.getByRole('button').click()
  await expect(page.locator('.sg-room-status')).toContainText('Version 1 · Read authorization saved — not verified')
  const [stored] = await sql`select encrypted_token, state from customer_connections where tenant_id = ${tenantA}`
  expect(stored.state).toBe('authorized')
  expect(stored.encrypted_token).not.toContain(token)
  expect(JSON.parse(stored.encrypted_token).version).toBe(1)
  const reloaded = await page.reload()
  const html = await reloaded!.text()
  expect(html).not.toContain(token)
  expect(html).not.toContain(stored.encrypted_token)
  await expect(authorize.getByLabel('Customer private integration token')).toHaveValue('')
  const stale = await context.newPage()
  await stale.goto(`/portal/${tenantA}/connections`)
  const revoke = page.locator('form').filter({ has: page.getByRole('button', { name: 'Revoke saved connection' }) })
  await revoke.getByRole('checkbox').check()
  await revoke.getByRole('button').click()
  await expect(page.locator('.sg-room-status')).toContainText('Version 2 · Revoked')
  expect((await sql`select encrypted_token from customer_connections where tenant_id = ${tenantA}`)[0].encrypted_token).toBeNull()
  const oldRevoke = stale.locator('form').filter({ has: stale.getByRole('button', { name: 'Revoke saved connection' }) })
  await oldRevoke.getByRole('checkbox').check()
  await oldRevoke.getByRole('button').click()
  await expect(oldRevoke.getByRole('status')).toContainText('Connection changed')
  await context.clearCookies()
  await signIn(context, 'member@example.test')
  await authorize.getByLabel('Customer private integration token').fill(token)
  await authorize.getByRole('checkbox').check()
  await authorize.getByRole('button').click()
  await expect(authorize.getByRole('status')).toContainText('membership cannot')
  expect((await sql`select version from customer_connections where tenant_id = ${tenantA}`)[0].version).toBe(2)
  expect((await sql`select kind from connection_events where tenant_id = ${tenantA} order by version`).map((row) => row.kind)).toEqual(['authorized', 'revoked'])
  expect((await page.goto(`/portal/${tenantB}/connections`))?.status()).toBe(404)
  await stale.close()
})

test('owner queues one collection per request, a member cannot, and stored evidence renders with its retrieval date', async ({ page, context }) => {
  await signIn(context)
  await page.goto(`/portal/${tenantA}/connections`)
  const authorize = page.locator('form').filter({ has: page.getByRole('button', { name: 'Authorize customer CRM reads' }) })
  await authorize.getByLabel('Customer GHL location ID').fill('synthetic-customer-location')
  await authorize.getByLabel('Customer private integration token').fill(`synthetic-token-${randomUUID()}`)
  await authorize.getByRole('checkbox').check()
  await authorize.getByRole('button').click()
  await expect(page.locator('.sg-room-status').first()).toContainText('Read authorization saved — not verified')
  await expect(page.getByText('Nothing collected yet.', { exact: false })).toBeVisible()

  const sync = page.locator('form').filter({ has: page.getByRole('button', { name: 'Request a collection' }) })
  await sync.getByRole('button').click()
  await expect(sync.getByRole('status')).toContainText('Collection queued')
  const [queued] = await sql`select id, state, attempts, connection_version from opportunity_sync_jobs where tenant_id = ${tenantA}`
  expect(queued.state).toBe('queued')
  expect(queued.attempts).toBe(0)
  await expect(page.getByText('Queued — not collected yet', { exact: false })).toBeVisible()

  // A second request while one is pending resolves to the same job: an owner
  // cannot stack repeated reads against their provider by clicking again.
  await sync.getByRole('button').click()
  await expect(sync.getByRole('status')).toContainText('Collection queued')
  expect((await sql`select id from opportunity_sync_jobs where tenant_id = ${tenantA}`).length).toBe(1)

  // The worker endpoint is cron-authenticated and never browser-reachable.
  for (const headers of [{}, { Authorization: 'Bearer wrong-secret' }]) {
    const response = await context.request.get('/api/platform-sync', { headers, failOnStatusCode: false })
    expect(response.status()).toBe(401)
  }
  expect((await sql`select state, attempts from opportunity_sync_jobs where id = ${queued.id}`)[0].attempts).toBe(0)

  // Stand in for the worker: no provider is contacted anywhere in this suite.
  const fetchedAt = new Date(Date.now() - 3600000).toISOString()
  const snapshot = {
    tenantId: tenantA, locationId: 'synthetic-customer-location', provider: 'ghl', endpoint: '/opportunities/search', apiVersion: 'v3',
    startedAt: fetchedAt, fetchedAt, coverage: 'complete', pages: 1,
    records: [
      { id: 'synthetic-1', locationId: 'synthetic-customer-location', status: 'open', pipelineId: 'pipeline-1', pipelineStageId: 'stage-1', monetaryValue: 4997, createdAt: fetchedAt, updatedAt: fetchedAt, lastStageChangeAt: '2026-01-01T00:00:00+00:00', lastStatusChangeAt: fetchedAt },
      { id: 'synthetic-2', locationId: 'synthetic-customer-location', status: 'won', pipelineId: 'pipeline-1', pipelineStageId: 'stage-2', monetaryValue: null, createdAt: fetchedAt, updatedAt: fetchedAt, lastStageChangeAt: fetchedAt, lastStatusChangeAt: fetchedAt },
    ],
    limitations: ['Synthetic browser-test snapshot; no customer account was contacted.'],
  }
  await sql`update opportunity_sync_jobs set state = 'succeeded', attempts = 1, completed_at = now() where id = ${queued.id}`
  await sql`insert into opportunity_snapshots (tenant_id, job_id, connection_version, snapshot) values (${tenantA}, ${queued.id}, ${queued.connection_version}, ${sql.json(snapshot)})`
  await page.reload()
  await expect(page.getByText(`Retrieved ${fetchedAt}`, { exact: false })).toBeVisible()
  await expect(page.getByText('Collected within the last day.')).toBeVisible()
  await expect(page.getByText('Open 1 · Won 1 · Lost 0 · Abandoned 0')).toBeVisible()
  await expect(page.getByText('Open and unchanged for 14+ days: 1', { exact: false })).toBeVisible()
  await expect(page.getByText('not collected cash, deposits, profit, unique customers or attribution', { exact: false })).toBeVisible()
  await expect(page.getByText('Synthetic browser-test snapshot; no customer account was contacted.')).toBeVisible()
  await expect(page.getByText('Collected', { exact: false }).first()).toBeVisible()
  // Raw customer record identifiers are not rendered into the page.
  expect(await page.content()).not.toContain('synthetic-1')

  // A member holding an owner-rendered form still cannot queue a provider read.
  await context.clearCookies()
  await signIn(context, 'member@example.test')
  await sync.getByRole('button').click()
  await expect(sync.getByRole('status')).toContainText('membership cannot')
  expect((await sql`select id from opportunity_sync_jobs where tenant_id = ${tenantA}`).length).toBe(1)
  await page.reload()
  await expect(page.getByText('Only a workspace owner can request a collection.')).toBeVisible()
})
