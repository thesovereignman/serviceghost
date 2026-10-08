import { runAdvancedPropTechScorecard } from '../lib/scorecard/pipeline-real'

async function main() {
  const result = await runAdvancedPropTechScorecard()
  
  console.log('Website Quality details:')
  console.log(JSON.stringify(result.scores.details.websiteQuality, null, 2))
  console.log('')
  console.log('Job Capture details:')
  console.log(JSON.stringify(result.scores.details.jobCapture, null, 2))
}

main()
