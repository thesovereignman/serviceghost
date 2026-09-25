import { OFFER } from '@/lib/commerce/offer'

/**
 * Code mirror of the campaign registry (docs/email/SES-RULES.md §5 step 2,
 * rule F5). The founder's source registry is
 * `ses-migration/campaigns/registry.yaml`; today it lists only
 * `smoke-service-ghost`, so the rows below must be added there too.
 *
 * The guard takes the stream, the subject and the commercial classification
 * of every message from this file, never from the caller. A campaign that is
 * not `active` sends nothing. A news campaign must require double opt-in.
 *
 * Budgets are app-side ceilings inside the brand cap of 50 sends per UTC day
 * (V1). They are policy numbers the founder may tune; they are not quotas
 * anyone promised.
 */

export type SesStream = 'tx' | 'news' | 'internal'

/** How the guard proves the recipient asked for this mail (§5 step 4). */
export type ConsentKind =
  /** A Service Ghost staff address in the LEAD_NOTIFY_EMAIL allowlist. */
  | 'staff_allowlist'
  /** A leads row the recipient created through a site form, in the last day. */
  | 'lead_form'
  /** An assessment case the recipient created (news: plus confirmed double opt-in). */
  | 'assessment_case'
  /** An invited platform member with an active membership. */
  | 'platform_member'
  /** Path A: founder decision 2026-09-25; never passes through the guard. */
  | 'founder_path_a'

export type ObjectTag = 'lead_id' | 'case_id' | 'outbox_id' | 'user_id' | 'prospect_id'

export interface CampaignMessageKind {
  /** The only subject the guard accepts; null = staff mail, subject built by the app. */
  subject: string | null
  /** Carries a sales CTA (S5/S7): needs the postal address and an opt-out (C1, U4). */
  commercial: boolean
}

/**
 * Where the Reply-To comes from (F4). 'caller': the sender passes it (staff
 * alerts use the lead's address). 'required': SES_REPLY_TO must be set, or
 * nothing is sent. 'optional': SES_REPLY_TO when set, otherwise no Reply-To,
 * and the copy must never ask for a reply.
 */
export type ReplyToPolicy = 'caller' | 'required' | 'optional'

export interface Campaign {
  id: string
  stream: SesStream
  status: 'active' | 'paused'
  consent: ConsentKind
  doubleOptIn: boolean
  /** false only for Path A, which calls the transport directly (founder decision). */
  guarded: boolean
  objectTag: ObjectTag
  kinds: Record<string, CampaignMessageKind>
  replyTo: ReplyToPolicy
  /**
   * true only where the recipient asks for each message themselves (sign-in
   * links): an unsubscribe does not block it. Bounces, complaints and operator
   * suppressions block every campaign.
   */
  ignoresUnsubscribe: boolean
  /** Sends per UTC day for this campaign; null = only the brand cap applies. */
  dailyBudget: number | null
  /** Sends per recipient per rolling 24 hours; null = no per-recipient limit. */
  perRecipientPerDay: number | null
  /** Sends about one object (lead, case, prospect) per rolling 24 hours; null = no limit. */
  perObjectPerDay: number | null
  description: string
}

/** V1: service-ghost, tx + news + internal, per UTC day. */
export const BRAND_DAILY_CAP = 50
/** P6: external sends to one recipient domain per UTC day (large mailbox providers exempt). */
export const RECIPIENT_DOMAIN_DAILY_CAP = 10

const SCORECARD = OFFER.scorecard.publicName
const ASSESSMENT = OFFER.scorecard.explanatoryName

export const CAMPAIGNS = {
  'sg-internal-alerts': {
    id: 'sg-internal-alerts', stream: 'internal', status: 'active', consent: 'staff_allowlist', doubleOptIn: false, guarded: true,
    objectTag: 'lead_id', kinds: { new_lead: { subject: null, commercial: false } },
    replyTo: 'caller', ignoresUnsubscribe: false, dailyBudget: null, perRecipientPerDay: null, perObjectPerDay: 1,
    description: 'New-lead alert to Service Ghost staff (SES-RULES §3 rows 2 and 10). K3-a Resend fallback allowed.',
  },
  'sg-lead-confirmation': {
    id: 'sg-lead-confirmation', stream: 'tx', status: 'active', consent: 'lead_form', doubleOptIn: false, guarded: true,
    objectTag: 'lead_id',
    kinds: {
      // Purely transactional: sent while SG_SENDER_POSTAL_ADDRESS (or the opt-out secret) is unset.
      scorecard_request: { subject: `Your ${SCORECARD} is being prepared`, commercial: false },
      // The same confirmation with the secondary Launch Call CTA (S4, S7): postal address and stop-all link required.
      scorecard_request_cta: { subject: `Your ${SCORECARD} is being prepared`, commercial: true },
    },
    replyTo: 'optional', ignoresUnsubscribe: false, dailyBudget: 20, perRecipientPerDay: 1, perObjectPerDay: 1,
    description: 'Legacy /assessment and hero form confirmation to the person who submitted it (§3 row 1).',
  },
  'sg-platform-auth': {
    id: 'sg-platform-auth', stream: 'tx', status: 'active', consent: 'platform_member', doubleOptIn: false, guarded: true,
    objectTag: 'user_id', kinds: { sign_in: { subject: 'Sign in to Service Ghost', commercial: false } },
    replyTo: 'optional', ignoresUnsubscribe: true, dailyBudget: 20, perRecipientPerDay: 10, perObjectPerDay: null,
    description: 'Magic-link sign-in for invited platform members (§3 row 11).',
  },
  'sg-business-leak-v1': {
    id: 'sg-business-leak-v1', stream: 'tx', status: 'active', consent: 'assessment_case', doubleOptIn: false, guarded: true,
    objectTag: 'outbox_id',
    kinds: {
      teaser: { subject: `Your ${SCORECARD} is ready`, commercial: true },
      consent: { subject: 'Confirm your two assessment reminders', commercial: false },
      plan: { subject: 'Your reviewed 30-day action plan is ready', commercial: false },
    },
    replyTo: 'required', ignoresUnsubscribe: false, dailyBudget: 40, perRecipientPerDay: 5, perObjectPerDay: 1,
    description: `${SCORECARD} teaser, reminder double-opt-in confirmation and reviewed ${ASSESSMENT} plan (§3 rows 5, 6, 8).`,
  },
  'sg-business-leak-reminders-v1': {
    // Phase 1: reminders are off (every SG_ASSESSMENT_* switch defaults off).
    // Activating this row is a founder decision after U3 is verified.
    id: 'sg-business-leak-reminders-v1', stream: 'news', status: 'paused', consent: 'assessment_case', doubleOptIn: true, guarded: true,
    objectTag: 'outbox_id',
    kinds: {
      reminder_2: { subject: `Your ${ASSESSMENT} is still available`, commercial: true },
      reminder_5: { subject: `Your ${ASSESSMENT} is still available`, commercial: true },
    },
    replyTo: 'required', ignoresUnsubscribe: false, dailyBudget: 20, perRecipientPerDay: 1, perObjectPerDay: 1,
    description: `Day 2 and day 5 ${ASSESSMENT} booking reminders, double opt-in only (§3 row 7).`,
  },
  'sg-path-a-ready': {
    // FOUNDER DECISION 2026-09-25 (SES-RULES §6 row 1): the operator's
    // "Email scorecard link" button stays enabled. It calls the transport
    // directly and is the only external send without the guard's consent step.
    id: 'sg-path-a-ready', stream: 'tx', status: 'active', consent: 'founder_path_a', doubleOptIn: false, guarded: false,
    objectTag: 'prospect_id', kinds: { scorecard_ready: { subject: null, commercial: true } },
    // The only limit the founder allowed: one send per prospect per 24 hours.
    replyTo: 'optional', ignoresUnsubscribe: false, dailyBudget: null, perRecipientPerDay: null, perObjectPerDay: 1,
    description: 'Path A: operator-triggered private scorecard link to a prospect (§3 row 3, founder exception).',
  },
} as const satisfies Record<string, Campaign>

export type CampaignId = keyof typeof CAMPAIGNS

export function isCampaignId(value: string): value is CampaignId {
  return Object.prototype.hasOwnProperty.call(CAMPAIGNS, value)
}

export function getCampaign(id: string): Campaign | null {
  return isCampaignId(id) ? CAMPAIGNS[id] : null
}

/** The template-owned subject for a campaign message kind. */
export function campaignSubject(id: CampaignId, kind: string): string {
  const subject = (CAMPAIGNS[id] as Campaign).kinds[kind]?.subject
  if (!subject) throw new Error(`No template subject for ${id}/${kind}`)
  return subject
}

/** Campaign IDs that belong to the Business Leak / Growth Assessment funnel. */
export const ASSESSMENT_CAMPAIGN_IDS: readonly CampaignId[] = ['sg-business-leak-v1', 'sg-business-leak-reminders-v1']
