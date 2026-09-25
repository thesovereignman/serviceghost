import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emailFooter, senderPostalAddress, sesReplyTo, siteOrigin } from './footer'
import { generateLeadNotificationEmail, generateScorecardConfirmationEmail } from './templates'

const envOf = (vars: Record<string, string> = {}) => vars as unknown as NodeJS.ProcessEnv

test('the legacy confirmation has a fixed subject, no submitted text, no sales CTA and no "just reply" (violations #3, #7, #9)', () => {
  const mail = generateScorecardConfirmationEmail({ origin: 'https://serviceghost.ai' })
  assert.equal(mail.subject, 'Your Business Leak Scorecard is being prepared')
  for (const body of [mail.text, mail.html]) {
    assert.doesNotMatch(body, /Launch Call|reply to this email/i)
    assert.match(body, /https:\/\/serviceghost\.ai\/privacy/)
    assert.match(body, /https:\/\/serviceghost\.ai\/terms/)
  }
  assert.match(mail.text, /^Hi,\n/)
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
  assert.equal(siteOrigin(envOf({ NEXT_PUBLIC_APP_URL: 'https://serviceghost.ai/some/path' })), 'https://serviceghost.ai')
  assert.equal(siteOrigin(envOf({ NEXT_PUBLIC_APP_URL: 'ftp://nope' })), 'https://serviceghost.ai')
  const commercial = emailFooter({ origin: 'https://serviceghost.ai', postalAddress: '100 Example St, Springfield', optOutUrl: 'https://serviceghost.ai/u?a=1&b=2' })
  assert.match(commercial.html, /href="https:\/\/serviceghost\.ai\/u\?a=1&amp;b=2"/)
  assert.match(commercial.text, /Stop all email from Service Ghost: https:\/\/serviceghost\.ai\/u\?a=1&b=2/)
})
