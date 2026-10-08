/**
 * Generate V2 Scorecard Data
 * Offline script to process DataForSEO fixtures and generate v2 scorecard JSON
 * 
 * Usage:
 *   npx tsx scripts/generate-v2-scorecard.ts <prospectId> <fixturesDir>
 * 
 * Example:
 *   npx tsx scripts/generate-v2-scorecard.ts 51d29370-2667-4876-b062-d6fce081b48f lib/scorecard/fixtures
 */

import { writeFileSync } from 'fs'
import { join } from 'path'
import { runAdvancedPropTechScorecard } from '../lib/scorecard/pipeline-real'

async function main() {
  const prospectId = process.argv[2]
  const fixturesDir = process.argv[3]
  
  if (!prospectId) {
    console.error('Error: prospectId is required')
    console.error('Usage: npx tsx scripts/generate-v2-scorecard.ts <prospectId> <fixturesDir>')
    process.exit(1)
  }
  
  console.log(`Generating v2 scorecard for prospect ${prospectId}...`)
  console.log(`Using fixtures from: ${fixturesDir || 'default (Advanced Prop Tech)'}`)
  
  // Run the pipeline
  const result = await runAdvancedPropTechScorecard()
  
  // Save to v2-data
  const outputPath = join(process.cwd(), 'lib', 'scorecard', 'v2-data', `${prospectId}.json`)
  writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8')
  
  console.log(`✓ Saved v2 data to: ${outputPath}`)
  console.log(`Total score: ${result.scores.total}/100`)
  console.log(`Primary leak: ${result.primaryLeak}`)
  console.log(`\nScore breakdown:`)
  console.log(`  AI Visibility: ${result.scores.aiVisibility}/18`)
  console.log(`  Job Capture: ${result.scores.jobCapture}/25`)
  console.log(`  Google Business Profile: ${result.scores.googleBusinessProfile}/12`)
  console.log(`  Website Quality: ${result.scores.websiteQuality}/13`)
  console.log(`  Reviews: ${result.scores.reviews}/10`)
  console.log(`  Local Visibility: ${result.scores.localVisibility}/11`)
  console.log(`  Online Footprint: ${result.scores.onlineFootprint}/7`)
  console.log(`  Marketing Signals: ${result.scores.marketingSignals}/4`)
}

main().catch(err => {
  console.error('Failed to generate v2 scorecard:', err)
  process.exit(1)
})
