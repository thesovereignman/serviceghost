import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { confirmedGrowRecipientDigest } from '@/lib/scorecard/confirmed-grow-config'
import { signEmailToken, signPrivateConfirmToken, type EmailTokenPayload } from '@/lib/email/tokens'

const localUrl = process.env.GROW_CONFIRM_TEST_DATABASE_URL
const secret = 'grow-local-only-signed-token-fixture'
const legacyRelease = vi.fn()
const alert = vi.fn<(alert: unknown) => Promise<boolean>>(async () => true)
const transport = vi.fn<(to: string, message: { subject: string; html: string; text: string }, key: string) => Promise<string>>(async () => 'fixture-message-id')
let fixture: ReturnType<typeof postgres>
let queue: typeof import('@/lib/scorecard/confirmed-grow-queue')
let complete: typeof import('@/lib/email/opt-in').completeScorecardOptIn
let notices: typeof import('@/lib/scorecard/grow-notices')

describe.skipIf(!localUrl)('Grow confirmation in disposable Postgres', () => {
  beforeAll(async () => {
    const url = new URL(localUrl!)
    if (url.hostname !== '127.0.0.1' || url.pathname !== '/sg_grow_confirmation_test') {
      throw new Error('Use the dedicated local Grow confirmation test database')
    }
    fixture = postgres(url.toString(), { max: 8 })
    await fixture.unsafe(`
      DROP TABLE IF EXISTS public.sg_grow_scorecard_jobs;
      CREATE TABLE IF NOT EXISTS public.leads (
        id uuid PRIMARY KEY, source text NOT NULL, email text NOT NULL, status text NOT NULL DEFAULT 'new',
        email_opt_in_jti text, email_confirmed_at timestamptz, website_url text
      );
      CREATE TABLE IF NOT EXISTS public.email_suppressions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE NOT NULL, reason text NOT NULL
      );
    `).simple()
    const schemaConnection = await fixture.reserve()
    try {
      await schemaConnection.unsafe(readFileSync('db/migrations/confirmed-grow-scorecards.sql', 'utf8')).simple()
    } finally {
      schemaConnection.release()
    }
    vi.doMock('@/db', () => ({ db: drizzle(fixture) }))
    vi.doMock('@/lib/email/ses-client', () => ({ getSesClient: () => null }))
    vi.doMock('@/lib/leads/notify', () => ({ sendScorecardOptInEmail: vi.fn(), sendGrowRequestAlert: alert }))
    vi.doMock('@/lib/email/grow-transactional', () => ({ sendGrowTransactionalEmail: transport }))
    vi.doMock('@/lib/scorecard/autoflow/runner', () => ({ releaseConfirmedScorecard: legacyRelease }))
    vi.stubEnv('SESSION_SECRET', secret)
    vi.stubEnv('VERCEL_ENV', 'test')
    const optIn = await import('@/lib/email/opt-in')
    complete = optIn.completeScorecardOptIn
    queue = await import('@/lib/scorecard/confirmed-grow-queue')
    notices = await import('@/lib/scorecard/grow-notices')
  })
  beforeEach(async () => {
    vi.unstubAllGlobals()
    vi.stubEnv('SCORECARD_GROW_ENABLED', 'true')
    vi.stubEnv('SCORECARD_GROW_WEBHOOK_URL', 'https://api2.cursor.sh/hooks/local-test')
    vi.stubEnv('SCORECARD_GROW_WEBHOOK_SECRET', 'Bearer fixture')
    vi.stubEnv('CRON_SECRET', 'local-cron-fixture')
    vi.stubEnv('SCORECARD_GROW_DAILY_CAP', '')
    alert.mockClear()
    transport.mockClear()
    legacyRelease.mockClear()
    await fixture.unsafe('TRUNCATE public.sg_grow_scorecard_jobs, public.leads, public.email_suppressions').simple()
  })
  afterAll(async () => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    if (fixture) await fixture.end()
  })
  async function pending(source = 'jason-report-grow', site = 'https://contractor.example.com'): Promise<EmailTokenPayload> {
    const id = randomUUID()
    const payload: EmailTokenPayload = {
      purpose: 'confirm', leadId: id, jti: randomUUID(), email: id + '@example.test',
      ...(source === 'jason-report-grow' ? { websiteOrigin: site } : {}),
      exp: Math.floor(Date.now() / 1000) + 3600,
    }
    await fixture`INSERT INTO leads (id, source, email, email_opt_in_jti, website_url)
      VALUES (${id}, ${source}, ${payload.email}, ${payload.jti}, ${site})`
    return payload
  }
  const submit = (p: EmailTokenPayload) => complete(signEmailToken(p, secret))
  async function jobs(id: string) {
    return fixture`SELECT state FROM sg_grow_scorecard_jobs WHERE lead_id = ${id}`
  }
  it('a scanner GET renders the form; only the owner confirmation action queues the report', async () => {
    const lead = await pending()
    const token = signPrivateConfirmToken({ ...lead, purpose: 'confirm', websiteOrigin: lead.websiteOrigin! }, secret)
    const { default: confirmPage } = await import('@/app/(marketing)/email/confirm/page')
    const { POST } = await import('@/app/(marketing)/email/confirm/submit/route')
    expect(await confirmPage({ searchParams: Promise.resolve({ token }) })).toBeTruthy()
    const post = (site: string) => POST(new Request('https://serviceghost.ai/email/confirm/submit', {
      method: 'POST', headers: { Origin: 'null', 'Sec-Fetch-Site': site }, body: new URLSearchParams({ token }),
    }))
    expect((await post('cross-site')).status).toBe(403)
    expect(await jobs(lead.leadId)).toHaveLength(0)
    const [row] = await fixture`SELECT email_confirmed_at FROM leads WHERE id = ${lead.leadId}`
    expect(row.email_confirmed_at).toBeNull()
    const response = await post('same-origin')
    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('/email/confirmed?status=confirmed&report=grow')
    expect(await jobs(lead.leadId)).toEqual([{ state: 'queued' }])
  })
  it('commits one job for concurrent confirmations and never enrolls the lead in legacy fulfillment', async () => {
    const lead = await pending()
    expect(await jobs(lead.leadId)).toHaveLength(0)
    const results = await Promise.all(Array.from({ length: 8 }, () => submit(lead)))
    expect(results.filter(r => r.status === 'confirmed')).toHaveLength(1)
    expect(results.filter(r => r.status === 'already')).toHaveLength(7)
    expect(await jobs(lead.leadId)).toEqual([{ state: 'queued' }])
    expect(legacyRelease).not.toHaveBeenCalled()
  })
  it('rejects expired, superseded, wrong-purpose and address-mismatched tokens', async () => {
    const lead = await pending()
    for (const invalid of [{ purpose: 'unsubscribe' as const }, { jti: 'superseded' }, { email: 'other@example.test' }]) {
      expect(await submit({ ...lead, ...invalid })).toMatchObject({ status: 'invalid' })
    }
    expect(await submit({ ...lead, exp: 1 })).toMatchObject({ status: 'expired' })
    expect(await jobs(lead.leadId)).toHaveLength(0)
  })
  it.each(['complaint', 'unsubscribe', 'hard_bounce', 'ses_suppression'])('honors %s even after the link was issued', async reason => {
    const lead = await pending()
    await fixture`INSERT INTO email_suppressions(email,reason) VALUES (${lead.email}, ${reason})`
    expect(await submit(lead)).toMatchObject({ status: 'invalid' })
    expect(await jobs(lead.leadId)).toHaveLength(0)
  })
  it('keeps the signed link usable when the queue insert fails', async () => {
    const lead = await pending()
    // Deliberately create a conflicting row to make the queue insert fail.
    await fixture`INSERT INTO sg_grow_scorecard_jobs(lead_id, website_url, recipient_digest, business_host) VALUES (${lead.leadId}, 'https://contractor.example.com', ${confirmedGrowRecipientDigest(lead.email)}, 'contractor.example.com')`
    expect(await submit(lead)).toMatchObject({ status: 'error' })
    const [stillPending] = await fixture`SELECT email_confirmed_at, email_opt_in_jti FROM leads WHERE id = ${lead.leadId}`
    expect(stillPending).toEqual({ email_confirmed_at: null, email_opt_in_jti: lead.jti })
    await fixture`DELETE FROM sg_grow_scorecard_jobs WHERE lead_id = ${lead.leadId}`
    expect(await submit(lead)).toMatchObject({ status: 'confirmed' })
    expect(await jobs(lead.leadId)).toHaveLength(1)
  })
  it('returns only one lease to concurrent workers and holds delivery for a later complaint', async () => {
    const lead = await pending()
    await submit(lead)
    const claimed = (await Promise.all([queue.claimConfirmedGrow(), queue.claimConfirmedGrow()])).filter(v => v !== null)
    expect(claimed).toHaveLength(1)
    expect(Object.keys(claimed[0]).sort()).toEqual(['lead_id', 'lease_id', 'website_url'])
    await fixture`INSERT INTO email_suppressions(email, reason) VALUES (${lead.email}, 'complaint')`
    expect(await queue.eligibleGrowRecipient(claimed[0])).toBeNull()
    expect(await jobs(lead.leadId)).toEqual([{ state: 'suppressed' }])
    expect(await queue.claimConfirmedGrow()).toBeNull()
  })
  it('recovers crashed workers, fences off their old leases and stops after three attempts', async () => {
    const lead = await pending()
    await submit(lead)
    for (let attempt = 0; attempt < 3; attempt++) {
      const lease = await queue.claimConfirmedGrow()
      expect(lease?.lead_id).toBe(lead.leadId)
      await fixture`UPDATE sg_grow_scorecard_jobs SET next_attempt_at = now() - interval '1 second' WHERE lead_id = ${lead.leadId}`
      expect(await queue.eligibleGrowRecipient(lease!)).toBeNull()
    }
    expect(await queue.claimConfirmedGrow()).toBeNull()
    expect(await jobs(lead.leadId)).toEqual([{ state: 'failed' }])
  })
  it('dispatches only the public origin and opaque ID; 2xx only marks acceptance for processing', async () => {
    const lead = await pending()
    const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>()
      .mockResolvedValue(new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', send)
    expect(await queue.dispatchConfirmedGrow()).toBe('idle')
    await submit(lead)
    expect(await queue.dispatchConfirmedGrow()).toBe('accepted')
    expect(send).toHaveBeenCalledTimes(1)
    const [url, req] = send.mock.calls[0]
    expect(url).toBe('https://api2.cursor.sh/hooks/local-test')
    expect(req.redirect).toBe('error')
    expect(req.body && JSON.parse(String(req.body))).toEqual({
      type: 'jason.report.grow.confirmed', job_id: lead.leadId, website: 'https://contractor.example.com',
    })
    expect(req.headers).toMatchObject({ 'Idempotency-Key': 'jason-grow-' + lead.leadId })
    const [row] = await fixture`SELECT state, accepted_at IS NOT NULL AS accepted, delivery_id, delivered_at FROM sg_grow_scorecard_jobs`
    expect(row).toEqual({ state: 'accepted', accepted: true, delivery_id: null, delivered_at: null })
    expect(await queue.dispatchConfirmedGrow()).toBe('idle')
  })
  it('retries a lost acknowledgement with the same idempotency key; stops after bounded failures', async () => {
    const lead = await pending()
    await submit(lead)
    const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockRejectedValue(new Error('ambiguous'))
    vi.stubGlobal('fetch', send)
    for (const expected of ['retry', 'retry', 'failed']) {
      expect(await queue.dispatchConfirmedGrow()).toBe(expected)
      await fixture`UPDATE sg_grow_scorecard_jobs SET next_attempt_at=now() WHERE lead_id=${lead.leadId}`
    }
    expect(await queue.dispatchConfirmedGrow()).toBe('idle')
    expect(send).toHaveBeenCalledTimes(3)
    for (const [, req] of send.mock.calls) {
      expect(req.headers).toMatchObject({ 'Idempotency-Key': 'jason-grow-' + lead.leadId })
    }
  })
  it('rejects the generic alert webhook, untrusted origins, and suppressed jobs without transmitting', async () => {
    const lead = await pending()
    await submit(lead)
    const send = vi.fn()
    vi.stubGlobal('fetch', send)
    vi.stubEnv('SCORECARD_GROW_ENABLED', '')
    expect(await queue.dispatchConfirmedGrow()).toBe('disabled')
    expect(await jobs(lead.leadId)).toEqual([{ state: 'queued' }])
    vi.stubEnv('SCORECARD_GROW_ENABLED', 'true')
    vi.stubEnv('SCORECARD_FORM_ALERT_WEBHOOK_URL', 'https://api2.cursor.sh/hooks/local-test')
    expect(await queue.dispatchConfirmedGrow()).toBe('disabled')
    vi.stubEnv('SCORECARD_FORM_ALERT_WEBHOOK_URL', '')
    vi.stubEnv('SCORECARD_GROW_WEBHOOK_URL', 'https://api2.cursor.sh.attacker.invalid/path')
    expect(await queue.dispatchConfirmedGrow()).toBe('disabled')
    vi.stubEnv('SCORECARD_GROW_WEBHOOK_URL', 'https://api2.cursor.sh/hooks/local-test')
    await fixture`INSERT INTO email_suppressions(email, reason) VALUES (${lead.email}, 'unsubscribe')`
    expect(await queue.dispatchConfirmedGrow()).toBe('idle')
    expect(await jobs(lead.leadId)).toEqual([{ state: 'suppressed' }])
    expect(send).not.toHaveBeenCalled()
  })
  it('rejects edits to the signed website or source before the owner confirms', async () => {
    const lead = await pending()
    const signed = signPrivateConfirmToken({ ...lead, purpose: 'confirm', websiteOrigin: lead.websiteOrigin! }, secret)
    await fixture`UPDATE leads SET website_url='https://unrelated.example.com' WHERE id=${lead.leadId}`
    expect(await complete(signed)).toMatchObject({ status: 'invalid' })
    await fixture`UPDATE leads SET website_url=${lead.websiteOrigin!}, source='assessment' WHERE id=${lead.leadId}`
    expect(await complete(signed)).toMatchObject({ status: 'invalid' })
    expect(await jobs(lead.leadId)).toHaveLength(0)
    const [row] = await fixture`SELECT email_confirmed_at FROM leads WHERE id=${lead.leadId}`
    expect(row.email_confirmed_at).toBeNull()
    expect(legacyRelease).not.toHaveBeenCalled()
  })
  it('holds a job if the CRM changes the confirmed business site before dispatch', async () => {
    const lead = await pending()
    await submit(lead)
    await fixture`UPDATE leads SET website_url='https://unrelated.example.com' WHERE id=${lead.leadId}`
    const [job] = await fixture`SELECT website_url FROM sg_grow_scorecard_jobs WHERE lead_id=${lead.leadId}`
    expect(job.website_url).toBe('https://contractor.example.com')
    const send = vi.fn()
    vi.stubGlobal('fetch', send)
    expect(await queue.dispatchConfirmedGrow()).toBe('idle')
    expect(await jobs(lead.leadId)).toEqual([{ state: 'suppressed' }])
    expect(send).not.toHaveBeenCalled()
  })
  it('holds a job if the CRM changes the mailbox after it was confirmed', async () => {
    const lead = await pending()
    await submit(lead)
    await fixture`UPDATE leads SET email='different@example.test' WHERE id=${lead.leadId}`
    const send = vi.fn()
    vi.stubGlobal('fetch', send)
    expect(await queue.dispatchConfirmedGrow()).toBe('idle')
    expect(await jobs(lead.leadId)).toEqual([{ state: 'suppressed' }])
    expect(send).not.toHaveBeenCalled()
  })
  it('keeps the existing assessment confirmation on its original fulfillment path while the lane is off', async () => {
    vi.stubEnv('SCORECARD_GROW_ENABLED', '')
    const lead = await pending('assessment')
    expect(await submit(lead)).toMatchObject({ status: 'confirmed' })
    expect(legacyRelease).toHaveBeenCalledExactlyOnceWith(lead.leadId)
    expect(await jobs(lead.leadId)).toHaveLength(0)
  })
  it('queues the same durable job for a confirmed assessment and dispatches the unchanged payload', async () => {
    const lead = await pending('assessment', 'https://Contractor.Example.com')
    expect(await submit(lead)).toEqual({ status: 'confirmed' })
    expect(legacyRelease).not.toHaveBeenCalled()
    const [row] = await fixture`SELECT state, source, business_host, website_url, skip_reason FROM sg_grow_scorecard_jobs WHERE lead_id=${lead.leadId}`
    expect(row).toEqual({ state: 'queued', source: 'assessment', business_host: 'contractor.example.com',
      website_url: 'https://contractor.example.com', skip_reason: null })
    expect(await submit(lead)).toEqual({ status: 'already' })
    const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>().mockResolvedValue(new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', send)
    expect(await queue.dispatchConfirmedGrow()).toBe('accepted')
    expect(JSON.parse(String(send.mock.calls[0][1].body))).toEqual({
      type: 'jason.report.grow.confirmed', job_id: lead.leadId, website: 'https://contractor.example.com',
    })
  })
  it('confirms an assessment it cannot build for without a job or a build promise', async () => {
    const lead = await pending('assessment', 'not a url')
    expect(await submit(lead)).toEqual({ status: 'confirmed', held: true })
    expect(await jobs(lead.leadId)).toHaveLength(0)
    expect(legacyRelease).not.toHaveBeenCalled()
  })
  it('allows one job per business host per 30 days across sources, emails and www', async () => {
    const first = await pending('jason-report-grow', 'https://www.contractor.example.com')
    expect(await submit(first)).toEqual({ status: 'confirmed', grow: true })
    const second = await pending('assessment', 'https://contractor.example.com')
    expect(await submit(second)).toEqual({ status: 'confirmed', held: true })
    const [row] = await fixture`SELECT state, skip_reason FROM sg_grow_scorecard_jobs WHERE lead_id=${second.leadId}`
    expect(row).toEqual({ state: 'skipped', skip_reason: 'host_30d' })
    // Older than 30 days no longer blocks.
    await fixture`UPDATE sg_grow_scorecard_jobs SET created_at = now() - interval '31 days' WHERE lead_id=${first.leadId}`
    const third = await pending('jason-report-grow', 'https://contractor.example.com')
    expect(await submit(third)).toEqual({ status: 'confirmed', grow: true })
  })
  it('stores requests over the daily cap as skipped and never dispatches them', async () => {
    vi.stubEnv('SCORECARD_GROW_DAILY_CAP', '2')
    const results = []
    for (const host of ['a', 'b', 'c']) results.push(await submit(await pending('jason-report-grow', `https://${host}.example.com`)))
    expect(results).toEqual([
      { status: 'confirmed', grow: true }, { status: 'confirmed', grow: true }, { status: 'confirmed', held: true, grow: true },
    ])
    const states = await fixture`SELECT business_host, state, skip_reason FROM sg_grow_scorecard_jobs ORDER BY business_host`
    expect(states.map(r => [r.business_host, r.state, r.skip_reason])).toEqual([
      ['a.example.com', 'queued', null], ['b.example.com', 'queued', null], ['c.example.com', 'skipped', 'daily_cap'],
    ])
    const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>().mockResolvedValue(new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', send)
    expect(await queue.dispatchConfirmedGrow()).toBe('accepted')
    expect(await queue.dispatchConfirmedGrow()).toBe('accepted')
    expect(await queue.dispatchConfirmedGrow()).toBe('idle')
    expect(send.mock.calls.map(([, req]) => JSON.parse(String(req.body)).website).sort())
      .toEqual(['https://a.example.com', 'https://b.example.com'])
  })
  it('never exceeds the daily cap under concurrent confirmations', async () => {
    vi.stubEnv('SCORECARD_GROW_DAILY_CAP', '3')
    const leads = await Promise.all(Array.from({ length: 8 }, (_, i) => pending('jason-report-grow', `https://shop${i}.example.com`)))
    await Promise.all(leads.map(submit))
    const [row] = await fixture`SELECT count(*) FILTER (WHERE state='queued')::int AS queued, count(*) FILTER (WHERE state='skipped')::int AS skipped FROM sg_grow_scorecard_jobs`
    expect(row).toEqual({ queued: 3, skipped: 5 })
  })
  it('alerts Jason for every request, emails the building notice once, and makes no promise for skipped ones', async () => {
    vi.stubEnv('SCORECARD_GROW_DAILY_CAP', '1')
    const queued = await pending('assessment', 'https://queued.example.com')
    const skipped = await pending('jason-report-grow', 'https://skipped.example.com')
    await submit(queued)
    await submit(skipped)
    expect(await notices.processGrowNotices()).toEqual({ alerts: 2, acks: 1, errors: 0 })
    expect(alert).toHaveBeenCalledTimes(2)
    const alerts = alert.mock.calls.map(([a]) => a as { businessHost: string; state: string; skipReason: string | null; maskedEmail: string })
    expect(alerts.find(a => a.businessHost === 'skipped.example.com')).toMatchObject({ state: 'skipped', skipReason: 'daily_cap' })
    for (const a of alerts) expect(JSON.stringify(a)).not.toContain(queued.email)
    expect(alerts.every(a => /^.\*\*\*@example\.test$/.test(a.maskedEmail))).toBe(true)
    expect(transport).toHaveBeenCalledTimes(1)
    const [to, message, key] = transport.mock.calls[0]
    expect(to).toBe(queued.email)
    expect(key).toBe('jason-grow-building-' + queued.leadId)
    expect(message.text).toContain('queued.example.com')
    expect(message.text).toContain('Jason Rashidnia')
    expect(message.text).toContain('5411 Doc Pricher Rd. Plant City, FL 33565')
    expect(message.text).not.toMatch(/\$|stripe|checkout|http/i)
    await fixture`UPDATE sg_grow_scorecard_jobs SET notices_claimed_at = now() - interval '1 hour'`
    expect(await notices.processGrowNotices()).toEqual({ alerts: 0, acks: 0, errors: 0 })
  })
  it('holds the building notice for an inbox suppressed after confirming but still alerts Jason', async () => {
    const lead = await pending()
    await submit(lead)
    await fixture`INSERT INTO email_suppressions(email, reason) VALUES (${lead.email}, 'complaint')`
    expect(await notices.processGrowNotices()).toEqual({ alerts: 1, acks: 0, errors: 0 })
    expect(transport).not.toHaveBeenCalled()
  })
  it('retries a failed alert on a later run and reports stuck accepted jobs', async () => {
    alert.mockResolvedValueOnce(false)
    const lead = await pending()
    await submit(lead)
    expect(await notices.processGrowNotices()).toMatchObject({ alerts: 0, acks: 1, errors: 1 })
    await fixture`UPDATE sg_grow_scorecard_jobs SET notices_claimed_at = now() - interval '5 minutes'`
    expect(await notices.processGrowNotices()).toMatchObject({ alerts: 1, acks: 0 })
    expect(await notices.countStuckGrowJobs()).toBe(0)
    await fixture`UPDATE sg_grow_scorecard_jobs SET state='accepted', accepted_at = now() - interval '25 hours'`
    expect(await notices.countStuckGrowJobs()).toBe(1)
  })
})
