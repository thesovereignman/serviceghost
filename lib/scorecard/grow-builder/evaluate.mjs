import { isDeepStrictEqual } from 'node:util'
import { categoryLabels, MissingObservation, rubric } from './rubric.mjs'

const byId = new Map(rubric.map(check => [check.id, check]))
const kinds = new Set(rubric.map(check => check.kind))
const isoDay = /^\d{4}-\d{2}-\d{2}$/
const sourceId = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/
const businessHost = /^(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z][a-z\d-]{1,62}$/

function requireData(condition, message) {
  if (!condition) throw new TypeError(message)
}

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
}

function label(value, name) {
  requireData(typeof value === 'string' && value.trim() !== '' && value.length <= 2048, 'Missing or invalid ' + name)
  return value.trim()
}

function host(value) {
  const key = label(value, 'business host').toLowerCase()
  requireData(key.length <= 253 && businessHost.test(key), 'Expected a bare business hostname')
  return key
}

function day(value) {
  requireData(typeof value === 'string' && isoDay.test(value) &&
    new Date(value + 'T00:00:00Z').toJSON()?.slice(0, 10) === value, 'Expected a valid calendar date')
  return value
}

function unavailable(value) {
  return record(value) && Object.keys(value).length === 1 && Object.hasOwn(value, 'unavailable')
}

function summary(checks) {
  const scored = checks.filter(check => check.points !== null)
  const possible = scored.reduce((sum, check) => sum + check.weight, 0)
  const earned = Math.round(scored.reduce((sum, check) => sum + check.points, 0) * 100) / 100
  return {
    score: possible ? Math.round(earned / possible * 100) : null,
    earned,
    possible,
    totalPossible: checks.reduce((sum, check) => sum + check.weight, 0),
    measuredCount: scored.length,
    checkCount: checks.length,
  }
}

function resultFor(check, records) {
  const result = {
    id: check.id, category: check.category, label: check.label, weight: check.weight, rule: check.rule,
    points: null, status: 'unscored', finding: check.missingEvidence, action: null,
    sourceIds: records.map(r => r.id),
  }
  const measured = records.filter(r => r.result)
  if (!measured.length) {
    if (records.length) result.finding = [...new Set(records.map(r => r.reason))].join(' ')
    return result
  }
  result.sourceIds = measured.map(r => r.id)
  const first = measured[0]
  if (!measured.every(r => isDeepStrictEqual(r.value, first.value))) {
    result.finding = 'The supplied observations disagree. Reconcile the cited records before scoring.'
    return result
  }
  result.finding = first.result.finding
  if (first.result.points === null) return result
  result.points = Math.round(first.result.points * 100) / 100
  result.status = first.result.points === check.weight ? 'pass' : first.result.points === 0 ? 'gap' : 'partial'
  if (result.status !== 'pass') result.action = check.action
  return result
}

/**
 * Evaluate a verified, single-business packet. The CLI verifies the local
 * source files; callers must bind expectedHost to their current request.
 * Measurements never come from the host name, an earlier report or an LLM.
 */
export function evaluateGrow(packet, expectedHost) {
  requireData(record(packet) && record(packet.business), 'Missing business identity')
  const business = {
    host: host(packet.business.host), name: label(packet.business.name, 'business name'),
    market: label(packet.business.market, 'business market'), trade: label(packet.business.trade, 'business trade'),
  }
  requireData(business.host === host(expectedHost), 'Business host differs from the requested website')
  const asOf = day(packet.asOf)
  requireData(asOf <= new Date().toISOString().slice(0, 10), 'Report date is in the future')
  requireData(packet.mode === 'fixture' || packet.mode === 'offline', 'Expected fixture or offline evidence mode')
  requireData(Array.isArray(packet.sources), 'Expected a source inventory')

  const observed = new Map()
  const sources = []
  const ids = new Set()
  for (const source of packet.sources) {
    requireData(record(source) && sourceId.test(label(source.id, 'source ID')) && source.id === source.id.trim() &&
      !ids.has(source.id), 'Invalid or duplicate source ID')
    ids.add(source.id)
    requireData(host(source.host) === business.host, 'Source belongs to another business')
    requireData(kinds.has(source.kind), 'Unknown evidence source kind')
    const observedAt = day(source.observedAt)
    requireData(observedAt <= asOf, 'Source date follows the report date')
    const metadata = {
      id: source.id, host: business.host, kind: source.kind, title: label(source.title, 'source title'),
      observedAt, reference: label(source.reference, 'source reference'),
    }
    if (source.sha256 !== undefined) {
      requireData(typeof source.sha256 === 'string' && /^[a-f0-9]{64}$/.test(source.sha256), 'Invalid source digest')
      metadata.sha256 = source.sha256
    }
    requireData(record(source.observations), 'Expected observed checks in ' + source.id)
    sources.push(metadata)
    for (const [id, value] of Object.entries(source.observations)) {
      const check = byId.get(id)
      requireData(check && check.kind === source.kind, 'Wrong source kind or unknown check: ' + source.id + '/' + id)
      let item
      if (value === null) {
        item = { id: source.id, reason: 'The source did not record this measurement.' }
      } else if (unavailable(value)) {
        item = { id: source.id, reason: label(value.unavailable, 'reason why a check is unavailable') }
      } else {
        try {
          if ((id === 'mapRank' || id === 'organicRank') && typeof value?.market === 'string') {
            requireData(value.market.trim().toLowerCase() === business.market.toLowerCase(), 'Search market differs from the confirmed business market')
          }
          item = { id: source.id, value, result: check.evaluate(value) }
        } catch (error) {
          if (!(error instanceof MissingObservation)) throw new TypeError('Invalid observation ' + source.id + '/' + id + ': ' + error.message)
          item = { id: source.id, reason: error.message }
        }
      }
      if (!observed.has(id)) observed.set(id, [])
      observed.get(id).push(item)
    }
  }
  const checks = rubric.map(check => resultFor(check, observed.get(check.id) ?? []))
  const categories = Object.entries(categoryLabels).map(([id, name]) => ({
    id, label: name, ...summary(checks.filter(check => check.category === id)),
  }))
  // The greatest measured point shortfalls come first. Equal shortfalls keep
  // rubric order, so missing observations can never become an owner priority.
  const priorities = checks.filter(check => check.status === 'gap' || check.status === 'partial')
    .sort((a, b) => (b.weight - b.points) - (a.weight - a.points))
  return { business, asOf, mode: packet.mode, ...summary(checks), categories, checks, priorities, sources }
}
