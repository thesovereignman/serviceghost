/**
 * Print the Advanced Prop Tech scorecard breakdown from the recorded fixtures.
 * Usage: npx tsx scripts/run-apt-scorecard-real.ts
 */

import { CATEGORY_LABELS, CATEGORY_ORDER } from '../lib/scorecard/scoring'
import { runAdvancedPropTechScorecard } from '../lib/scorecard/pipeline-real'

const LETTERS: Record<string, string> = {
  aiVisibility: 'H',
  jobCapture: 'A',
  googleBusinessProfile: 'C',
  websiteQuality: 'B',
  reviews: 'D',
  localVisibility: 'E',
  onlineFootprint: 'F',
  marketingSignals: 'G',
}

function main() {
  const result = runAdvancedPropTechScorecard()
  const { scores, findings } = result
  const ratio = scores.measuredMax > 0 ? (scores.earned / scores.measuredMax) * 100 : 0
  const weightTotal = CATEGORY_ORDER.reduce((sum, key) => sum + scores.details[key].max, 0)

  console.log('Advanced Prop Tech — recorded fixtures only')
  console.log('')
  console.log('Category'.padEnd(28) + 'Earned'.padStart(8) + 'Checked'.padStart(10) + 'Weight'.padStart(8))
  console.log('─'.repeat(54))
  for (const key of CATEGORY_ORDER) {
    const row = scores.details[key]
    const label = `${LETTERS[key]}. ${CATEGORY_LABELS[key]}`
    const earned = row.score === null ? 'n/a' : String(row.score)
    console.log(label.padEnd(28) + earned.padStart(8) + String(row.measuredMax).padStart(10) + String(row.max).padStart(8))
    for (const check of row.checks) {
      console.log(`    [${check.status.padEnd(4)}] ${check.points}/${check.max} ${check.name} — ${check.detail}`)
    }
  }
  console.log('─'.repeat(54))
  console.log('Total'.padEnd(28) + String(scores.earned).padStart(8) + String(scores.measuredMax).padStart(10) + String(weightTotal).padStart(8))
  console.log('')
  console.log(`${scores.earned} ÷ ${scores.measuredMax} × 100 = ${ratio.toFixed(1)} → ${scores.total} (${scores.grade})`)
  console.log(`Unchecked points (left out of the total): ${weightTotal - scores.measuredMax}`)
  console.log('')
  console.log('Primary leak:')
  console.log(result.primaryLeak)
  console.log('')
  console.log('Reviews:')
  console.log(`  APT: ${findings.reviewCount.value.count} reviews, rating ${findings.starRating.value ?? 'none'}`)
  console.log(`  Competitor median: ${findings.reviewCount.value.competitorMedian} ${JSON.stringify(findings.reviewCount.value.competitorCounts)}`)
  console.log('')
  console.log('Top 3 competitors:')
  for (const c of result.competitors) {
    const reply = c.ownerResponseRate === null ? 'no reviews' : `${Math.round(c.ownerResponseRate * 100)}% (${c.repliesFound} of ${c.reviewsSampled})`
    console.log(`  #${c.rank} ${c.name} · ${c.rating ?? 'no rating'} · ${c.reviewCount === 1 ? '1 review' : `${c.reviewCount} reviews`} · reply ${reply}`)
  }
}

main()
