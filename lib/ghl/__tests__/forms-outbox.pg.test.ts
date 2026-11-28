import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { claimEmailConfirmation } from '@/lib/email/lead-consent'
import { drainWebsiteForms, queueScorecardStage } from '../forms-outbox'
import { websiteFormWrite } from '../website-write'
import { leads } from '@/db/schema'

const sqlSocket = process.env.SG_FORMS_TEST_SOCKET
if (sqlSocket && !sqlSocket.startsWith('/')) throw Error('Expected an absolute Unix socket path')
const db = sqlSocket
  ? postgres({
      host: sqlSocket,
      port: 55467,
      onnotice() {},
      database: 'sg_forms_isolated',
      user: 'formsqa',
      max: 3,
    })
  : null
const fixture = db ? drizzle(db) : null
vi.mock('@/db', () => ({
  get db() {
    return fixture
  },
}))
const api = vi.hoisted(() => ({ deliver: vi.fn(), verify: vi.fn() }))
vi.mock('../forms-client', async (importReal) => {
  const original = await importReal<typeof import('../forms-client')>()
  return { ...original, deliverFormContact: api.deliver, verifyFormsDestination: api.verify }
})
describe.skipIf(!db)('durable website CRM queue (isolated local Postgres)', () => {
  beforeAll(async () => {
    const [identity] = await db!`select current_database() as db,current_user as actor`
    expect(identity).toMatchObject({ db: 'sg_forms_isolated', actor: 'formsqa' })
    await db!
      .unsafe(
        `CREATE TABLE IF NOT EXISTS leads (id uuid PRIMARY KEY, name text, email text, phone text,
     website_url text,business_name text,business_type text,source text,email_confirmed_at timestamptz);
     ALTER TABLE leads ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now(), ADD COLUMN IF NOT EXISTS notes text,
       ADD COLUMN IF NOT EXISTS status text, ADD COLUMN IF NOT EXISTS attribution jsonb, ADD COLUMN IF NOT EXISTS email_opt_in_jti text,
       ADD COLUMN IF NOT EXISTS email_receipt_sent_at timestamptz;
     CREATE TABLE IF NOT EXISTS email_suppressions(email text PRIMARY KEY)`,
      )
      .simple()
    const reserved = await db!.reserve()
    try {
      await reserved.unsafe(await readFile('db/migrations/growthos-website-forms.sql', 'utf8')).simple()
    } finally {
      reserved.release()
    }
    vi.stubEnv('VERCEL_ENV', 'production')
    api.verify.mockResolvedValue(new Map([['contact.hub_lead_id', 'test-field']]))
  })
  afterAll(async () => {
    vi.unstubAllEnvs()
    await db?.end()
  })
  it('holds first-time scorecards and sends their latest stage once, preserving lower-stage details without duplicate work', async () => {
    const id = randomUUID()
    const email = 'fixture-' + id + '@example.test'
    await websiteFormWrite((writer) =>
      writer
        .insert(leads)
        .values({ id, name: 'Fixture', email, source: 'assessment' })
        .returning({ id: leads.id }),
    )
    await queueScorecardStage(id, 'paid', { 'contact.scorecard_stage': 'paid' }, ['scorecard-unlocked'])
    expect((await drainWebsiteForms(id)).delivered).toBe(0)
    await db!`update leads set email_opt_in_jti='fixture-token' where id=${id}`
    expect(await claimEmailConfirmation(id, 'fixture-token')).toBe(true)
    await queueScorecardStage(id, 'delivered', { 'contact.scorecard_stage': 'delivered' }, [
      'scorecard-unlocked',
    ])
    await queueScorecardStage(
      id,
      'built',
      { 'contact.scorecard_stage': 'built', 'contact.job_capture_score': 43 },
      ['scorecard-built'],
    )
    const [before] = await db!`select revision,fields,tags from sg_growthos_form_outbox where lead_id=${id}`
    expect(before.fields).toEqual({ 'contact.scorecard_stage': 'delivered', 'contact.job_capture_score': 43 })
    expect(before.tags).toContain('scorecard-built')
    await queueScorecardStage(
      id,
      'built',
      { 'contact.scorecard_stage': 'built', 'contact.job_capture_score': 43 },
      ['scorecard-built'],
    )
    expect((await db!`select revision from sg_growthos_form_outbox where lead_id=${id}`)[0].revision).toBe(
      before.revision,
    )
    api.deliver.mockRejectedValueOnce(Error('unavailable')).mockResolvedValue('fixture-growthos-contact')
    expect((await drainWebsiteForms(id)).failed).toBe(1)
    await db!`update sg_growthos_form_outbox set next_attempt_at=now() where lead_id=${id}`
    expect(
      (await Promise.all([drainWebsiteForms(id), drainWebsiteForms(id)])).map((r) => r.delivered).sort(),
    ).toEqual([0, 1])
    expect((await drainWebsiteForms(id)).delivered).toBe(0)
    expect(
      (
        await db!`select contact_id,delivered_revision,revision from sg_growthos_form_outbox where lead_id=${id}`
      )[0],
    ).toMatchObject({ contact_id: 'fixture-growthos-contact', delivered_revision: before.revision })
    await db!`delete from leads where id=${id}`
  })
  it('accepts a fresh live signed confirmation of a pending pre-cutover submission just once', async () => {
    const id = randomUUID()
    await db!`insert into leads(id,name,email,source,email_opt_in_jti)
      values(${id},'fixture','opt-in@example.test','assessment','proof')`
    expect(await claimEmailConfirmation(id, 'wrong')).toBe(false)
    expect(await db!`select 1 from sg_growthos_form_outbox where lead_id=${id}`).toHaveLength(0)
    expect(await claimEmailConfirmation(id, 'proof')).toBe(true)
    expect(await claimEmailConfirmation(id, 'proof')).toBe(false)
    expect(await db!`select released,revision from sg_growthos_form_outbox where lead_id=${id}`).toEqual([
      { released: true, revision: 1 },
    ])
    await db!`delete from leads where id=${id}`
  })
  it('does not enroll a lead when a preview handles the confirmation', async () => {
    const id = randomUUID()
    await db!`insert into leads(id,name,email,source,email_opt_in_jti)
      values(${id},'fixture','preview@example.test','assessment','proof')`
    vi.stubEnv('VERCEL_ENV', 'preview')
    try {
      expect(await claimEmailConfirmation(id, 'proof')).toBe(true)
    } finally {
      vi.stubEnv('VERCEL_ENV', 'production')
    }
    expect(await db!`select 1 from sg_growthos_form_outbox where lead_id=${id}`).toHaveLength(0)
    await db!`delete from leads where id=${id}`
  })
  it('cannot enroll an existing admin/preview lead by replaying a lifecycle stage', async () => {
    const id = randomUUID()
    await db!`insert into leads(id,name,email,source,email_confirmed_at) values(${id},'fixture','unused@example.test','assessment',now())`
    await queueScorecardStage(id, 'paid', { 'contact.scorecard_stage': 'paid' }, ['scorecard-unlocked'])
    expect(await db!`select 1 from sg_growthos_form_outbox where lead_id=${id}`).toHaveLength(0)
    await db!`delete from leads where id=${id}`
  })
})
