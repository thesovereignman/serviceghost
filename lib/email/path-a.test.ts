import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import type { GuardStore, ReservationRefusal, ReservationRequest, SendCompletion } from './guard'
import { recipientHash } from './hash'
import type { SesSender } from './ses'

// Path A (founder decision 2026-09-25, docs/email/SES-RULES.md §6 row 1) stays
// enabled and sends through the transport. These tests use a fake SES client,
// a fake store and the mailbox simulator; fetch throws, so no Resend call can
// happen unnoticed.
const SIMULATOR = 'success@simulator.amazonses.com'
const PROSPECT_ID = '0e5c2f1a-6b1d-4b8e-9d7c-3f2a1b0c9d8e'
const envOf = (vars: Record<string, string> = {}) => vars as unknown as NodeJS.ProcessEnv

async function loadNotify() {
  // lib/env validates the app env at import; the build-phase switch keeps it partial.
  process.env.SKIP_ENV_VALIDATION = '1'
  process.env.NEXT_PUBLIC_APP_URL = 'https://serviceghost.ai'
  return import('@/lib/leads/notify')
}

function fakeStore(options: { suppressed?: boolean; marketingOptOut?: boolean; reserve?: ReservationRefusal } = {}) {
  const calls = { consent: 0, suppressed: [] as { ignoreUnsubscribe: boolean; marketing: boolean }[], reserve: [] as ReservationRequest[], complete: [] as [string, SendCompletion][] }
  const store: GuardStore = {
    async hasConsent() { calls.consent++; return false },
    async recipientCountry() { calls.consent++; return null },
    // A marketing-only opt-out (reminders-only or RFC 8058 one-click) shows only when marketing is asked for.
    async isSuppressed(_hash, query) { calls.suppressed.push(query); return (options.suppressed ?? false) || (query.marketing && (options.marketingOptOut ?? false)) },
    async reserve(request) { calls.reserve.push(request); return options.reserve ? { ok: false, reason: options.reserve } : { ok: true, sendId: 'send-path-a' } },
    async complete(sendId, completion) { calls.complete.push([sendId, completion]) },
  }
  return { store, calls }
}

function fakeSes() {
  const sent: NonNullable<Parameters<SesSender['send']>[0]['input']>[] = []
  const client: SesSender = { async send(command) { sent.push(command.input); return { MessageId: 'synthetic-path-a' } } }
  return { client, sent }
}

test('Path A still sends, through the transport, with the tenant, sg-tx, a tx From, one recipient and its tags', async (t) => {
  const { sendScorecardReadyEmail } = await loadNotify()
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => { throw new Error('Path A must never call another provider') }
  t.after(() => { globalThis.fetch = originalFetch })
  const { store, calls } = fakeStore()
  const { client, sent } = fakeSes()
  const result = await sendScorecardReadyEmail({ email: SIMULATOR, name: 'Synthetic Roofing', prospectId: PROSPECT_ID }, { store, client, env: envOf() })
  assert.deepEqual(result, { success: true })
  assert.equal(sent.length, 1)
  const [input] = sent
  assert.equal(input.TenantName, 'service-ghost')
  assert.equal(input.ConfigurationSetName, 'sg-tx')
  assert.equal(input.FromEmailAddress, 'Service Ghost <hello@tx.serviceghostmail.com>')
  assert.deepEqual(input.Destination, { ToAddresses: [SIMULATOR] })
  assert.deepEqual(Object.fromEntries((input.EmailTags ?? []).map((tag) => [tag.Name, tag.Value])), {
    campaign_id: 'sg-path-a-ready', brand: 'service-ghost', stream: 'tx', prospect_id: PROSPECT_ID, message_kind: 'scorecard_ready', send_id: 'send-path-a',
  })
  // Same content as before (founder decision), now with a Text part.
  assert.equal(input.Content?.Simple?.Subject?.Data, 'Your Job Leak Scorecard is ready — Synthetic Roofing')
  assert.match(input.Content?.Simple?.Body?.Text?.Data ?? '', new RegExp(`https://serviceghost.ai/scorecard/${PROSPECT_ID}`))
  assert.match(input.Content?.Simple?.Body?.Html?.Data ?? '', /View Your Scorecard/)
  assert.equal(calls.consent, 0, 'Path A skips only the consent step')
  assert.equal(calls.reserve[0].campaign.id, 'sg-path-a-ready')
  assert.equal(calls.reserve[0].recipientHash, recipientHash(SIMULATOR))
  assert.deepEqual(calls.complete, [['send-path-a', { status: 'accepted', messageId: 'synthetic-path-a' }]])
})

test('Path A refuses a resend within 24 hours, suppressed addresses, role addresses and the kill switch, without calling SES', async () => {
  const { sendScorecardReadyEmail } = await loadNotify()
  const cases: [Parameters<typeof fakeStore>[0], string, NodeJS.ProcessEnv, RegExp][] = [
    [{ reserve: 'object_cooldown' }, SIMULATOR, envOf(), /last 24 hours/],
    [{ suppressed: true }, SIMULATOR, envOf(), /bounced, complained or opted out/],
    // Path A is commercial: a reminders-only or one-click opt-out blocks it too (CAN-SPAM 7704(a)(4), U5).
    [{ marketingOptOut: true }, SIMULATOR, envOf(), /bounced, complained or opted out/],
    [{}, 'postmaster@simulator.amazonses.com', envOf(), /Role addresses/],
    [{}, SIMULATOR, envOf({ SES_SENDING_DISABLED: 'true' }), /switched off/],
    [{ reserve: 'brand_daily_cap' }, SIMULATOR, envOf(), /daily email limit/],
  ]
  for (const [storeOptions, email, env, message] of cases) {
    const { client, sent } = fakeSes()
    const result = await sendScorecardReadyEmail({ email, name: 'Synthetic', prospectId: PROSPECT_ID }, { store: fakeStore(storeOptions).store, client, env })
    assert.equal(result.success, false)
    assert.match(result.error ?? '', message)
    assert.equal(sent.length, 0)
  }
})

test('every scorecard action checks the session in the handler (K5); Path A relies on the 24-hour cooldown, not the status', async () => {
  const source = await readFile('app/(dashboard)/dashboard/prospects/[id]/scorecard-actions.ts', 'utf8')
  for (const action of ['upsertScorecard', 'updateScorecardStatus', 'emailScorecardLink']) {
    const start = source.indexOf(`export async function ${action}`)
    assert.ok(start > 0, action)
    const next = source.indexOf('export async function', start + 1)
    const body = source.slice(start, next > 0 ? next : undefined)
    assert.ok(body.indexOf('await isAuthenticated()') > 0 && body.indexOf('await isAuthenticated()') < body.indexOf('await db'), `${action}: auth before any query`)
  }
  const body = source.slice(source.indexOf('export async function emailScorecardLink'))
  assert.ok(body.indexOf("z.string().uuid()") > 0 && body.indexOf("z.string().uuid()") < body.indexOf('await db'), 'id validated before any query')
  assert.doesNotMatch(body, /status === 'delivered'/, 'a delivered scorecard can be emailed again after the cooldown, as on main')
  assert.match(source, /FOUNDER DECISION 2026-09-25/)
})

test('Path A keeps working for a long or multi-line prospect name: the subject is one line of at most 150 name characters', async () => {
  const { sendScorecardReadyEmail } = await loadNotify()
  const { client, sent } = fakeSes()
  const name = `Synthetic\r\nRoofing ${'x'.repeat(220)}`
  const result = await sendScorecardReadyEmail({ email: SIMULATOR, name, prospectId: PROSPECT_ID }, { store: fakeStore().store, client, env: envOf() })
  assert.deepEqual(result, { success: true })
  const subject = sent[0].Content?.Simple?.Subject?.Data ?? ''
  assert.doesNotMatch(subject, /[\r\n]/)
  assert.ok(subject.length <= 200, String(subject.length))
  assert.ok(subject.startsWith('Your Job Leak Scorecard is ready — Synthetic Roofing xxx'))
})
