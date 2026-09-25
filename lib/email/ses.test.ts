import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sendEmail, sesFromAddress, type SesSender, type TransportMessage } from './ses'
import { appAwsCredentials, vercelOidcToken } from '@/lib/aws/credentials'

// No test here reaches AWS: every send uses a fake client, and the one real
// client below fails on credentials before any request. Recipients are the SES
// mailbox simulator (rule V4), never a real inbox.
const SIMULATOR = 'success@simulator.amazonses.com'
const envOf = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv
const env = envOf({})

function fakeClient(result: () => Promise<{ MessageId?: string }> = async () => ({ MessageId: 'synthetic-message-id' })) {
  const sent: NonNullable<Parameters<SesSender['send']>[0]['input']>[] = []
  const client: SesSender = { async send(command) { sent.push(command.input); return result() } }
  return { client, sent }
}

const message = (overrides: Partial<TransportMessage> = {}): TransportMessage => ({
  stream: 'tx', campaignId: 'sg-lead-confirmation', to: SIMULATOR,
  subject: 'Your Business Leak Scorecard is being prepared', text: 'Plain text body', html: '<p>HTML body</p>',
  tags: { lead_id: '5a1c7c3e-0d7f-4b3e-9f39-2d4f7a0c1b11' }, ...overrides,
})

test('every send carries the tenant, the stream configuration set, a verified From, one recipient and tags', async () => {
  for (const [stream, campaignId, configurationSet, domain] of [
    ['tx', 'sg-lead-confirmation', 'sg-tx', 'tx.serviceghostmail.com'],
    ['internal', 'sg-internal-alerts', 'sg-tx', 'tx.serviceghostmail.com'],
  ] as const) {
    const { client, sent } = fakeClient()
    const result = await sendEmail(message({ stream, campaignId, to: ` ${SIMULATOR.toUpperCase()} ` }), { client, env })
    assert.deepEqual(result, { ok: true, messageId: 'synthetic-message-id' })
    const [input] = sent
    assert.equal(input.TenantName, 'service-ghost')
    assert.equal(input.ConfigurationSetName, configurationSet)
    assert.equal(input.FromEmailAddress, `Service Ghost <hello@${domain}>`)
    assert.deepEqual(input.Destination, { ToAddresses: [SIMULATOR] })
    assert.deepEqual(Object.keys(input.Destination ?? {}), ['ToAddresses'], 'no CC or BCC')
    const tags = Object.fromEntries((input.EmailTags ?? []).map((tag) => [tag.Name, tag.Value]))
    assert.deepEqual(tags, { campaign_id: campaignId, brand: 'service-ghost', stream, lead_id: '5a1c7c3e-0d7f-4b3e-9f39-2d4f7a0c1b11' })
    assert.equal(input.Content?.Simple?.Body?.Text?.Data, 'Plain text body')
    assert.equal(input.Content?.Simple?.Headers, undefined)
  }
})

test('the From local part is configurable and never noreply', () => {
  assert.equal(sesFromAddress('tx', envOf({ SES_FROM_LOCAL_PART: 'scorecards' })), 'Service Ghost <scorecards@tx.serviceghostmail.com>')
  assert.equal(sesFromAddress('news', env), 'Service Ghost <hello@news.serviceghostmail.com>')
  for (const local of ['noreply', 'no-reply', 'donotreply', 'do-not-reply', 'bad local', 'a@b']) {
    assert.equal(sesFromAddress('tx', envOf({ SES_FROM_LOCAL_PART: local })), null, local)
  }
})

test('the kill switch stops every send before the client is called', async () => {
  const { client, sent } = fakeClient()
  const result = await sendEmail(message(), { client, env: envOf({ SES_SENDING_DISABLED: 'true' }) })
  assert.deepEqual(result, { ok: false, reason: 'ses_sending_disabled', uncertain: false, retryable: true })
  assert.equal(sent.length, 0)
  // Unset (or anything but 'true') keeps sending on.
  assert.equal((await sendEmail(message(), { client, env: envOf({ SES_SENDING_DISABLED: 'false' }) })).ok, true)
})

test('malformed messages are refused without calling SES', async () => {
  const { client, sent } = fakeClient()
  const cases: [Partial<TransportMessage>, string][] = [
    [{ to: `${SIMULATOR}, bounce@simulator.amazonses.com` }, 'invalid_recipient'],
    [{ to: `Someone <${SIMULATOR}>` }, 'invalid_recipient'],
    [{ to: 'not-an-address' }, 'invalid_recipient'],
    [{ stream: 'news' }, 'stream_mismatch'],
    [{ campaignId: 'sg-invented' }, 'unknown_campaign'],
    [{ stream: 'news', campaignId: 'sg-business-leak-reminders-v1' }, 'campaign_not_active'],
    [{ tags: {} }, 'missing_object_id'],
    [{ tags: { lead_id: 'x', campaign_id: 'spoofed' } }, 'invalid_tags'],
    [{ tags: { lead_id: 'has space' } }, 'invalid_tags'],
    [{ subject: 'Injected\r\nBcc: someone@example.com' }, 'invalid_subject'],
    [{ text: ' ' }, 'missing_text'],
    [{ replyTo: 'a@example.com, b@example.com' }, 'invalid_reply_to'],
  ]
  for (const [overrides, reason] of cases) {
    const result = await sendEmail(message(overrides), { client, env })
    assert.equal(result.ok ? 'sent' : result.reason, reason, JSON.stringify(overrides))
  }
  const noreply = await sendEmail(message(), { client, env: envOf({ SES_FROM_LOCAL_PART: 'noreply' }) })
  assert.equal(noreply.ok ? 'sent' : noreply.reason, 'invalid_from_local_part')
  assert.equal(sent.length, 0)
})

test('only an explicit throttle is retryable; a lost response is uncertain and never retried', async () => {
  const outcomes: [() => Promise<{ MessageId?: string }>, object][] = [
    [async () => { throw Object.assign(new Error('slow down'), { name: 'TooManyRequestsException', $metadata: { httpStatusCode: 429 } }) }, { reason: 'ses_throttled', uncertain: false, retryable: true }],
    [async () => { throw Object.assign(new Error('paused'), { name: 'SendingPausedException', $metadata: { httpStatusCode: 400 } }) }, { reason: 'ses_rejected', uncertain: false, retryable: false }],
    [async () => { throw Object.assign(new Error('socket hang up'), { name: 'TimeoutError' }) }, { reason: 'ses_outcome_unknown', uncertain: true, retryable: false }],
    [async () => { throw Object.assign(new Error('server'), { $metadata: { httpStatusCode: 503 } }) }, { reason: 'ses_outcome_unknown', uncertain: true, retryable: false }],
    [async () => ({}), { reason: 'ses_outcome_unknown', uncertain: true, retryable: false }],
  ]
  for (const [outcome, expected] of outcomes) {
    let calls = 0
    const client: SesSender = { async send() { calls++; return outcome() } }
    assert.deepEqual(await sendEmail(message(), { client, env }), { ok: false, ...expected })
    assert.equal(calls, 1, 'one attempt only')
  }
})

test('a role ARN without a Vercel OIDC token fails closed before any request', async () => {
  const result = await sendEmail(message(), { env: envOf({ AWS_ROLE_ARN: 'arn:aws:iam::195458690489:role/sg-ses-send', AWS_EC2_METADATA_DISABLED: 'true' }) })
  assert.deepEqual(result, { ok: false, reason: 'aws_credentials_unavailable', uncertain: false, retryable: true })
  const malformed = await sendEmail(message(), { env: envOf({ AWS_ROLE_ARN: 'not-an-arn' }) })
  assert.equal(malformed.ok ? 'sent' : malformed.reason, 'aws_credentials_unavailable')
})

test('the real client makes exactly one attempt in us-west-2 (no retry after a lost response)', async () => {
  const { createSesClient, SES_CLIENT_CONFIG } = await import('./ses')
  assert.deepEqual(SES_CLIENT_CONFIG, { region: 'us-west-2', maxAttempts: 1 })
  // No request is made: only the resolved configuration is read.
  const client = createSesClient(envOf({ AWS_ACCESS_KEY_ID: 'AKIASYNTHETIC0000000', AWS_SECRET_ACCESS_KEY: 'synthetic-secret-key' }))
  assert.equal(await client.config.maxAttempts(), 1)
  assert.equal(await client.config.region(), 'us-west-2')
})

test('without a role, the static key pair is used as main did, and a stray AWS_SESSION_TOKEN is never sent', async () => {
  const keys = { AWS_ACCESS_KEY_ID: 'AKIASYNTHETIC0000000', AWS_SECRET_ACCESS_KEY: 'synthetic-secret-key' }
  // Vercel may inject reserved AWS_* variables that are not usable as credentials.
  const provider = appAwsCredentials(envOf({ ...keys, AWS_SESSION_TOKEN: 'reserved-vercel-token' }))
  assert.ok(provider)
  assert.deepEqual(await provider(), { accessKeyId: keys.AWS_ACCESS_KEY_ID, secretAccessKey: keys.AWS_SECRET_ACCESS_KEY })
  const { createSesClient } = await import('./ses')
  const identity = await createSesClient(envOf({ ...keys, AWS_SESSION_TOKEN: 'reserved-vercel-token' })).config.credentials()
  assert.equal(identity.accessKeyId, keys.AWS_ACCESS_KEY_ID)
  assert.equal(identity.sessionToken, undefined, 'no X-Amz-Security-Token on the request')
  // Half a pair, or none: the SDK default chain (local development).
  assert.equal(appAwsCredentials(envOf({ AWS_ACCESS_KEY_ID: keys.AWS_ACCESS_KEY_ID })), undefined)
  assert.equal(appAwsCredentials(env), undefined)
  // A role takes precedence over static keys (K2).
  const role = appAwsCredentials(envOf({ ...keys, AWS_ROLE_ARN: 'arn:aws:iam::195458690489:role/sg-ses-send' }))
  assert.ok(role)
  await assert.rejects(role(), { name: 'CredentialsProviderError' }, 'the role path needs an OIDC token and never falls back to the keys')
})

test('the OIDC token comes from the Vercel request context, then VERCEL_OIDC_TOKEN', () => {
  const key = Symbol.for('@vercel/request-context')
  const global = globalThis as Record<symbol, unknown>
  const saved = global[key]
  try {
    delete global[key]
    assert.equal(vercelOidcToken(env), null)
    assert.equal(vercelOidcToken(envOf({ VERCEL_OIDC_TOKEN: 'from-env' })), 'from-env')
    global[key] = { get: () => ({ headers: { 'x-vercel-oidc-token': 'from-request' } }) }
    assert.equal(vercelOidcToken(envOf({ VERCEL_OIDC_TOKEN: 'from-env' })), 'from-request')
  } finally {
    if (saved === undefined) delete global[key]; else global[key] = saved
  }
})

test('news mail needs both RFC 8058 headers, and the Phase 1 news campaign is paused', async () => {
  const { buildSendEmailInput, listUnsubscribeHeaders } = await import('./ses')
  assert.deepEqual(listUnsubscribeHeaders('https://serviceghost.ai/api/assessment/unsubscribe?token=opaque'), [
    { Name: 'List-Unsubscribe', Value: '<https://serviceghost.ai/api/assessment/unsubscribe?token=opaque>' },
    { Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' },
  ])
  for (const bad of [undefined, '', 'http://serviceghost.ai/u?token=x', 'https://serviceghost.ai/unsubscribe', 'mailto:x@example.com']) {
    assert.equal(listUnsubscribeHeaders(bad), null, String(bad))
  }
  const refused = buildSendEmailInput(message({ stream: 'news', campaignId: 'sg-business-leak-reminders-v1', listUnsubscribeUrl: 'https://serviceghost.ai/api/assessment/unsubscribe?token=opaque' }), env)
  assert.deepEqual(refused, { ok: false, reason: 'campaign_not_active' })
})
