import type { SendEmailCommandInput } from '@aws-sdk/client-sesv2'

/**
 * SES sending streams for Service Ghost. Dependency-free (no app env) so
 * message builders can be unit tested; the client lives in lib/email/ses.ts.
 *
 * tx   – transactional: sign-in links, requested scorecards, reviewed plans
 * news – promotional: reminders and prospect mail (List-Unsubscribe required)
 */
export type SesStream = 'tx' | 'news'

export const SES_TENANT_NAME = 'service-ghost'

/** The tenant, both sending domains and both configuration sets live here only. */
export const SES_REGION = 'us-west-2'

export const SES_STREAMS = {
  tx: { from: 'Service Ghost <noreply@tx.serviceghostmail.com>', configurationSet: 'sg-tx' },
  news: { from: 'Service Ghost <noreply@news.serviceghostmail.com>', configurationSet: 'sg-news' },
} as const satisfies Record<SesStream, { from: string; configurationSet: string }>

/** Sender identity, SES tenant and configuration set for a stream. */
export function sesStreamIdentity(stream: SesStream) {
  return {
    FromEmailAddress: SES_STREAMS[stream].from,
    ConfigurationSetName: SES_STREAMS[stream].configurationSet,
    TenantName: SES_TENANT_NAME,
  } satisfies Partial<SendEmailCommandInput>
}
