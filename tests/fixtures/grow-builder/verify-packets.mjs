import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const archive = process.argv[2]
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const json = path => JSON.parse(readFileSync(path, 'utf8'))

function verifyOriginal(ref) {
  const [filename, entry] = ref.file.split('!')
  if (entry) {
    if (!archive) return
    assert.equal(filename, 'scorecard-handoff-2026-12-08.zip')
    assert.match(entry, /^examples\/no-bullshit-marketing\/[a-zA-Z0-9_./-]+$/)
    assert.ok(!entry.includes('..'))
    const bytes = execFileSync('unzip', ['-p', archive, 'scorecard-handoff-2026-12-08/' + entry], { maxBuffer: 8 * 1024 * 1024 })
    assert.equal(sha256(bytes), ref.sha256, ref.file)
  } else {
    assert.match(filename, /^lib\/scorecard\/fixtures\/[\w.-]+\.json$/)
    assert.equal(sha256(readFileSync(resolve(root, filename))), ref.sha256, ref.file)
  }
}

function load(slug) {
  const dir = resolve(here, slug)
  const packet = json(resolve(dir, 'pack.json'))
  const checked = new Map()
  for (const record of packet.sources) {
    assert.match(record.reference, /^sources\/[a-z-]+\.json$/)
    const bytes = readFileSync(resolve(dir, record.reference))
    const artifact = JSON.parse(bytes)
    assert.equal(sha256(bytes), record.sha256, record.reference)
    assert.equal(record.host, packet.business.host)
    assert.equal(artifact.businessHost, packet.business.host)
    assert.equal(artifact.kind, record.kind)
    assert.equal(artifact.observedAt, record.observedAt)
    assert.equal(artifact.title, record.title)
    assert.deepEqual(artifact.observations, record.observations)
    assert.ok(artifact.provenance.length)
    for (const ref of artifact.provenance) verifyOriginal(ref)
    for (const [id, value] of Object.entries(record.observations)) {
      assert.ok(!checked.has(id))
      checked.set(id, { value, extract: artifact.extract })
    }
  }
  assert.ok(!checked.has('followUp') && !checked.has('afterHours'))
  const chat = checked.get('chatAi')
  assert.deepEqual(chat.value.prompts, chat.extract.responses.map(r => ({ query: r.query, mentioned: r.businessMention })))
  for (const response of chat.extract.responses) {
    assert.ok(response.answerCharacters > 0)
    assert.equal(response.businessMention, Boolean(response.matchedText))
    assert.match(response.answerTextSha256, /^[0-9a-f]{64}$/)
  }
  return { packet, checked }
}

const { packet: installer, checked: a } = load('advanced-prop-tech')
const { packet: agency, checked: b } = load('no-bullshit-marketing')
assert.notEqual(installer.business.host, agency.business.host)
assert.ok(installer.sources.every(source => agency.sources.every(other => source.id !== other.id && source.sha256 !== other.sha256)))

const siteA = a.get('tapToCall').extract
assert.equal(new URL(siteA.requestedWebsite).hostname, installer.business.host)
assert.equal(a.get('tapToCall').value, siteA.telephoneLinks > 0)
assert.equal(a.get('bookingForm').value, siteA.contactFormPresent && !siteA.bookingWidgetDetected ? 'form_only' : undefined)
assert.equal(a.get('https').value, siteA.certificateValid)
assert.equal(a.get('chat').value, siteA.chatWidgetRendered)
assert.equal(a.get('servicePages').value, siteA.dedicatedServicePagesInSixPageSitemap)
assert.deepEqual(a.get('tracking').value, siteA.trackingTagsObserved)
const profile = a.get('gbpClaim').extract
assert.equal(a.get('gbpClaim').value, profile.claimed ? 'claimed' : 'unclaimed')
assert.equal(a.get('gbpPhotos').value, profile.photoCount)
const mapA = a.get('mapRank')
assert.equal(mapA.extract.rankedDomains.length, 20)
assert.ok(mapA.extract.rankedDomains.every(host => host !== installer.business.host && host !== 'www.' + installer.business.host))
assert.equal(mapA.extract.matchingTargetPlaceIds, 0)
assert.deepEqual(mapA.value.positions, ['outside_top_20'])
assert.equal(a.get('organicRank').extract.resultDomainsInOrder.length, 20)
assert.ok(a.get('organicRank').extract.resultDomainsInOrder.every(host => host !== installer.business.host && host !== 'www.' + installer.business.host))
assert.equal(a.get('organicRank').value.rank, 'outside_top_20')

const siteB = b.get('tapToCall').extract
const [home, mainContact, ...servicePages] = siteB.sampledPages
assert.equal(new URL(home.url).hostname, agency.business.host)
assert.equal(b.get('tapToCall').value, home.firstScreenTelephoneLinks > 0)
assert.deepEqual(b.get('tracking').value, siteB.trackingTagsObserved)
assert.equal(home.renderedForms + mainContact.renderedForms, 0)
assert.ok(servicePages.every(page => page.renderedForms > 0))
assert.equal(b.get('bookingForm').value, 'buried')
assert.equal(b.get('starRating').value, parseFloat(b.get('starRating').extract.mapsAccessibleLabel))
assert.ok(b.get('mapRank').extract.matchingPosition > 20)
assert.deepEqual(b.get('mapRank').value.positions, ['outside_top_20'])
const links = b.get('brokenLinks')
assert.equal(links.value.checked, links.extract.checkedUrlCount)
assert.equal(links.extract.httpStatusCounts['200'], links.value.checked)
assert.equal(links.value.broken, 0)
const speed = b.get('mobilePerformance')
const runs = speed.extract.runs.map(record => record.performance).sort((l, r) => l - r)
assert.equal(runs.length, 3)
assert.equal(speed.value, runs[1])
console.log('Both business packets match their source exhibits, subjects, dates and factual measurements.')
console.log(archive ? 'All repository and original ZIP source hashes matched.' : 'Repository original hashes matched. Pass the dated handoff ZIP to verify archive originals as well.')
