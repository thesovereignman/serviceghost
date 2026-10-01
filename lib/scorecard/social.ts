/**
 * Social presence on the Job Leak Scorecard.
 *
 * Companion rating — not part of the locked Job Leak 70 + Local 30 = 100.
 * Maps / GBP stays on Local Dominance. This block rates Facebook, Instagram,
 * YouTube, and TikTok as job-capture doors, plus three named gaps.
 *
 * Voice: never "audit". Not Ghost Growth (content calendar). The question is
 * whether a homeowner who finds the shop on social can book a job.
 */

export const SOCIAL_PROFILE_MAX = 5
export const SOCIAL_OVERALL_MAX = 20

export const SOCIAL_PROFILES = [
  {
    id: 'facebook',
    label: 'Facebook',
    scoreKey: 'smFacebookScore',
    urlKey: 'smFacebookUrl',
    evidenceKey: 'smFacebookEvidence',
    max: SOCIAL_PROFILE_MAX,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    scoreKey: 'smInstagramScore',
    urlKey: 'smInstagramUrl',
    evidenceKey: 'smInstagramEvidence',
    max: SOCIAL_PROFILE_MAX,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    scoreKey: 'smYoutubeScore',
    urlKey: 'smYoutubeUrl',
    evidenceKey: 'smYoutubeEvidence',
    max: SOCIAL_PROFILE_MAX,
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    scoreKey: 'smTiktokScore',
    urlKey: 'smTiktokUrl',
    evidenceKey: 'smTiktokEvidence',
    max: SOCIAL_PROFILE_MAX,
  },
] as const

export type SocialProfileId = (typeof SOCIAL_PROFILES)[number]['id']

export type SocialScorecardFields = {
  smFacebookScore?: number | null
  smFacebookUrl?: string | null
  smFacebookEvidence?: string | null
  smInstagramScore?: number | null
  smInstagramUrl?: string | null
  smInstagramEvidence?: string | null
  smYoutubeScore?: number | null
  smYoutubeUrl?: string | null
  smYoutubeEvidence?: string | null
  smTiktokScore?: number | null
  smTiktokUrl?: string | null
  smTiktokEvidence?: string | null
  smOverallScore?: number | null
  smGap1Title?: string | null
  smGap1Evidence?: string | null
  smGap1Fix?: string | null
  smGap2Title?: string | null
  smGap2Evidence?: string | null
  smGap2Fix?: string | null
  smGap3Title?: string | null
  smGap3Evidence?: string | null
  smGap3Fix?: string | null
}

export type SocialProfileView = {
  id: SocialProfileId
  label: string
  score: number
  max: number
  url: string | null
  evidence: string | null
}

export type SocialGapView = {
  n: string
  title: string
  evidence: string
  fix: string | null
}

function asScore(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function asText(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

export function socialProfileViews(card: SocialScorecardFields): SocialProfileView[] {
  return SOCIAL_PROFILES.map((profile) => ({
    id: profile.id,
    label: profile.label,
    score: asScore(card[profile.scoreKey]),
    max: profile.max,
    url: asText(card[profile.urlKey]),
    evidence: asText(card[profile.evidenceKey]),
  }))
}

export function socialTotal(card: SocialScorecardFields): number {
  return socialProfileViews(card).reduce((sum, profile) => sum + profile.score, 0)
}

export function hasSocialRating(card: SocialScorecardFields): boolean {
  return SOCIAL_PROFILES.some((profile) => card[profile.scoreKey] != null) ||
    Boolean(asText(card.smGap1Title) || asText(card.smGap2Title) || asText(card.smGap3Title))
}

export function socialGaps(card: SocialScorecardFields): SocialGapView[] {
  const named = [
    { n: '01', title: asText(card.smGap1Title), evidence: asText(card.smGap1Evidence), fix: asText(card.smGap1Fix) },
    { n: '02', title: asText(card.smGap2Title), evidence: asText(card.smGap2Evidence), fix: asText(card.smGap2Fix) },
    { n: '03', title: asText(card.smGap3Title), evidence: asText(card.smGap3Evidence), fix: asText(card.smGap3Fix) },
  ]

  const filled: SocialGapView[] = named.flatMap((gap) =>
    gap.title
      ? [{ n: gap.n, title: gap.title, evidence: gap.evidence ?? '', fix: gap.fix }]
      : [],
  )

  if (filled.length > 0) return filled

  return socialProfileViews(card)
    .filter((profile) => profile.evidence && profile.evidence.length > 10)
    .sort((a, b) => a.score / a.max - b.score / b.max)
    .slice(0, 3)
    .map((profile, i) => ({
      n: String(i + 1).padStart(2, '0'),
      title: `${profile.label} is not capturing jobs`,
      evidence: profile.evidence as string,
      fix: null,
    }))
}
