import { OFFER } from '@/lib/commerce/offer'
import type { WebsiteAssessment } from './types'

const SCORECARD = OFFER.scorecard.publicName
const ASSESSMENT = OFFER.scorecard.explanatoryName
export type AssessmentMailKind = 'teaser' | 'consent' | 'reminder_2' | 'reminder_5' | 'plan'
export type AssessmentMailInput = {
  outboxId: string; caseId: string; kind: AssessmentMailKind; email: string
  recipientName: string; resultUrl: string; calendarUrl: string
  reminderConsent: boolean; consentUrl?: string; unsubscribeUrl: string
  report?: Pick<WebsiteAssessment, 'score' | 'findings' | 'strengths' | 'coverage'>
}
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
export function renderAssessmentMail(input: AssessmentMailInput) {
  const firstName = input.recipientName.trim().split(/\s+/)[0] || 'there'
  const reminder = input.kind.startsWith('reminder_')
  const subject = input.kind === 'consent' ? 'Confirm your two assessment reminders' : input.kind === 'plan' ? 'Your reviewed 30-day action plan is ready' : reminder ? `Your ${ASSESSMENT} is still available` : `Your ${SCORECARD} is ready`
  const introduction = input.kind === 'consent'
    ? `You asked for two reminders to book your free ${ASSESSMENT}. Confirm below to receive them, two and five days after your scorecard email. No confirmation means no reminders.`
    : input.kind === 'plan'
      ? 'Your reviewed action plan is ready. It includes your priorities, ownership, measures, and the next 30 days.'
      : reminder
        ? `Your private scorecard is available. If you want help connecting the website findings with how your business wins and keeps customers, book your free 30-minute ${ASSESSMENT}.`
        : 'Your private scorecard is ready. It shows the website checks we could verify, the supporting evidence, and any checks that still need a closer look. The website score is not a measure of your whole business.'
  const primaryUrl = input.kind === 'consent' ? input.consentUrl : input.resultUrl
  if (!primaryUrl) throw new Error('Missing confirmation URL')
  const primaryLabel = input.kind === 'consent' ? 'Confirm my two reminders' : input.kind === 'plan' ? 'View my action plan' : 'View my scorecard'
  const booking = input.kind !== 'consent' && input.calendarUrl
    ? `\n\nBook your free 30-minute ${ASSESSMENT}: ${input.calendarUrl}\nWe will review your goals, marketing, sales follow-up, and operations, then agree on the next priorities.` : ''
  const unsubscribe = reminder ? `\n\nStop these reminders: ${input.unsubscribeUrl}` : ''
  const report = input.kind === 'teaser' ? input.report : undefined
  const findings = report ? (report.findings.length ? report.findings : report.strengths).slice(0, 3) : []
  const scoreLine = report ? (report.score === null ? `Website score pending: ${report.coverage.assessed} of ${report.coverage.total} checks have supporting evidence.` : `Public website score: ${report.score}/100. Higher is stronger.`) : ''
  const reportText = report ? `\n\n${scoreLine}${findings.length ? '\n' + findings.map(f => `- ${f.observation}`).join('\n') : ''}` : ''
  const reportHtml = report ? `<p><strong>${escape(scoreLine)}</strong></p>${findings.length ? '<ul>' + findings.map(f => `<li>${escape(f.observation)}</li>`).join('') + '</ul>' : ''}` : ''
  const text = `Hi ${firstName},\n\n${introduction}${reportText}\n\n${primaryLabel}: ${primaryUrl}${booking}${unsubscribe}\n\nJason\nService Ghost\nKeep your private report link to yourself.`
  const html = `<div style="font-family:Arial,sans-serif;color:#181818;max-width:620px;line-height:1.6"><p>Hi ${escape(firstName)},</p><p>${escape(introduction)}</p>${reportHtml}<p><a href="${escape(primaryUrl)}">${primaryLabel}</a></p>${booking ? `<p><a href="${escape(input.calendarUrl)}">Book your free 30-minute ${ASSESSMENT}</a></p><p>We will review your goals, marketing, sales follow-up, and operations, then agree on the next priorities.</p>` : ''}${reminder ? `<p><a href="${escape(input.unsubscribeUrl)}">Stop these reminders</a></p>` : ''}<p>Jason<br>Service Ghost</p><p style="font-size:12px">Keep your private report link to yourself.</p></div>`
  return { subject, text, html }
}
