import assert from 'node:assert/strict'
import { test } from 'node:test'
import { campaignSubject } from './campaigns'
import { emailFooter, replyMailboxConfigured, senderPostalAddress, sesReplyTo, siteOrigin } from './footer'
import { sendGuardedEmail, type GuardDeps, type GuardStore } from './guard'
import { sendEmail, type SesSender } from './ses'
import { generateLeadNotificationEmail, generateScorecardConfirmationEmail, type ConfirmationCta } from './templates'

// Template content rules (docs/email/SES-RULES.md C1, C3, C5, F4, P6, S4,
// S7, U4). No database, DNS or network: fake store, fake SES client.
const envOf = (vars: Record<string, string> = {}) => vars as unknown as NodeJS.ProcessEnv
const ORIGIN = 'https://serviceghost.ai'
const POSTAL = '100 Example Street, Suite 1, Springfield, ST 00000'
const LEAD_ID = '5a1c7c3e-0d7f-4b3e-9f39-2d4f7a0c1b11'
const SIMULATOR = 'success@simulator.amazonses.com'
const CTA: ConfirmationCta = {
  postalAddress: POSTAL,
  optOutUrl: `${ORIGIN}/email/unsubscribe/${'a'.repeat(64)}.${'B'.repeat(43)}`,
  launchCallUrl: `${ORIGIN}/book`,
}

test('the legacy confirmation has a fixed subject, no submitted text, no sales CTA and no "just reply" (violations #3, #7, #9)', () => {
  const mail = generateScorecardConfirmationEmail({ origin: ORIGIN })
  assert.equal(mail.subject, 'Your Business Leak Scorecard is being prepared')
  assert.equal(mail.kind, 'scorecard_request')
  assert.equal(mail.optOutUrl, undefined)
  for (const body of [mail.text, mail.html]) {
    assert.doesNotMatch(body, /Launch Call|reply/i)
    assert.match(body, /https:\/\/serviceghost\.ai\/privacy/)
    assert.match(body, /https:\/\/serviceghost\.ai\/terms/)
  }
  assert.match(mail.text, /^Hi,\n/)
})

test('with the postal address and a stop-all link, the confirmation carries one secondary Launch Call CTA below the requested content (S4, S7, C1, U4)', () => {
  const mail = generateScorecardConfirmationEmail({ origin: ORIGIN, cta: CTA })
  assert.equal(mail.kind, 'scorecard_request_cta')
  assert.equal(mail.subject, campaignSubject('sg-lead-confirmation', 'scorecard_request_cta'))
  assert.equal(mail.subject, 'Your Business Leak Scorecard is being prepared', 'the subject names the deliverable, never the ad (C3, S5)')
  assert.equal(mail.optOutUrl, CTA.optOutUrl)
  for (const body of [mail.text, mail.html]) {
    assert.ok(body.indexOf('Thanks for requesting') < body.indexOf('Launch Call'), 'the requested content comes first')
    assert.equal(body.match(/Book your Launch Call/g)?.length, 1, 'exactly one CTA')
    assert.ok(body.includes(POSTAL))
    assert.ok(body.includes(CTA.optOutUrl))
    assert.match(body, /Stop all email from Service Ghost/)
    assert.match(body, /\/privacy/)
    assert.match(body, /\/terms/)
    assert.doesNotMatch(body, /reply/i)
  }
  assert.doesNotMatch(mail.html, /background:#111;color:#fff[^>]*>Book/, 'the CTA is secondary, not the primary black button')
})

test('the guard refuses the CTA version without the postal address; the transactional version still sends', async () => {
  const sent: string[] = []
  const client: SesSender = { async send() { sent.push('x'); return { MessageId: `synthetic-${sent.length}` } } }
  const store: GuardStore = { hasConsent: async () => true, recipientCountry: async () => 'US', isSuppressed: async () => false, reserve: async () => ({ ok: true, sendId: 'send-1' }), complete: async () => {} }
  const deps = (env: NodeJS.ProcessEnv): GuardDeps => ({ env, store, resolveMx: async () => true, transport: (message) => sendEmail(message, { client, env }) })
  const withCta = generateScorecardConfirmationEmail({ origin: ORIGIN, cta: CTA })
  const message = { campaignId: 'sg-lead-confirmation' as const, to: SIMULATOR, objectId: LEAD_ID, kind: withCta.kind, subject: withCta.subject, text: withCta.text, html: withCta.html, optOutUrl: withCta.optOutUrl }
  const refused = await sendGuardedEmail(message, deps(envOf()))
  assert.equal(refused.ok ? 'sent' : refused.reason, 'postal_address_missing')
  const noOptOut = await sendGuardedEmail({ ...message, optOutUrl: undefined }, deps(envOf({ SG_SENDER_POSTAL_ADDRESS: POSTAL })))
  assert.equal(noOptOut.ok ? 'sent' : noOptOut.reason, 'missing_opt_out')
  assert.equal((await sendGuardedEmail(message, deps(envOf({ SG_SENDER_POSTAL_ADDRESS: POSTAL })))).ok, true)
  const plain = generateScorecardConfirmationEmail({ origin: ORIGIN })
  assert.equal((await sendGuardedEmail({ ...message, kind: plain.kind, text: plain.text, html: plain.html, optOutUrl: undefined }, deps(envOf()))).ok, true, 'today\'s live confirmation keeps working with the address unset')
  assert.equal(sent.length, 2)
})

test('the confirmation carries the CTA only when the postal address, the opt-out secret and an https booking link are all set', async () => {
  process.env.SKIP_ENV_VALIDATION = '1'
  process.env.NEXT_PUBLIC_APP_URL = 'https://serviceghost.ai'
  const { confirmationCta } = await import('@/lib/leads/notify')
  const full = envOf({ NEXT_PUBLIC_APP_URL: ORIGIN, SG_SENDER_POSTAL_ADDRESS: POSTAL, SG_EMAIL_LINK_SECRET: 'synthetic-link-secret-0123456789abcdef' })
  assert.equal(confirmationCta(SIMULATOR, full), null, 'C10: no recorded country (the legacy forms ask none), no CTA')
  assert.equal(confirmationCta(SIMULATOR, full, 'CA'), null, 'C10: only a US recipient gets commercial content')
  const cta = confirmationCta(SIMULATOR, full, 'US')
  assert.ok(cta)
  assert.equal(cta.postalAddress, POSTAL)
  assert.equal(cta.launchCallUrl, `${ORIGIN}/book`)
  assert.match(cta.optOutUrl, /^https:\/\/serviceghost\.ai\/email\/unsubscribe\/[a-f0-9]{64}\.[A-Za-z0-9_-]{43}$/)
  assert.equal(confirmationCta(SIMULATOR, envOf({ ...full, SG_SENDER_POSTAL_ADDRESS: '' }), 'US'), null, 'no postal address: no CTA')
  assert.equal(confirmationCta(SIMULATOR, envOf({ ...full, SG_EMAIL_LINK_SECRET: '' }), 'US'), null, 'no opt-out link: no CTA')
  assert.equal(confirmationCta(SIMULATOR, envOf({ ...full, NEXT_PUBLIC_LAUNCH_CALL_URL: 'http://example.com/book' }), 'US'), null, 'no plain-http booking link')
  assert.equal(confirmationCta(SIMULATOR, envOf({ ...full, NEXT_PUBLIC_LAUNCH_CALL_URL: 'https://api.leadconnectorhq.com/widget/booking/x' }), 'US')?.launchCallUrl, 'https://api.leadconnectorhq.com/widget/booking/x')
})

test('the staff alert keeps the lead details and gets a one-line subject', () => {
  const mail = generateLeadNotificationEmail({ id: 'l1', name: 'Synthetic\r\nBcc: x@example.com', email: 'lead@simulator.amazonses.com', phone: null, websiteUrl: 'https://example.com',
    businessName: '<b>Roofing</b>', businessType: null, notes: null, source: 'assessment' }, { appUrl: 'https://serviceghost.ai', origin: 'https://serviceghost.ai' })
  assert.doesNotMatch(mail.subject, /[\r\n]/)
  assert.match(mail.text, /Email: lead@simulator\.amazonses\.com/)
  assert.doesNotMatch(mail.html, /<b>Roofing<\/b>/)
  assert.match(mail.html, /&lt;b&gt;Roofing/)
})

test('footer helpers never invent a postal address and validate the Reply-To', () => {
  assert.equal(senderPostalAddress(envOf()), null)
  assert.equal(senderPostalAddress(envOf({ SG_SENDER_POSTAL_ADDRESS: 'short' })), null)
  assert.equal(senderPostalAddress(envOf({ SG_SENDER_POSTAL_ADDRESS: '100 Example St\nSpringfield, ST 00000' })), '100 Example St, Springfield, ST 00000')
  assert.equal(sesReplyTo(envOf()), null)
  assert.equal(sesReplyTo(envOf({ SES_REPLY_TO: ' Replies@Example.com ' })), 'replies@example.com')
  assert.equal(sesReplyTo(envOf({ SES_REPLY_TO: 'a@example.com, b@example.com' })), 'invalid')
  assert.equal(replyMailboxConfigured(envOf()), false, 'no reply wording without a mailbox (F4, P9)')
  assert.equal(replyMailboxConfigured(envOf({ SES_REPLY_TO: 'a@example.com, b@example.com' })), false)
  assert.equal(replyMailboxConfigured(envOf({ SES_REPLY_TO: 'replies@example.com' })), true)
  assert.equal(siteOrigin(envOf({ NEXT_PUBLIC_APP_URL: 'https://serviceghost.ai/some/path' })), 'https://serviceghost.ai')
  assert.equal(siteOrigin(envOf({ NEXT_PUBLIC_APP_URL: 'ftp://nope' })), 'https://serviceghost.ai')
  const commercial = emailFooter({ origin: 'https://serviceghost.ai', postalAddress: '100 Example St, Springfield', optOutUrl: 'https://serviceghost.ai/u?a=1&b=2' })
  assert.match(commercial.html, /href="https:\/\/serviceghost\.ai\/u\?a=1&amp;b=2"/)
  assert.match(commercial.text, /Stop all email from Service Ghost: https:\/\/serviceghost\.ai\/u\?a=1&b=2/)
})
