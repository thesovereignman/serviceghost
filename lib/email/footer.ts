import { normalizeEmailAddress } from './address'

/**
 * Footer, sender identity and Reply-To helpers shared by every Service Ghost
 * template (docs/email/SES-RULES.md C1, C5, F4, U4). Dependency-free so the
 * templates can be unit tested without the app env.
 */

export const DEFAULT_SITE_ORIGIN = 'https://serviceghost.ai'

/** The public site origin for Privacy/Terms links: NEXT_PUBLIC_APP_URL when it is a usable URL. */
export function siteOrigin(env: NodeJS.ProcessEnv = process.env): string {
  try {
    const url = new URL(env.NEXT_PUBLIC_APP_URL || DEFAULT_SITE_ORIGIN)
    if (url.protocol === 'https:' || (url.protocol === 'http:' && url.hostname === 'localhost')) return url.origin
  } catch {
    // fall through to the canonical origin
  }
  return DEFAULT_SITE_ORIGIN
}

/**
 * C1: the founder-supplied postal address (street, USPS PO box or registered
 * CMRA mailbox) from SG_SENDER_POSTAL_ADDRESS, on one line. Never invented:
 * null when unset, and the guard then refuses every commercial message.
 */
export function senderPostalAddress(env: NodeJS.ProcessEnv = process.env): string | null {
  const value = (env.SG_SENDER_POSTAL_ADDRESS || '').split(/[\r\n]+/).map((part) => part.trim()).filter(Boolean).join(', ')
  return value.length >= 10 ? value : null
}

/**
 * F4: the Reply-To mailbox from SES_REPLY_TO. It must be a mailbox proven to
 * receive mail (none exists on 2026-09-25, SES-RULES §7 row 3). Returns null
 * when unset and 'invalid' when set to anything but one plain address.
 */
export function sesReplyTo(env: NodeJS.ProcessEnv = process.env): string | null | 'invalid' {
  const value = env.SES_REPLY_TO?.trim()
  if (!value) return null
  return normalizeEmailAddress(value) ?? 'invalid'
}

/**
 * F4/P9: copy may invite a reply ("reply to this email", "a reply stops
 * reminders") only when SES_REPLY_TO names one mailbox. Unset or invalid:
 * no reply wording anywhere, in email or on the pages the email links to.
 */
export function replyMailboxConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  const value = sesReplyTo(env)
  return typeof value === 'string' && value !== 'invalid'
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

export interface FooterOptions {
  /** Origin for the Privacy and Terms links (C5). */
  origin: string
  /** Commercial mail only (C1): the sender postal address. */
  postalAddress?: string | null
  /** Commercial and news mail (U4): a working opt-out that stops all Service Ghost email. */
  optOutUrl?: string
}

/**
 * The footer every template appends: Privacy and Terms links always (C5),
 * and for commercial mail the postal address and a "stop all" opt-out (C1,
 * U4). Missing commercial parts are left out, and the guard refuses the send.
 */
export function emailFooter(options: FooterOptions): { text: string; html: string } {
  const privacy = `${options.origin}/privacy`
  const terms = `${options.origin}/terms`
  const lines = ['Service Ghost']
  if (options.postalAddress) lines.push(options.postalAddress)
  if (options.optOutUrl) lines.push(`Stop all email from Service Ghost: ${options.optOutUrl}`)
  lines.push(`Privacy: ${privacy}`, `Terms: ${terms}`)
  const text = `\n\n--\n${lines.join('\n')}`
  const html = [
    '<p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#777">',
    'Service Ghost',
    options.postalAddress ? `<br>${escapeHtml(options.postalAddress)}` : '',
    options.optOutUrl ? `<br><a href="${escapeHtml(options.optOutUrl)}" style="color:#777">Stop all email from Service Ghost</a>` : '',
    `<br><a href="${escapeHtml(privacy)}" style="color:#777">Privacy</a> · <a href="${escapeHtml(terms)}" style="color:#777">Terms</a>`,
    '</p>',
  ].join('')
  return { text, html }
}
