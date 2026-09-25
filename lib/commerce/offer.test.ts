import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  COPY,
  CTA,
  MONEY,
  OFFER,
  formatUsd,
} from './offer'

test('Job Capture total is 4997', () => {
  assert.equal(OFFER.jobCapture.price, 4997)
  assert.equal(MONEY.jobCapture, '$4,997')
})

test('Job Capture deposit and balance are 2498.50', () => {
  assert.equal(OFFER.jobCapture.deposit, 2498.5)
  assert.equal(OFFER.jobCapture.balance, 2498.5)
  assert.equal(MONEY.deposit, '$2,498.50')
  assert.equal(MONEY.balance, '$2,498.50')
  assert.equal(OFFER.jobCapture.deposit + OFFER.jobCapture.balance, OFFER.jobCapture.price)
})

test('Ghost Agent monthly is 497', () => {
  assert.equal(OFFER.ghostAgent.monthly, 497)
  assert.equal(MONEY.ghostMonthly, '$497')
})

test('Job Capture includes month 1 Ghost Agent', () => {
  assert.equal(OFFER.jobCapture.includedGhostAgentMonths, 1)
  assert.match(COPY.month1, /Month 1/)
})

test('standalone Ghost setup is not part of Job Capture total', () => {
  assert.equal(OFFER.ghostAgent.setup, 997)
  assert.notEqual(OFFER.jobCapture.price, OFFER.jobCapture.price + OFFER.ghostAgent.setup)
  assert.doesNotMatch(COPY.jobCapturePriceStack, /\+ \$997/)
})

test('primary CTA is Book Launch Call', () => {
  assert.equal(CTA.primary.label, 'Book Launch Call')
  assert.equal(CTA.primary.href, '/book?intent=job-capture')
  assert.equal(CTA.secondary.label, 'Get Business Leak Scorecard')
  assert.equal(CTA.secondary.href, '/assessment')
})

test('formatUsd keeps cents only when needed', () => {
  assert.equal(formatUsd(4997), '$4,997')
  assert.equal(formatUsd(2498.5), '$2,498.50')
})
