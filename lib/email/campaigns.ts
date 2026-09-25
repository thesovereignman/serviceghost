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
 *
 * Nothing the public can trigger may use up the brand cap for everyone else:
 * staff alerts (one per lead, from any public form) have their own budget of
 * 15 inside the cap, and an alert over it goes to the K3-a fallback; sign-in
 * links go only to invited members, one per member per minute, and are
 * exempt from the brand and domain caps so nobody can lock operators out.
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
  /**
   * Counts toward, and is refused by, the brand cap of 50 per UTC day (V1)
   * and the per-recipient-domain cap (P6). false only for sign-in links.
   */
  brandCapped: boolean
  /** Sends per UTC day for this campaign; null = only the brand cap applies. */
  dailyBudget: number | null
  /** Sends per recipient per rolling 24 hours; null = no per-recipient limit. */
  perRecipientPerDay: number | null
  /** Minimum seconds between two sends to one recipient; null = none. */
  recipientCooldownSeconds: number | null
  /** Sends about one object (lead, case, prospect) per rolling 24 hours; null = no limit. */
  perObjectPerDay: number | null
  description: string
}

/** V1: service-ghost, tx + news + internal staff alerts, per UTC day (sign-in links exempt). */
export const BRAND_DAILY_CAP = 50
/** P6: external sends to one recipient domain per UTC day (large mailbox providers exempt). */
export const RECIPIENT_DOMAIN_DAILY_CAP = 10

const SCORECARD = OFFER.scorecard.publicName
const ASSESSMENT = OFFER.scorecard.explanatoryName

export const CAMPAIGNS = {
  'sg-internal-alerts': {
    id: 'sg-internal-alerts', stream: 'internal', status: 'active', consent: 'staff_allowlist', doubleOptIn: false, guarded: true,
    objectTag: 'lead_id', kinds: { new_lead: { subject: null, commercial: false } },
    // Every public form alerts staff once per new lead, so the alerts get
    // their own share of the brand cap; over it, K3-a (Resend) takes over.
    replyTo: 'caller', ignoresUnsubscribe: false, brandCapped: true, dailyBudget: 15, perRecipientPerDay: null, recipientCooldownSeconds: null, perObjectPerDay: 1,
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
    replyTo: 'optional', ignoresUnsubscribe: false, brandCapped: true, dailyBudget: 20, perRecipientPerDay: 1, recipientCooldownSeconds: null, perObjectPerDay: 1,
    description: 'Legacy /assessment and hero form confirmation to the person who submitted it (§3 row 1).',
  },
  'sg-platform-auth': {
    id: 'sg-platform-auth', stream: 'tx', status: 'active', consent: 'platform_member', doubleOptIn: false, guarded: true,
    objectTag: 'user_id', kinds: { sign_in: { subject: 'Sign in to Service Ghost', commercial: false } },
    // Anyone can ask for a member's link, so a daily or per-domain limit would
    // let them lock the member out. One link per member per minute bounds the
    // volume instead (better-auth adds 3 requests per minute per IP).
    replyTo: 'optional', ignoresUnsubscribe: true, brandCapped: false, dailyBudget: null, perRecipientPerDay: null, recipientCooldownSeconds: 60, perObjectPerDay: null,
    description: 'Magic-link sign-in for invited platform members (§3 row 11).',
  },
  'sg-business-leak-v1': {
    id: 'sg-business-leak-v1', stream: 'tx', status: 'active', consent: 'assessment_case', doubleOptIn: false, guarded: true,
    objectTag: 'outbox_id',
    kinds: {
      teaser: { subject: `Your ${SCORECARD} is ready`, commercial: true },
      // C10: the same scorecard without the booking CTA, for a recipient not known to be in the US.
      teaser_basic: { subject: `Your ${SCORECARD} is ready`, commercial: false },
      consent: { subject: 'Confirm your two assessment reminders', commercial: false },
      plan: { subject: 'Your reviewed 30-day action plan is ready', commercial: false },
    },
    replyTo: 'required', ignoresUnsubscribe: false, brandCapped: true, dailyBudget: 40, perRecipientPerDay: 5, recipientCooldownSeconds: null, perObjectPerDay: 1,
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
    replyTo: 'required', ignoresUnsubscribe: false, brandCapped: true, dailyBudget: 20, perRecipientPerDay: 1, recipientCooldownSeconds: null, perObjectPerDay: 1,
    description: `Day 2 and day 5 ${ASSESSMENT} booking reminders, double opt-in only (§3 row 7).`,
  },
  'sg-path-a-ready': {
    // FOUNDER DECISION 2026-09-25 (SES-RULES §6 row 1): the operator's
    // "Email scorecard link" button stays enabled. It calls the transport
    // directly and is the only external send without the guard's consent step.
    id: 'sg-path-a-ready', stream: 'tx', status: 'active', consent: 'founder_path_a', doubleOptIn: false, guarded: false,
    objectTag: 'prospect_id', kinds: { scorecard_ready: { subject: null, commercial: true } },
    // The founder allowed a resend cooldown: one send per prospect per 24
    // hours (perObjectPerDay). The suppression, role-address and brand-cap
    // refusals in sendScorecardReadyEmail await the founder's ruling
    // (SES-RULES §6 row 1); brandCapped: false would lift the brand cap.
    replyTo: 'optional', ignoresUnsubscribe: false, brandCapped: true, dailyBudget: null, perRecipientPerDay: null, recipientCooldownSeconds: null, perObjectPerDay: 1,
    description: 'Path A: operator-triggered private scorecard link to a prospect (§3 row 3, founder exception).',
  },
} as const satisfies Record<string, Campaign>

export type CampaignId = keyof typeof CAMPAIGNS

/** Campaigns outside the brand and recipient-domain caps (sign-in links). */
export const BRAND_CAP_EXEMPT_CAMPAIGN_IDS: readonly string[] = Object.values(CAMPAIGNS as Record<string, Campaign>)
  .filter((campaign) => !campaign.brandCapped).map((campaign) => campaign.id)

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
