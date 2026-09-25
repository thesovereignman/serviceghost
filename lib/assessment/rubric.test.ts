import assert from 'node:assert/strict'
import test from 'node:test'
import { scoreAssessment } from './rubric'
import { WEBSITE_CHECK_IDS } from './types'
import type { AssessmentEvidence, CheckObservation } from './types'

function healthy(): AssessmentEvidence {
  const text = 'Acme Plumbing in Tampa. Serving Tampa, FL. Contact us. Jane Customer recommends the work.'
  const observations: CheckObservation[] = WEBSITE_CHECK_IDS.map((checkId) => ({
    id: `evidence-${checkId}`, checkId, result: 'pass', sourceUrl: 'https://example.com/', snippet: text, limitations: [],
    basis: checkId === 'mobile_performance' ? 'pagespeed' : ['mobile_layout', 'first_screen_action'].includes(checkId) ? 'rendered' : ['https', 'contact_destination'].includes(checkId) ? 'http' : 'html',
    ...(checkId === 'mobile_performance' ? { value: 100 } : {}),
  }))
  const identity = observations.find((item) => item.checkId === 'identity')!
  identity.snippet = 'Acme Plumbing'
  identity.relatedSourceUrls = ['https://example.com/', 'https://example.com/contact']
  return {
    version: '1', websiteUrl: 'https://example.com/', collectedAt: '2026-09-25T00:00:00Z', eligibility: 'eligible',
    pages: [
      { url: 'https://example.com/', requestedUrl: 'https://example.com/', status: 200, collectedAt: '2026-09-25T00:00:00Z', text, title: 'Example', links: [], truncated: false, declaredBusinessNames: ['Acme Plumbing'], rendered: { viewportWidth: 390, viewportHeight: 844, scrollWidth: 390, bodyFontSize: 16, visibleTextLength: text.length, firstScreenAction: 'Contact us', completedAt: '2026-09-25T00:00:00Z' } },
      { url: 'https://example.com/contact', requestedUrl: 'https://example.com/contact', status: 200, collectedAt: '2026-09-25T00:00:00Z', text, title: 'Contact', links: [], truncated: false, declaredBusinessNames: ['Acme Plumbing'] },
    ],
    observations, limitations: [],
  }
}

test('a supported healthy website scores 100 without invented weaknesses', () => {
  const result = scoreAssessment(healthy())
  assert.equal(result.collectedAt, '2026-09-25T00:00:00Z')
  assert.equal(result.score, 100)
  assert.equal(result.findings.length, 0)
  assert.equal(result.strengths.length, 3)
  assert.deepEqual(result.coverage, { assessed: 10, total: 10, unknown: 0 })
  assert.equal(result.pillars.filter((pillar) => pillar.scope === 'owner_input_required').length, 4)
})

test('one unknown withholds the entire total, without zero filling or renormalizing', () => {
  const evidence = healthy()
  evidence.observations = evidence.observations.filter((item) => item.checkId !== 'mobile_layout')
  const result = scoreAssessment(evidence)
  assert.equal(result.score, null)
  assert.equal(result.checks.find((item) => item.id === 'mobile_layout')?.points, null)
  assert.equal(result.coverage.assessed, 9)
  assert.equal(result.findings.length, 0)
})

test('missing source, mismatched snippets, and unrendered mobile claims stay unknown', () => {
  const evidence = healthy()
  evidence.observations.find((item) => item.checkId === 'offering')!.snippet = 'This text was never collected'
  evidence.observations.find((item) => item.checkId === 'proof')!.sourceUrl = 'https://other.example.com/'
  evidence.observations.find((item) => item.checkId === 'mobile_layout')!.basis = 'html'
  const result = scoreAssessment(evidence)
  assert.equal(result.score, null)
  assert.equal(result.coverage.unknown, 3)
})

test('ineligible sites and conflicting evidence do not get authoritative scores', () => {
  const evidence = healthy()
  evidence.eligibility = 'ineligible'
  assert.equal(scoreAssessment(evidence).coverage.assessed, 0)
  evidence.eligibility = 'eligible'
  evidence.observations.push({ ...evidence.observations[1], id: 'conflict', result: 'fail' })
  assert.equal(scoreAssessment(evidence).checks.find((item) => item.id === 'mobile_layout')?.status, 'unknown')
})

test('a measured mobile score contributes fixed scaled points; findings are capped at three', () => {
  const evidence = healthy()
  evidence.observations.find((item) => item.checkId === 'mobile_performance')!.value = 20
  evidence.observations.find((item) => item.checkId === 'mobile_performance')!.result = 'fail'
  for (const id of ['https', 'mobile_layout', 'first_screen_action', 'contact_destination']) evidence.observations.find((item) => item.checkId === id)!.result = 'fail'
  const result = scoreAssessment(evidence)
  assert.equal(result.score, 52)
  assert.equal(result.findings.length, 3)
  assert.ok(result.findings.every((item) => item.evidenceRef && item.sourceUrl))
  assert.ok(!JSON.stringify(result).includes('recommendedSku'))
})

test('absence in static HTML never establishes a missing business process', () => {
  const evidence = healthy()
  evidence.observations.find((item) => item.checkId === 'offering')!.result = 'fail'
  const result = scoreAssessment(evidence)
  assert.equal(result.checks.find((item) => item.id === 'offering')?.status, 'unknown')
  assert.equal(result.findings.length, 0)
})
