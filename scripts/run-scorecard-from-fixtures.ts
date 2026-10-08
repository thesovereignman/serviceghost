/**
 * Run Ultimate Scorecard pipeline from fixtures
 * Usage: npx tsx scripts/run-scorecard-from-fixtures.ts
 */

import { readFileSync } from 'fs'
import { join } from 'path'
import { runFromFixtures } from '../lib/scorecard/pipeline'
import type { UltimateScorecardInput } from '../lib/scorecard/types'

async function main() {
  // Load fixtures
  const mapsFixturePath = join(__dirname, '../lib/scorecard/fixtures/maps-access-control-atlanta_1600.json')
  const mapsFixture = JSON.parse(readFileSync(mapsFixturePath, 'utf-8'))
  
  // Advanced Prop Tech input
  const input: UltimateScorecardInput = {
    businessName: 'Advanced Prop Tech, LLC',
    website: 'advancedproptech.com',
    city: 'Atlanta',
    trade: 'access control',
  }
  
  console.log('🔍 Running Ultimate Scorecard for:', input.businessName)
  console.log('')
  
  try {
    const result = await runFromFixtures(input, {
      mapsSearch: mapsFixture,
    })
    
    console.log('📊 SCORES:')
    console.log('─'.repeat(50))
    console.log(`Total: ${result.scores.total}/100 (${result.scores.grade})`)
    console.log(`  A. Job Capture: ${result.scores.jobCapture}/30`)
    console.log(`  B. Website Quality: ${result.scores.websiteQuality}/15`)
    console.log(`  C. Google Business Profile: ${result.scores.googleBusinessProfile}/15`)
    console.log(`  D. Reviews & Reputation: ${result.scores.reviews}/12`)
    console.log(`  E. Local Visibility: ${result.scores.localVisibility}/13`)
    console.log(`  F. Online Footprint: ${result.scores.onlineFootprint}/10`)
    console.log(`  G. Marketing Signals: ${result.scores.marketingSignals}/5`)
    console.log('')
    
    console.log('🚨 PRIMARY LEAK:')
    console.log(result.primaryLeak)
    console.log('')
    
    console.log('🏆 TOP 3 COMPETITORS:')
    result.competitors.forEach((c, i) => {
      console.log(`${i + 1}. ${c.name} — ⭐ ${c.rating} (${c.reviewCount} reviews, ${c.photos} photos)`)
    })
    console.log('')
    
    console.log('📍 MAP PACK POSITION:')
    const mapRank = result.findings.mapPackRank.value
    mapRank.keywords.forEach(kw => {
      console.log(`  "${kw.keyword}": ${kw.rank ? `#${kw.rank}` : 'Not found'}`)
    })
    console.log('')
    
    console.log('✉️ EMAIL AUTH:')
    const emailAuth = result.findings.emailAuth.value
    console.log(`  SPF: ${emailAuth.spf ? '✅' : '❌'}`)
    console.log(`  DKIM: ${emailAuth.dkim ? '✅' : '❌'}`)
    console.log(`  DMARC: ${emailAuth.dmarc ? '✅' : '❌'}`)
    if (emailAuth.raw.spf.length > 0) {
      console.log(`  SPF Record: ${emailAuth.raw.spf[0]}`)
    }
    console.log('')
    
    console.log('✅ Full result:')
    console.log(JSON.stringify(result, null, 2))
    
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

main()
