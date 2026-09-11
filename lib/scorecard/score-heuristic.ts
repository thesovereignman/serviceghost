import type {
  DataForSeoEvidence,
  HtmlEvidence,
  PagespeedEvidence,
  ScorecardScores,
  JobLeakScores,
  LocalDominanceScores,
} from './types'

function clampDimension(n: number): number {
  return Math.max(1, Math.min(5, Math.round(n)))
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 3
  return nums.reduce((a, b) => a + b, 0) / nums.length
}

function dimensionToOverall(avg: number): number {
  return Math.round(((avg - 1) / 4) * 100)
}

export function scoreJobLeakHeuristic(
  html: HtmlEvidence,
  psi: PagespeedEvidence
): JobLeakScores {
  const clickToCall =
    html.telLinkCount >= 2 ? 5 : html.telLinkCount === 1 ? 4 : html.error ? 2 : 1

  const heroSlice = html.htmlLength > 0
  const aboveFoldCapture =
    html.formCount >= 1 && html.mailtoCount === 0
      ? 4
      : html.formCount >= 1
        ? 3
        : html.hasBookScheduleKeywords
          ? 3
          : 2

  const afterHoursPath = html.hasAfterHoursKeywords ? 4 : 2

  const estimateFollowUp = html.hasBookScheduleKeywords ? 4 : 2

  const mobile = psi.mobile ?? 0
  const speedTrust =
    mobile >= 85 ? 5 : mobile >= 70 ? 4 : mobile >= 50 ? 3 : mobile > 0 ? 2 : 3

  const serviceGeoClarity =
    html.hasServiceAreaKeywords || html.metaDescription
      ? 4
      : html.title
        ? 3
        : 2

  const formToCrm =
    html.mailtoCount > 0 && html.formCount === 0
      ? 1
      : html.formCount >= 1
        ? 4
        : 2

  return {
    clickToCall: clampDimension(clickToCall),
    aboveFoldCapture: clampDimension(aboveFoldCapture + (heroSlice ? 0 : 0)),
    afterHoursPath: clampDimension(afterHoursPath),
    estimateFollowUp: clampDimension(estimateFollowUp),
    speedTrust: clampDimension(speedTrust),
    serviceGeoClarity: clampDimension(serviceGeoClarity),
    formToCrm: clampDimension(formToCrm),
  }
}

export function scoreLocalDominanceHeuristic(
  dfs: DataForSeoEvidence,
  html: HtmlEvidence
): LocalDominanceScores {
  if (!dfs.available) {
    return {
      mapsReviewsVsLeader: 3,
      listingCompleteness: html.jsonLdCount > 0 ? 3 : 2,
      hoursCoverage: 3,
      reviewSiteGap: 3,
      geoQueryOwnership: dfs.rankedKeywordsSample.length >= 5 ? 4 : 3,
    }
  }

  const reviews = dfs.reviewCount ?? 0
  const competitor = dfs.competitorReviewCount ?? reviews
  const ratio = competitor > 0 ? reviews / competitor : 1
  const mapsReviewsVsLeader =
    ratio >= 0.8 ? 5 : ratio >= 0.5 ? 4 : ratio >= 0.25 ? 3 : 2

  let listingScore = 2
  if (dfs.businessName) listingScore += 1
  if (dfs.hoursPresent) listingScore += 1
  if (dfs.category) listingScore += 1
  if ((dfs.photosCount ?? 0) > 0) listingScore += 1

  const hoursCoverage = dfs.hoursPresent ? 4 : 2

  const rating = dfs.rating ?? 0
  const reviewSiteGap = rating >= 4.5 ? 5 : rating >= 4.0 ? 4 : rating >= 3.5 ? 3 : 2

  const geoQueryOwnership =
    dfs.rankedKeywordsSample.length >= 10
      ? 5
      : dfs.rankedKeywordsSample.length >= 5
        ? 4
        : dfs.rankedKeywordsSample.length >= 2
          ? 3
          : 2

  return {
    mapsReviewsVsLeader: clampDimension(mapsReviewsVsLeader),
    listingCompleteness: clampDimension(listingScore),
    hoursCoverage: clampDimension(hoursCoverage),
    reviewSiteGap: clampDimension(reviewSiteGap),
    geoQueryOwnership: clampDimension(geoQueryOwnership),
  }
}

export function buildOverallScores(
  jobLeak: JobLeakScores,
  localDominance: LocalDominanceScores
): ScorecardScores {
  const jobLeakValues = Object.values(jobLeak)
  const localValues = Object.values(localDominance)
  const jobLeakAvg = avg(jobLeakValues)
  const localDominanceAvg = avg(localValues)
  const overall = Math.round(
    dimensionToOverall(jobLeakAvg) * 0.55 + dimensionToOverall(localDominanceAvg) * 0.45
  )

  return {
    jobLeak,
    localDominance,
    jobLeakAvg: Math.round(jobLeakAvg * 10) / 10,
    localDominanceAvg: Math.round(localDominanceAvg * 10) / 10,
    overall,
  }
}
