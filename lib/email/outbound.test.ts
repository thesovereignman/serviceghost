import { describe, expect, it } from 'vitest'
import { buildSesSendInput, SES_MARKETING_CONFIG_SET, SES_TRANSACTIONAL_CONFIG_SET, TEAM_REPLY_TO } from '@/lib/email/outbound'

const base = {
  from: 'Service Ghost <scorecards@news.serviceghostmail.com>',
  to: ['owner@harborhvac.com'],
  subject: 'Confirm your email',
  html: '<p>Hi there.</p><p><a href="https://serviceghost.ai/email/confirm?token=abc">Confirm my email</a></p>',
}

describe('SES outbound message', () => {
  it('uses sg-tx for confirm mail, adds a text part, and replies to the team inbox', () => {
    const input = buildSesSendInput(base)
    expect(input.ConfigurationSetName).toBe(SES_TRANSACTIONAL_CONFIG_SET)
    expect(input.ReplyToAddresses).toEqual([TEAM_REPLY_TO])
    expect(input.Content.Simple.Body.Text.Data).toContain('Confirm my email')
    expect(input.Content.Simple.Body.Text.Data).toContain('https://serviceghost.ai/email/confirm?token=abc')
    expect(input.Content.Simple.Headers).toBeUndefined()
  })

  it('adds one-click unsubscribe headers and sg-news only for marketing mail', () => {
    const url = 'https://serviceghost.ai/api/email/unsubscribe?token=abc'
    const withNews = buildSesSendInput({
      ...base,
      kind: 'marketing',
      marketingSetExists: true,
      listUnsubscribeUrl: url,
    })
    expect(withNews.ConfigurationSetName).toBe(SES_MARKETING_CONFIG_SET)
    expect(withNews.Content.Simple.Headers).toEqual([
      { Name: 'List-Unsubscribe', Value: `<${url}>` },
      { Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' },
    ])

    const withoutNews = buildSesSendInput({
      ...base,
      kind: 'marketing',
      marketingSetExists: false,
      listUnsubscribeUrl: url,
    })
    expect(withoutNews.ConfigurationSetName).toBeUndefined()
    expect(withoutNews.Content.Simple.Headers?.[0]?.Value).toBe(`<${url}>`)
  })
})
