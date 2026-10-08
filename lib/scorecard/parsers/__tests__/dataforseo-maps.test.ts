import { describe, it, expect } from 'vitest'
import { loadFixture } from '../../load-fixture'
import { parseGBPResponse } from '../dataforseo-gbp'
import { findMapsRank, mapsDepth, parseMapsResponse, topCompetitors } from '../dataforseo-maps'

describe('parseMapsResponse (access control installation, Atlanta)', () => {
  const maps = parseMapsResponse(loadFixture('maps_live_advanced__access_control_installation_7d8d.json'))
  const gbp = parseGBPResponse(loadFixture('gbp-advanced-prop-tech.json'))
  const apt = { cid: gbp.cid, placeId: gbp.placeId }

  it('does not place APT in the Maps results', () => {
    expect(findMapsRank(maps, apt)).toBeNull()
    expect(mapsDepth(maps)).toBe(20)
  })

  it('returns the top 3 competitors with review counts 13, 1 and 93 (median 13)', () => {
    const top3 = topCompetitors(maps, apt)
    expect(top3.map(c => c.name)).toEqual([
      'Security One Services',
      'True Protection Home Security and Alarm Atlanta',
      'Electrician Atlanta',
    ])
    expect(top3.map(c => c.reviewCount)).toEqual([13, 1, 93])
    const sorted = [13, 1, 93].sort((a, b) => a - b)
    expect(sorted[1]).toBe(13)
  })
})
