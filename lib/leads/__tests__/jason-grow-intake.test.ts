import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { readEmailToken } from '@/lib/email/tokens'

const localUrl = process.env.GROW_INTAKE_TEST_DATABASE_URL
const secret = 'local-only-grow-intake-token-test-secret'
describe.skipIf(!localUrl)('Grow intake on PostgreSQL', () => {
  let pool: ReturnType<typeof postgres>
  let submit: typeof import('@/lib/leads/jason-grow-intake').requestGrowConfirmation
  const provider = vi.fn<typeof fetch>()

  beforeAll(async () => {
    const url = new URL(localUrl!)
    if (url.hostname !== '127.0.0.1' || url.pathname !== '/sg_grow_intake_test') {
      throw new Error('Use a dedicated local sg_grow_intake_test database')
    }
    pool = postgres(url.href, { max: 6, onnotice() {} })
    await pool.unsafe('DROP TABLE IF EXISTS public.sg_grow_scorecard_jobs').simple()
    await pool.unsafe(`
      CREATE TABLE IF NOT EXISTS leads (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(),
        name text NOT NULL, email text NOT NULL, website_url text, phone text, business_name text,
        business_type text, notes text, source text NOT NULL, status text DEFAULT 'new', attribution jsonb,
        email_confirmed_at timestamptz, email_opt_in_jti text, email_receipt_sent_at timestamptz
      )
    `)
    const migration = await pool.reserve()
    try {
      for (const file of ['0007_grow_opt_in_delivery.sql', '0006_email_opt_in.sql', 'growthos-website-forms.sql', 'form-rate-limits-and-spam-outbox.sql', 'confirmed-grow-scorecards.sql']) {
        await migration.unsafe(readFileSync('db/migrations/' + file, 'utf8')).simple()
      }
    } finally {
      migration.release()
    }
    await pool`DELETE FROM sg_form_rate_limits WHERE key='ip:unknown'`
    vi.doMock('@/db', () => ({ db: drizzle(pool) }))
    vi.doMock('@/lib/env', () => ({ env: {
      RESEND_API_KEY: 'fixture', RESEND_FROM: 'Scorecards <fixture@example.test>',
      SES_REPLY_TO_EMAIL: 'fixture@example.test', NEXT_PUBLIC_APP_URL: 'https://example.test',
    } }))
    vi.doMock('node:dns/promises', () => ({ resolveMx: async () => [{ exchange: 'mx.example.test', priority: 1 }],
      resolve4: async () => [], resolve6: async () => [] }))
    vi.doMock('@/lib/email/ses-client', () => ({ getSesClient: () => null }))
    vi.doMock('@/lib/scorecard/confirmed-grow', async original => ({
      ...await original<typeof import('@/lib/scorecard/confirmed-grow')>(), isConfirmedGrowDeliveryConfigured: () => true,
    }))
    vi.stubEnv('VERCEL_ENV', 'test')
    vi.stubEnv('TURNSTILE_SECRET_KEY', '')
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '')
    vi.stubEnv('SESSION_SECRET', secret)
    vi.stubGlobal('fetch', provider)
    ;({ requestGrowConfirmation: submit } = await import('@/lib/leads/jason-grow-intake'))
  })
  beforeEach(() => { provider.mockReset() })
  afterAll(async () => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    if (pool) await pool.end()
  })

  it('keeps one canonical lead and one provider delivery key for simultaneous requests', async () => {
    const email = randomUUID() + '@example.test'
    provider.mockImplementation(async () => Response.json({ id: 'fixture-delivery' }))
    await Promise.all(Array.from({ length: 8 }, () => submit('grow.example.test', email)))
    const calls = provider.mock.calls.map(([, init]) => ({
      key: new Headers(init!.headers).get('Idempotency-Key'), body: JSON.parse(String(init!.body)),
    }))
    expect(calls.length).toBeGreaterThan(0)
    expect(new Set(calls.map(call => call.key)).size).toBe(1)
    expect(new Set(calls.map(call => JSON.stringify(call.body))).size).toBe(1)
    const rows = await pool`SELECT * FROM leads WHERE email = ${email}`
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ source: 'jason-report-grow', website_url: 'https://grow.example.test',
      email_confirmed_at: null, email_opt_in_delivery_id: 'fixture-delivery' })
    expect(await pool`SELECT lead_id FROM sg_growthos_form_outbox WHERE lead_id=${rows[0].id}`).toHaveLength(0)
    expect(await pool`SELECT lead_id FROM sg_grow_scorecard_jobs WHERE lead_id=${rows[0].id}`).toHaveLength(0)
    const token = new URL(calls[0].body.text.match(/https:\/\/\S+\/email\/confirm\?token=\S+/)[0]).searchParams.get('token')!
    expect(token.startsWith('grow1.')).toBe(true)
    expect(Buffer.from(token.slice(6), 'base64url').includes(Buffer.from(email))).toBe(false)
    expect(readEmailToken(token, secret)).toMatchObject({ ok: true, payload: { email, jti: rows[0].email_opt_in_jti } })
    const changed = Buffer.from(token.slice(6), 'base64url')
    changed[28] ^= 1
    expect(readEmailToken('grow1.' + changed.toString('base64url'), secret)).toMatchObject({ ok: false })
    await submit('grow.example.test', email)
    expect(provider).toHaveBeenCalledTimes(calls.length)
  })

  it('goes from a real form to a scanner-safe confirmation page and exactly one job after POST', async () => {
    const { POST } = await import('@/app/api/jason-grow/route')
    const { default: confirmationPage } = await import('@/app/(marketing)/email/confirm/page')
    const { POST: confirm } = await import('@/app/(marketing)/email/confirm/submit/route')
    const email = randomUUID() + '@example.test'
    provider.mockResolvedValueOnce(Response.json({ id: 'fixture-confirmed-journey' }))
    const response = await POST(new Request('https://serviceghost.ai/api/jason-grow', {
      method: 'POST', headers: { Origin: 'https://jason.report' }, body: new URLSearchParams({ website: 'Example.com', email,
        sg_form_started: String(Date.now() - 5000), company_website: '' }),
    }))
    expect(response.status).toBe(202)
    expect(await response.json()).toEqual({ status: 'awaiting_confirmation' })
    const [lead] = await pool`SELECT id, email_confirmed_at FROM leads WHERE email=${email}`
    const jobs = () => pool`SELECT state FROM sg_grow_scorecard_jobs WHERE lead_id=${lead.id}`
    expect(lead.email_confirmed_at).toBeNull()
    expect(await jobs()).toHaveLength(0)
    const sent = JSON.parse(String(provider.mock.calls[0][1]?.body))
    expect(sent.subject).toContain('jason.report Growth scorecard preview from Service Ghost')
    expect(sent.text).toMatch(/On the page that opens/)
    const link = new URL(sent.text.match(/https:\/\/\S+\/email\/confirm\?token=\S+/)[0])
    const token = link.searchParams.get('token')!
    const html = renderToStaticMarkup(await confirmationPage({ searchParams: Promise.resolve({ token }) }))
    expect(html).toContain('Confirm my email')
    expect(html).toContain(token)
    expect(await jobs()).toHaveLength(0)
    expect(html).toContain('/email/confirm/submit')
    const confirmSubmit = () => confirm(new Request('https://example.test/email/confirm/submit', {
      method: 'POST', body: new URLSearchParams({ token }), headers: { Origin: 'null', 'Sec-Fetch-Site': 'same-origin' },
    }))
    const completed = await confirmSubmit()
    expect(completed.status).toBe(303)
    expect(completed.headers.get('location')).toBe('/email/confirmed?status=confirmed&report=grow')
    const repeated = await confirmSubmit()
    expect(repeated.status).toBe(303)
    expect(repeated.headers.get('location')).toBe('/email/confirmed?status=already&report=grow')
    expect(await jobs()).toEqual([{ state: 'queued' }])
    expect(await pool`SELECT lead_id FROM sg_growthos_form_outbox WHERE lead_id=${lead.id}`).toHaveLength(0)
    expect(provider).toHaveBeenCalledTimes(1)
  })

  it('delivers a reviewed preview only to a confirmed owner, holds suppressions, and records one provider receipt', async () => {
    const publications: Record<string, object> = {}
    vi.doMock('@/lib/scorecard/grow-preview-publications', () => ({ GROW_PREVIEW_PUBLICATIONS: publications }))
    vi.doMock('@/lib/scorecard/grow-preview-proof', () => ({ verifiedGrowPreview: async () => 'https://serviceghost.ai/fixture-score' }))
    const { deliverPublishedGrowPreviews: deliver } = await import('@/lib/scorecard/grow-preview-delivery')
    const { confirmedGrowRecipientDigest } = await import('@/lib/scorecard/confirmed-grow-config')
    const makeAccepted = async () => {
      const email = randomUUID() + '@example.test'
      const [lead] = await pool`INSERT INTO leads (source, name, email, website_url, email_confirmed_at)
        VALUES ('jason-report-grow','there',${email},'https://fixture.example.com',now()) RETURNING id`
      await pool`INSERT INTO sg_grow_scorecard_jobs (lead_id, state, accepted_at, recipient_digest, website_url, business_host)
        VALUES (${lead.id}, 'accepted', now(), ${confirmedGrowRecipientDigest(email)}, 'https://fixture.example.com', 'fixture.example.com')`
      return { id: lead.id, email }
    }
    const metadata = { businessHost: 'fixture.example.com' }
    vi.stubEnv('VERCEL_ENV', 'production')
    try {
      vi.stubEnv('SCORECARD_GROW_ENABLED', 'false')
      expect(await deliver()).toBe('disabled')
      vi.stubEnv('SCORECARD_GROW_ENABLED', 'true')
      const owner = await makeAccepted()
      expect(await deliver()).toBe('idle')
      publications[owner.id] = metadata
      const bad = await makeAccepted()
      publications[bad.id] = metadata
      await pool`INSERT INTO email_suppressions (email,reason) VALUES (${bad.email},'complaint')`
      const changed = await makeAccepted()
      publications[changed.id] = metadata
      await pool`UPDATE leads SET email=${randomUUID() + '@example.test'} WHERE id=${changed.id}`
      const moved = await makeAccepted()
      publications[moved.id] = metadata
      await pool`UPDATE leads SET website_url='https://other.example.com' WHERE id=${moved.id}`
      provider.mockResolvedValueOnce(Response.json({ id: 'fixture-preview-delivery' }))
      const results = await Promise.all(Array.from({ length: 6 }, () => deliver()))
      expect(results.filter(value => value === 'delivered')).toHaveLength(1)
      expect(results.filter(value => value === 'suppressed')).toHaveLength(2)
      expect(results.filter(value => value === 'ineligible')).toHaveLength(1)
      const [row] = await pool`SELECT state,delivery_id FROM sg_grow_scorecard_jobs WHERE lead_id=${owner.id}`
      expect(row).toEqual({ state: 'delivered', delivery_id: 'fixture-preview-delivery' })
      expect(await deliver()).toBe('idle')
      expect(provider).toHaveBeenCalledTimes(1)
      const sent = JSON.parse(String(provider.mock.calls[0][1]?.body))
      expect(sent.to).toEqual([owner.email])
      expect(sent.text).toContain('https://serviceghost.ai/fixture-score')
      expect(sent.text).not.toMatch(/stripe|full-report/)
      const retry = await makeAccepted()
      publications[retry.id] = metadata
      provider.mockRejectedValueOnce(new Error('ambiguous')).mockResolvedValueOnce(Response.json({ id: 'fixture-preview-retry' }))
      await expect(deliver()).rejects.toThrow()
      await pool`UPDATE sg_grow_scorecard_jobs SET next_attempt_at=now() WHERE lead_id=${retry.id}`
      expect(await deliver()).toBe('delivered')
      expect(provider.mock.calls[1][1]?.body).toBe(provider.mock.calls[2][1]?.body)
      expect(provider.mock.calls[1][1]?.headers).toEqual(provider.mock.calls[2][1]?.headers)
    } finally {
      vi.stubEnv('VERCEL_ENV', 'test')
      vi.stubEnv('SCORECARD_GROW_ENABLED', 'false')
    }
  })

  it('recovers an ambiguous provider response with exactly the same token and request', async () => {
    const email = randomUUID() + '@example.test'
    provider.mockRejectedValueOnce(new Error('fixture timeout'))
      .mockResolvedValueOnce(Response.json({ id: 'fixture-retry' }))
    await expect(submit('retry.example.test', email)).rejects.toThrow()
    const [pending] = await pool`SELECT * FROM leads WHERE email=${email}`
    expect(pending.email_opt_in_delivery_id).toBeNull()
    await submit('retry.example.test', email)
    expect(provider.mock.calls[1][1]?.body).toBe(provider.mock.calls[0][1]?.body)
    expect(provider.mock.calls[1][1]?.headers).toEqual(provider.mock.calls[0][1]?.headers)
    const [accepted] = await pool`SELECT * FROM leads WHERE email=${email}`
    expect(accepted.id).toBe(pending.id)
    expect(accepted.email_opt_in_delivery_id).toBe('fixture-retry')
  })
})
