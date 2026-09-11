#!/usr/bin/env npx tsx
/**
 * Job Leak Scorecard CLI — dry-run collectors + generator without DB.
 *
 * Usage:
 *   npm run scorecard -- --url marinosplumbing.com
 *   npm run scorecard -- --url https://example.com --name "Joe" --email joe@example.com
 */

// Relax env validation for standalone CLI runs (no Next.js build phase).
process.env.SKIP_ENV_VALIDATION = '1'

import { runScorecardDryRun } from '../lib/scorecard/run'

function parseArgs(argv: string[]) {
  let url = ''
  let name = 'Owner'
  let email = 'owner@example.com'

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--url' && argv[i + 1]) url = argv[++i]
    else if (arg === '--name' && argv[i + 1]) name = argv[++i]
    else if (arg === '--email' && argv[i + 1]) email = argv[++i]
    else if (!arg.startsWith('-') && !url) url = arg
  }

  if (!url) {
    console.error('Usage: npm run scorecard -- --url <domain-or-url> [--name Owner] [--email owner@example.com]')
    process.exit(1)
  }

  const websiteUrl = url.startsWith('http') ? url : `https://${url}`
  return { websiteUrl, name, email }
}

async function main() {
  const { websiteUrl, name, email } = parseArgs(process.argv.slice(2))
  console.log(`Collecting scorecard for ${websiteUrl}…`)

  const { evidence, generation, qualityFlags } = await runScorecardDryRun(websiteUrl, name, email)

  console.log('\n=== SCORES ===')
  console.log(JSON.stringify(generation.scores, null, 2))
  console.log('\n=== LEAKS ===')
  console.log(JSON.stringify(generation.leaks, null, 2))
  console.log('\n=== RECOMMENDED SKU ===')
  console.log(generation.recommendedSku)
  console.log('\n=== QUALITY FLAGS ===')
  console.log(JSON.stringify(qualityFlags, null, 2))
  console.log('\n=== EVIDENCE SUMMARY ===')
  console.log(
    JSON.stringify(
      {
        httpStatus: evidence.html.httpStatus,
        telLinks: evidence.html.telLinkCount,
        psiMobile: evidence.pagespeed.mobile,
        dfsReviews: evidence.dataforseo.reviewCount,
        keywords: evidence.dataforseo.rankedKeywordsSample.slice(0, 5),
      },
      null,
      2
    )
  )
  console.log('\n=== TEASER HTML (first 500 chars) ===')
  console.log(generation.teaserHtml.slice(0, 500))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
