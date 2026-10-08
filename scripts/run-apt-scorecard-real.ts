/**
 * Run Advanced Prop Tech scorecard from real DataForSEO recordings
 * Usage: npx tsx scripts/run-apt-scorecard-real.ts
 */

import { runAdvancedPropTechScorecard } from '../lib/scorecard/pipeline-real'

async function main() {
  console.log('🔍 Running Ultimate Scorecard for Advanced Prop Tech (REAL DATA)')
  console.log('')
  
  try {
    const result = await runAdvancedPropTechScorecard()
    
    console.log('📊 SCORES (v2-phase1-rebalanced):')
    console.log('─'.repeat(60))
    console.log(`Total: ${result.scores.total}/100 (${result.scores.grade})`)
    console.log(`  H. AI Visibility: ${result.scores.aiVisibility === null ? 'Not checked yet' : `${result.scores.aiVisibility}/18`} (#1 HEADLINE)`)
    console.log(`  A. Job Capture: ${result.scores.jobCapture === null ? 'Not checked yet' : `${result.scores.jobCapture}/25`}`)
    console.log(`  C. Google Business Profile: ${result.scores.googleBusinessProfile === null ? 'Not checked yet' : `${result.scores.googleBusinessProfile}/12`}`)
    console.log(`  B. Website Quality: ${result.scores.websiteQuality === null ? 'Not checked yet' : `${result.scores.websiteQuality}/13`}`)
    console.log(`  D. Reviews & Reputation: ${result.scores.reviews === null ? 'Not checked yet' : `${result.scores.reviews}/10`}`)
    console.log(`  E. Local Visibility: ${result.scores.localVisibility === null ? 'Not checked yet' : `${result.scores.localVisibility}/11`}`)
    console.log(`  F. Online Footprint: ${result.scores.onlineFootprint === null ? 'Not checked yet' : `${result.scores.onlineFootprint}/7`}`)
    console.log(`  G. Marketing Signals: ${result.scores.marketingSignals === null ? 'Not checked yet' : `${result.scores.marketingSignals}/4`}`)
    console.log('')
    
    console.log('🚨 PRIMARY LEAK:')
    console.log(result.primaryLeak)
    console.log('')
    
    console.log('🏆 TOP 3 COMPETITORS:')
    result.competitors.forEach((c, i) => {
      console.log(`${i + 1}. ${c.name}`)
      console.log(`   ⭐ ${c.rating} (${c.reviewCount} reviews, ${c.photos} photos)`)
      console.log(`   📈 ${c.reviewVelocity90d} reviews last 90 days, ${Math.round(c.ownerResponseRate * 100)}% reply rate`)
    })
    console.log('')
    
    console.log('🤖 AI VISIBILITY:')
    const ai = result.findings.aiVisibility.value
    console.log(`  Total mentions: ${ai.totalMentions}/4 checks`)
    ai.mentions.forEach(m => {
      console.log(`  ${m.source}: "${m.query}" → ${m.mentioned ? '✅ MENTIONED' : '❌ NOT MENTIONED'}`)
    })
    console.log('')
    
    console.log('📍 GOOGLE BUSINESS PROFILE:')
    console.log(`  Status: ${result.findings.gbpExists.value === 'unclaimed' ? '⚠️ EXISTS BUT UNCLAIMED' : result.findings.gbpExists.value}`)
    if (result.findings.gbpExists.value !== 'none') {
      console.log(`  Categories: ${result.findings.gbpCategories.value.primary || 'none'}`)
      console.log(`  Hours: ${result.findings.gbpHours.value ? '✅' : '❌'}`)
      console.log(`  Photos: ${result.findings.gbpPhotos.value}`)
      console.log(`  URL: ${result.findings.gbpExists.evidenceUrl}`)
    }
    console.log('')
    
    console.log('⭐ REVIEWS:')
    console.log(`  APT: ${result.findings.reviewCount.value.count} reviews, ${result.findings.starRating.value} stars`)
    console.log(`  Competitor median: ${result.findings.reviewCount.value.competitorMedian} reviews`)
    console.log(`  APT velocity (90d): ${result.findings.reviewVelocity.value.last90Days}`)
    console.log(`  Competitor velocity median: ${result.findings.reviewVelocity.value.competitorMedian}`)
    console.log(`  Owner reply rate: ${Math.round(result.findings.ownerResponseRate.value * 100)}%`)
    console.log('')
    
    console.log('🗺️ MAP PACK POSITION:')
    result.findings.mapPackRank.value.keywords.forEach(kw => {
      console.log(`  "${kw.keyword}": ${kw.rank ? `#${kw.rank}` : '❌ Not in top 20'}`)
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
    
    console.log('📂 DIRECTORIES:')
    console.log(`  Found: ${result.findings.citations.value.found.length === 0 ? 'None (Yelp, BBB, Angi, Nextdoor all checked)' : result.findings.citations.value.found.join(', ')}`)
    console.log('')
    
    console.log('✅ Scorecard complete with real measured data')
    
  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

main()
