import { OFFER } from '@/lib/commerce/offer'
import { campaignSubject } from '@/lib/email/campaigns'
import { emailFooter, escapeHtml as escape } from '@/lib/email/footer'
import { scoreSummary } from './rubric'
import type { WebsiteAssessment } from './types'

const SCORECARD = OFFER.scorecard.publicName
const ASSESSMENT = OFFER.scorecard.explanatoryName
export type AssessmentMailKind = 'teaser' | 'consent' | 'reminder_2' | 'reminder_5' | 'plan'
/**
 * No free text reaches these emails (docs/email/SES-RULES.md P6, violation
 * #19): no submitted name or business, no text collected from the website.
 * The report shows only the fixed rubric labels.
 */
export type AssessmentMailInput = {
  outboxId: string; caseId: string; kind: AssessmentMailKind; email: string
  resultUrl: string; calendarUrl: string
  reminderConsent: boolean; consentUrl?: string; unsubscribeUrl: string
  /**
   * C10: where the owner says the business is ('US', 'CA', 'other'; null when
   * unknown). Only a US recipient gets commercial content: the teaser's
   * booking CTA and the reminders. Everyone else gets the scorecard alone.
   */
  country?: string | null
  /** checks carries the per-check points for the partial score (D6); stored results always have it. */
  report?: Pick<WebsiteAssessment, 'score' | 'findings' | 'strengths' | 'coverage'> & Partial<Pick<WebsiteAssessment, 'checks'>>
}
export type AssessmentMailFooter = { origin: string; postalAddress: string | null }

export function assessmentCampaignId(kind: AssessmentMailKind) {
  return kind.startsWith('reminder_') ? 'sg-business-leak-reminders-v1' as const : 'sg-business-leak-v1' as const
}

/**
 * The teaser and the reminders carry the Growth Assessment booking CTA, so
 * they are commercial (S5, S7): the footer adds the postal address and the
 * "stop all" link (C1, U4). The consent and plan emails carry no CTA (#24).
 */
export function isCommercialAssessmentMail(kind: AssessmentMailKind) {
  return kind === 'teaser' || kind.startsWith('reminder_')
}

/**
 * C10: commercial content only for a recipient whose country is known to be
 * the US. The CASL, PECR and GDPR Art. 21 elements are not in these
 * templates, so Canada and everywhere else get no commercial mail.
 */
export function commercialCountryAllowed(country: string | null | undefined) {
  return country === 'US'
}

/** Whether this message goes out with its commercial content (CTA, postal address, opt-out). */
export function assessmentMailIsCommercial(input: Pick<AssessmentMailInput, 'kind' | 'country'>) {
  return isCommercialAssessmentMail(input.kind) && commercialCountryAllowed(input.country)
}

/** The guard's message kind: the teaser without its CTA is 'teaser_basic'. */
export function assessmentGuardKind(input: Pick<AssessmentMailInput, 'kind' | 'country'>) {
  return input.kind === 'teaser' && !assessmentMailIsCommercial(input) ? 'teaser_basic' : input.kind
}

/**
 * D6: the teaser scores only the checks that were actually assessed ("X of
 * Y points on the N of 10 checks assessed"). A /100 total appears only when
 * every check was assessed (rubric.ts issues a score only then); otherwise
 * there is no total and no "score pending" promise.
 */
export function teaserScoreLine(report: NonNullable<AssessmentMailInput['report']>) {
  const summary = scoreSummary(report)
  if (summary.complete) return `Website score: ${summary.score}/100, with ${summary.assessed} of ${summary.total} checks assessed.`
  if (summary.possible > 0) return `Website checks: ${summary.points} of ${summary.possible} points on the ${summary.assessed} of ${summary.total} checks assessed.`
  return `${summary.assessed} of ${summary.total} website checks assessed.`
}

export function renderAssessmentMail(input: AssessmentMailInput, footerOptions: AssessmentMailFooter) {
  const reminder = input.kind.startsWith('reminder_')
  const commercial = assessmentMailIsCommercial(input)
  const subject = campaignSubject(assessmentCampaignId(input.kind), assessmentGuardKind(input))
  const introduction = input.kind === 'consent'
    ? `You asked for two reminders to book your free ${ASSESSMENT}. Confirm below to receive them, two and five days after your scorecard email. No confirmation means no reminders.`
    : input.kind === 'plan'
      ? 'Your reviewed action plan is ready. It includes your priorities, ownership, measures, and the next 30 days.'
      : reminder
        ? `Your private scorecard is available. If you want help connecting the website findings with how your business wins and keeps customers, book your free 30-minute ${ASSESSMENT}.`
        : `Your private ${SCORECARD} is ready. It shows the website checks we could verify, the supporting evidence, and any checks that still need a closer look. The website score is not a measure of your whole business.`
  const primaryUrl = input.kind === 'consent' ? input.consentUrl : input.resultUrl
  if (!primaryUrl) throw new Error('Missing confirmation URL')
  const primaryLabel = input.kind === 'consent' ? 'Confirm my two reminders' : input.kind === 'plan' ? 'View my action plan' : 'View my scorecard'
  const booking = commercial && input.calendarUrl
    ? `\n\nBook your free 30-minute ${ASSESSMENT}: ${input.calendarUrl}\nWe will review your goals, marketing, sales follow-up, and operations, then agree on the next priorities.` : ''
  const notRequested = input.kind !== 'teaser' ? '' : commercial
    ? '\n\nIf you did not request this scorecard, ignore this email, or use the link at the bottom to stop all email from Service Ghost.'
    : '\n\nIf you did not request this scorecard, ignore this email.'
  const report = input.kind === 'teaser' ? input.report : undefined
  const needsAttention = Boolean(report?.findings.length)
  const labels = report ? (needsAttention ? report.findings : report.strengths).slice(0, 3).map((f) => f.title) : []
  const heading = needsAttention ? 'Checks that need attention:' : 'What is working:'
  const scoreLine = report ? teaserScoreLine(report) : ''
  const reportText = report ? `\n\n${scoreLine}${labels.length ? `\n\n${heading}\n${labels.map((label) => `- ${label}`).join('\n')}` : ''}` : ''
  const reportHtml = report ? `<p><strong>${escape(scoreLine)}</strong></p>${labels.length ? `<p>${escape(heading)}</p><ul>${labels.map((label) => `<li>${escape(label)}</li>`).join('')}</ul>` : ''}` : ''
  const footer = emailFooter({
    origin: footerOptions.origin,
    ...(commercial ? { postalAddress: footerOptions.postalAddress, optOutUrl: input.unsubscribeUrl } : {}),
  })
  const text = `Hello,\n\n${introduction}${reportText}\n\n${primaryLabel}: ${primaryUrl}${booking}${notRequested}\n\nJason\nService Ghost\nKeep your private report link to yourself.${footer.text}`
  const html = `<div style="font-family:Arial,sans-serif;color:#181818;max-width:620px;line-height:1.6"><p>Hello,</p><p>${escape(introduction)}</p>${reportHtml}<p><a href="${escape(primaryUrl)}">${primaryLabel}</a></p>${booking ? `<p><a href="${escape(input.calendarUrl)}">Book your free 30-minute ${ASSESSMENT}</a></p><p>We will review your goals, marketing, sales follow-up, and operations, then agree on the next priorities.</p>` : ''}${notRequested ? `<p>${escape(notRequested.trim())}</p>` : ''}<p>Jason<br>Service Ghost</p><p style="font-size:12px">Keep your private report link to yourself.</p>${footer.html}</div>`
  return { subject, text, html, commercial }
}
