import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { GuardedMessage, GuardResult } from './guard'
import { fallbackSubject, sendStaffAlert } from './staff-alert'
import { RESEND_ENDPOINT, sendStaffAlertFallback } from './staff-fallback'

// Exception K3-a: the Resend fallback exists for staff alerts only. fetch is a
// fake; nothing leaves the process.
const STAFF = 'staff@simulator.amazonses.com'
const LEAD = 'lead@simulator.amazonses.com'
const envOf = (vars: Record<string, string> = {}) => vars as unknown as NodeJS.ProcessEnv
const env = envOf({ LEAD_NOTIFY_EMAIL: STAFF, RESEND_API_KEY: 're_synthetic' })
const alert = { kind: 'new_lead' as const, objectId: '5a1c7c3e-0d7f-4b3e-9f39-2d4f7a0c1b11', subject: 'New assessment lead: Synthetic', text: 'Lead details', replyTo: LEAD }

function fakeFetch(status = 200) {
  const requests: { url: string; body: Record<string, unknown> }[] = []
  const fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    requests.push({ url: String(url), body: JSON.parse(String(init?.body)) })
    return new Response('{}', { status })
  }) as typeof globalThis.fetch
  return { fetch, requests }
}

const refused: GuardResult = { ok: false, reason: 'ses_rejected', uncertain: false, retryable: false }

test('a staff alert goes through the guard on the internal stream and needs no fallback when SES accepts it', async () => {
  const guarded: GuardedMessage[] = []
  const { fetch, requests } = fakeFetch()
  const outcomes = await sendStaffAlert(alert, { env, fetch, send: async (message) => { guarded.push(message); return { ok: true, messageId: 'm', sendId: 's' } } })
  assert.deepEqual(guarded.map((m) => [m.campaignId, m.kind, m.to, m.objectId, m.replyTo]), [['sg-internal-alerts', 'new_lead', STAFF, alert.objectId, LEAD]])
  assert.equal(outcomes[0].via, 'ses')
  assert.equal(requests.length, 0)
})

test('K3-a: when SES or the guard refuses, the alert falls back to Resend for the staff address only', async () => {
  const { fetch, requests } = fakeFetch()
  const outcomes = await sendStaffAlert(alert, { env, fetch, send: async () => refused })
  assert.equal(outcomes[0].via, 'resend')
  assert.equal(requests.length, 1)
  assert.equal(requests[0].url, RESEND_ENDPOINT)
  assert.deepEqual(requests[0].body.to, [STAFF], 'never the lead')
  assert.equal(requests[0].body.from, 'Service Ghost <onboarding@resend.dev>')
  assert.equal(requests[0].body.reply_to, LEAD)
  assert.equal(requests[0].body.subject, `[SES refused: ses_rejected] ${alert.subject}`, 'a masked SES outage shows in the staff inbox')
  assert.equal(fallbackSubject('brand_daily_cap', 'New lead'), '[SES refused: brand_daily_cap] New lead')
})

test('K3: no fallback copy when SES may already have the alert, or the lead was alerted within 24 hours', async () => {
  for (const guard of [
    { ok: false, reason: 'ses_outcome_unknown', uncertain: true, retryable: false },
    { ok: false, reason: 'object_cooldown', uncertain: false, retryable: false },
  ] as GuardResult[]) {
    const { fetch, requests } = fakeFetch()
    const outcomes = await sendStaffAlert(alert, { env, fetch, send: async () => guard })
    assert.equal(requests.length, 0, JSON.stringify(guard))
    assert.deepEqual(outcomes.map((o) => [o.via, o.fallback]), [['none', undefined]])
  }
})

test('the fallback refuses anyone outside the staff allowlist, and any serviceghostmail.com sender', async () => {
  const { fetch, requests } = fakeFetch()
  for (const to of [LEAD, 'owner@example.com', `${STAFF}, ${LEAD}`]) {
    assert.deepEqual(await sendStaffAlertFallback({ to, subject: 's', text: 't' }, { env, fetch }), { ok: false, reason: 'not_staff_recipient' }, to)
  }
  for (const from of ['Service Ghost <hello@tx.serviceghostmail.com>', 'alerts@serviceghostmail.com', 'x@news.serviceghostmail.com']) {
    assert.deepEqual(await sendStaffAlertFallback({ to: STAFF, subject: 's', text: 't' }, { env: envOf({ ...env, RESEND_FROM: from }), fetch }), { ok: false, reason: 'from_on_ses_domain' }, from)
  }
  assert.deepEqual(await sendStaffAlertFallback({ to: STAFF, subject: 's', text: 't' }, { env: envOf({ LEAD_NOTIFY_EMAIL: STAFF }), fetch }), { ok: false, reason: 'resend_not_configured' })
  assert.equal(requests.length, 0)
  // Even if the guard were bypassed with a non-staff recipient list, the
  // alert module only ever addresses the allowlist.
  const outcomes = await sendStaffAlert(alert, { env: envOf({ ...env, LEAD_NOTIFY_EMAIL: 'not an address' }), fetch, send: async () => refused })
  assert.equal(outcomes.length, 0)
})

test('a failed fallback is reported, never thrown', async () => {
  const { fetch } = fakeFetch(500)
  const outcomes = await sendStaffAlert(alert, { env, fetch, send: async () => { throw new Error('boom') } })
  assert.equal(outcomes[0].via, 'none')
  assert.deepEqual(outcomes[0].fallback, { ok: false, reason: 'resend_failed' })
})
