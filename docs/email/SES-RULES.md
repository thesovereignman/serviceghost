# Service Ghost email rules (Amazon SES)

This file sets the rules for every email the Service Ghost app (serviceghost.ai) sends. It applies to the founder and to every coding agent that touches email code. Service Ghost sends through Amazon SES in AWS account `195458690489`, region `us-west-2`, tenant `service-ghost`. Transactional mail goes from `tx.serviceghostmail.com` with config set `sg-tx`. Marketing goes from `news.serviceghostmail.com` with config set `sg-news`.

This file builds on the founder rulebook in `/Users/coolestcompanyever/Projects/01-Active/marketing-plans/ses-migration/`: `COMPLIANCE-GUARDRAILS.md`, `AGENT-SEND-CONTRACT.md`, `SEND-CHEATSHEET.md`, `INVENTORY.md`, `campaigns/registry.yaml` and `PRODUCTION-APPEAL.md`. Where a fact in the rulebook has changed, the next table says so.

Two contract terms make these rules binding:
- The AWS Service Terms require you to follow the SES Developer Guide (§1.2) and to give AWS accurate information (§1.5).
- AWS granted production access only after we agreed to "only send email to individuals who've explicitly requested it", and confirmed we have a process for bounces and complaints ([source](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html)).

Every send must fit the use case AWS approved. An AWS review checks what we actually send against it. A pause stops sending for every brand in this account (six tenants), not only Service Ghost.

**Last verified: 2026-09-25.** Checked with read-only SESv2, SNS and DNS lookups. Production code was read at `083864a`. `origin/main` has since moved to `f24fe2d` (#55), which changed only `proxy.ts` and none of the email paths. Branch `codex/business-leak-scorecard` was read at `1ae2369`.

**Use case AWS approved** (CaseId `178622870000890`, MailType `TRANSACTIONAL`, status `GRANTED`, WebsiteURL `https://coolestcompanyever.com`):

> "Majority mail is transactional: product notifications, lead confirmations, system alerts... Marketing/newsletter volume on news.* streams will follow later at low volume with double opt-in. Recipients opt in via website forms and product signups; we do not buy lists. Bounce and complaint events publish ... to SNS ... hard bounces and complaints are suppressed at tenant level."

The websites listed in the case are coolestcompanyever.com, serviceghost.co, automatesecurity.com and creatornomad.com. **serviceghost.ai is not listed.**

The approved use case does **not** cover:
- prospecting mail
- mail sent for SG's clients
- promotions on the tx stream
- sends without a config set, because those produce no SNS events

### What changed since the founder rulebook

| Topic | Founder rulebook says | Current fact (2026-09-25) |
|---|---|---|
| Production access | Says DENIED in GUARDRAILS §3 #16 and §9, PRODUCTION-APPEAL.md and INVENTORY.md. SEND-CHEATSHEET still says "Sandbox: verified recipients or simulator only". | **GRANTED.** Quota is 50,000 per rolling 24h at 14/s. EnforcementStatus is HEALTHY. SentLast24Hours was 0. The sandbox no longer blocks bad sends, so rules P1–P9 below now do that job. |
| SNS subscriptions | P0-A says "still PendingConfirmation" | All 3 are confirmed, emailing jason@coolestcompanyever.com. No automated consumer exists. |
| Use case on file | PRODUCTION-APPEAL.md lists serviceghost.ai, zurvn.ai and companyarc.com | AWS has different text on file (quoted above). serviceghost.ai is not listed. |
| Cold / 1:1 prospect mail | Only #1: "never buy/rent/scrape lists" | Prohibited through SES in every form (P1, P2 and §4) |
| Unsubscribe timing | §6: CAN-SPAM's ≤10 business days | ≤2 days (U5) |
| One-click unsubscribe headers | #7: "where possible" | Mandatory on all news.* mail (U1) |
| Privacy/Terms links | #14: marketing only | AWS says every email (C5) |
| Role addresses | #9: admin@, info@, sales@ on marketing at scale | AWS says never mail postmaster@, abuse@ or noc@, on any stream (P7) |
| From / Reply-To | `noreply@` From addresses. Reply-To `hello@serviceghost.ai` (#10, registry) | AWS advises against noreply@. serviceghost.ai has no MX record, so hello@ cannot receive mail (F3, F4). |
| Credentials | P0-D: an IAM send user | AWS now recommends temporary credentials instead of IAM user keys (K2) |
| Mailbox simulator | Lists 3 addresses | Also ooto@ and suppressionlist@. Simulator sends are billed (V4). |
| Gmail complaints | Not covered | Gmail complaints never reach SES, so use Google Postmaster Tools (U9) |
| DMARC | N: "tighten gradually" later | DMARC is required now and already published at `p=none`. Add `rua=` (§7). |
| Bounce/complaint thresholds | 2/5/10% bounce, 0.1/0.5% complaint | Unchanged and still current |

`docs/SES-INTEGRATION.md` says Path A email is "transactional, not cold". **That line is wrong; this file replaces it.**

---

## 1. Hard rules (MUST / MUST NOT)

### Permission & list source
- **P1** MUST send only to a person who explicitly requested that specific mail from Service Ghost. This applies equally to tx, news and operator-triggered 1:1 sends. ([SES production-access acknowledgement](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html))
- **P2** MUST NOT send any SES mail to an address the person did not give SG themselves. That covers scraped, Apify, Google Maps, directory, enrichment, agent-seeded and "researched" addresses, and it holds for B2B mail and any volume. ([SES enforcement FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html), [AWS AUP](https://aws.amazon.com/aup/))
- **P3** MUST NOT buy, rent, share or import lists. That includes moving contacts between the brands and tenants in this AWS account. ([SES enforcement FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html))
- **P4** MUST store consent evidence per recipient before the first send: source, timestamp, form or URL, consent-wording version and IP. ([SES enforcement FAQ, list-acquisition questions](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html), [CASL s.13](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-2.html))
- **P5** MUST get a confirmed double opt-in (a confirmation click) before any news.* send. Nothing else goes to that address until the click. ([SES best practices](https://docs.aws.amazon.com/ses/latest/dg/tips-and-best-practices.html))
- **P6** Every public form that triggers email MUST have CAPTCHA (Turnstile), per-IP and per-recipient rate limits, and per-recipient dedupe. Submitter-controlled text MUST NOT appear in the subject or body. ([SES listbombing / vulnerable-site notices](https://docs.aws.amazon.com/ses/latest/dg/reputationdashboardmessages.html))
- **P7** MUST validate addresses at collection: correct syntax, the domain has MX, and the domain is not disposable. MUST NOT mail postmaster@, abuse@ or noc@. SG policy also blocks hostmaster@, webmaster@ and security@. ([SES email validation](https://docs.aws.amazon.com/ses/latest/dg/email-validation.html), [SES best practices](https://docs.aws.amazon.com/ses/latest/dg/tips-and-best-practices.html))
- **P8** MUST NOT send mail for SG clients' businesses through this account. Client mail stays in GHL. A delegate's bounces and complaints count against our account. ([SES sending authorization](https://docs.aws.amazon.com/ses/latest/dg/sending-authorization-delegate-sender-tasks.html), [SES tenants](https://docs.aws.amazon.com/ses/latest/dg/tenants.html))
- **P9** MUST keep all sending inside the approved use case quoted above. A new mail type (cold, client or bulk) needs a founder decision first, and what we have told AWS must stay accurate. ([AWS Service Terms 1.5](https://aws.amazon.com/service-terms/))

### Stream classification (tx vs news, CAN-SPAM dual-purpose)
- **S1** `tx.serviceghostmail.com` with `sg-tx` carries only mail the recipient requested or needs about their own action or account: form confirmation, a requested scorecard, the double-opt-in confirmation, sign-in links. It also carries internal staff alerts. ([SES best practices: separate subdomains](https://docs.aws.amazon.com/ses/latest/dg/tips-and-best-practices.html))
- **S2** `news.serviceghostmail.com` with `sg-news` carries anything whose primary purpose is promotional (booking reminders, newsletters, offers), and only to recipients who confirmed double opt-in. ([15 USC 7702](https://www.law.cornell.edu/uscode/text/15/7702))
- **S3** MUST NOT send tx mail from a news.* address, or news mail from a tx.* address. ([SES best practices](https://docs.aws.amazon.com/ses/latest/dg/tips-and-best-practices.html))
- **S4** MUST NOT put advertising in tx mail beyond one secondary CTA placed below the content the recipient asked for. ([Google sender guidelines](https://support.google.com/a/answer/81126), [SES enforcement FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html))
- **S5** Classify each message by its primary purpose. A dual-purpose message counts as commercial if its subject reads like an ad, **or** if the transactional content is not at the top of the body. ([16 CFR 316.3](https://www.law.cornell.edu/cfr/text/16/316.3))
- **S6** Mail sent to someone who did not request it is never transactional, whatever template or stream it uses. ([15 USC 7702(17)](https://www.law.cornell.edu/uscode/text/15/7702), [SES enforcement FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html))
- **S7** Tx mail that carries a sales CTA (confirmation, teaser, plan) MUST name the deliverable in the subject and put the deliverable first. Under the conservative reading it also carries the postal address and an opt-out. ([16 CFR 316.3](https://www.law.cornell.edu/cfr/text/16/316.3), [FTC CAN-SPAM guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business))

### Required SendEmail fields
- **F1** MUST set `TenantName: 'service-ghost'` on every send. ([SES tenants](https://docs.aws.amazon.com/ses/latest/dg/tenants.html))
- **F2** MUST set `ConfigurationSetName` to `sg-tx` or `sg-news`, matching the stream. The identities have no default config set, so a send without one publishes no bounce or complaint events. ([SES notifications](https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity-using-notifications-email.html))
- **F3** MUST send `From` a verified stream identity with a display name, such as `Service Ghost <local@tx.serviceghostmail.com>`. SHOULD NOT use `noreply@`. ([SES production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html), [SES best practices](https://docs.aws.amazon.com/ses/latest/dg/tips-and-best-practices.html))
- **F4** MUST set `ReplyToAddresses` to a mailbox proven to receive mail (none exists today, see §7). MUST NOT write "just reply" in copy until one does. ([SES best practices](https://docs.aws.amazon.com/ses/latest/dg/tips-and-best-practices.html), [Microsoft high-volume sender requirements](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730))
- **F5** MUST set `EmailTags` `campaign_id`, `brand=service-ghost` and `stream`, plus the lead, case or outbox id. The `campaign_id` must be an `active` row in `campaigns/registry.yaml` (AGENT-SEND-CONTRACT). ([SES success metrics](https://docs.aws.amazon.com/ses/latest/dg/success-metrics.html))
- **F6** MUST put exactly one address in `ToAddresses`, with no CC or BCC. ([SES quotas](https://docs.aws.amazon.com/ses/latest/dg/quotas.html), [SES sending quotas](https://docs.aws.amazon.com/ses/latest/dg/manage-sending-quotas.html))
- **F7** MUST store the returned `MessageId` against the recipient, `campaign_id` and the lead, prospect or case id. ([SES enforcement FAQ, FBL Q8](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html))
- **F8** MUST send only through the single guarded module described in §5. No other `SendEmailCommand` or email-provider call may exist in the app (founder guardrail E). The one exception is the staff-alert fallback in K3-a. ([SES notifications: config set on every message](https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity-using-notifications-email.html))

### Unsubscribe & suppression
- **U1** Every news.* message MUST carry `List-Unsubscribe: <https://…?token=OPAQUE>` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. ([RFC 8058](https://www.rfc-editor.org/rfc/rfc8058.html), [Google bulk-sender rules](https://support.google.com/a/answer/14229414), [Yahoo sender FAQ](https://senders.yahooinc.com/faqs/))
- **U2** The one-click endpoint MUST:
  - accept a POST sent as multipart/form-data or as x-www-form-urlencoded
  - work without cookies or auth
  - return 200 or 202, never a redirect
  - never unsubscribe on a GET

  ([RFC 8058](https://www.rfc-editor.org/rfc/rfc8058.html))
- **U3** Before reminders go live, MUST confirm on a real delivered message that the DKIM `h=` tag covers both unsubscribe headers. If it does not, use SES `ListManagementOptions` instead. ([RFC 8058 §4](https://www.rfc-editor.org/rfc/rfc8058.html), [SES subscription management](https://docs.aws.amazon.com/ses/latest/dg/sending-email-subscription-management.html))
- **U4** Every commercial message MUST have a visible opt-out in the body. It must:
  - keep working for at least 30 days (60 days for Canadian recipients)
  - ask only for the email address
  - offer "stop all"

  ([FTC CAN-SPAM guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business), [CASL s.11](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-2.html))
- **U5** MUST honor unsubscribes immediately, and never later than **2 days**. CAN-SPAM's 10 business days is not the target. ([Yahoo sender FAQ](https://senders.yahooinc.com/faqs/), [AWS blog: Gmail/Yahoo changes](https://aws.amazon.com/blogs/messaging-and-targeting/an-overview-of-bulk-sender-changes-at-yahoo-gmail/))
- **U6** On a hard bounce, MUST suppress the address in the app DB immediately and never resend to it. ([SES success metrics](https://docs.aws.amazon.com/ses/latest/dg/success-metrics.html))
- **U7** On a complaint, MUST stop marketing to the address immediately and MUST NOT send an "unsubscribed" acknowledgement. ([SES enforcement FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html))
- **U8** MUST check an app-side suppression table before every send. The SES tenant list and account list do not cross-check each other, and TENANT-scope sends skip the account list. ([SES tenant-level suppression](https://docs.aws.amazon.com/ses/latest/dg/sending-email-suppression-list-tenant-level.html))
- **U9** MUST verify serviceghostmail.com in Google Postmaster Tools and watch it. Gmail sends SES no complaint data. ([SES suppression list](https://docs.aws.amazon.com/ses/latest/dg/sending-email-suppression-list.html), [AWS blog: Postmaster Tools](https://aws.amazon.com/blogs/messaging-and-targeting/understanding-google-postmaster-tools-spam-complaints-for-amazon-ses-email-senders/))

### Content & identity
- **C1** Every commercial message (all news.* mail, and any tx mail with a sales CTA) MUST include a valid physical postal address: a street address, a USPS PO box or a registered CMRA mailbox. The founder supplies it. Never invent one. ([FTC CAN-SPAM guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business))
- **C2** Commercial mail sent without affirmative consent MUST be labeled as an advertisement. Double-opt-in news.* mail is exempt from the label only; the address and opt-out still apply. ([15 USC 7704(a)(5)](https://www.law.cornell.edu/uscode/text/15/7704))
- **C3** MUST NOT use a subject that misleads about the content or implies a request that never happened. ([15 USC 7704(a)(2)](https://www.law.cornell.edu/uscode/text/15/7704), [Cal. B&P 17529.5](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=17529.5))
- **C4** From, Reply-To and routing MUST truthfully identify Service Ghost. SG mail MUST NOT go out from `onboarding@resend.dev` or any other non-SG domain. ([15 USC 7704(a)(1)](https://www.law.cornell.edu/uscode/text/15/7704))
- **C5** MUST link Privacy (`/privacy`) and Terms (`/terms`) in every email. ([SES success metrics](https://docs.aws.amazon.com/ses/latest/dg/success-metrics.html))
- **C6** MUST NOT use URL shorteners or link to blocklisted domains. Test every link before sending. ([SES success metrics](https://docs.aws.amazon.com/ses/latest/dg/success-metrics.html))
- **C7** MUST NOT attach blocked file types. Prefer links to attachments, and keep each message under 40 MB after encoding. ([SES attachments](https://docs.aws.amazon.com/ses/latest/dg/attachments.html), [SES quotas](https://docs.aws.amazon.com/ses/latest/dg/quotas.html))
- **C8** MUST keep Easy DKIM, SPF through the custom MAIL FROM, and DMARC at `p=none` or stricter, all aligned with the From domain. ([Google sender guidelines](https://support.google.com/a/answer/81126), [Yahoo best practices](https://senders.yahooinc.com/best-practices/), [SES DMARC](https://docs.aws.amazon.com/ses/latest/dg/send-email-authentication-dmarc.html))
- **C9** Bounce and complaint feedback MUST reach a mailbox that receives mail, or be fully covered by SNS. A feedback address that cannot receive mail is one of the suspension grounds in Service Terms 15.4. ([AWS Service Terms 15.4](https://aws.amazon.com/service-terms/), [SES notifications](https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity-using-notifications-email.html))
- **C10** Recipients in Canada, the UK or the EU MUST get the elements their law requires:
  - Canada: CASL identification, contact details and unsubscribe
  - UK sole traders: PECR consent
  - EU/UK: the GDPR Art. 21 right-to-object notice by the first message

  If a recipient's country is unknown, do not send them commercial mail. ([CASL](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-2.html), [ICO PECR](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/electronic-mail-marketing/), [GDPR Art. 21](https://gdpr-info.eu/art-21-gdpr/))

### Volume & caps
- **V1** MUST enforce an app-side cap of **50 sends per day** for service-ghost, tx and news combined (AGENT-SEND-CONTRACT). Public-form sends get their own budget inside that cap. ([SES listbombing notice](https://docs.aws.amazon.com/ses/latest/dg/reputationdashboardmessages.html))
  - *Design decision 2026-09-25 (fix pass, for the founder to confirm):* nothing the public can trigger may use up the cap for everyone else. Internal staff alerts (one per new lead from any public form) count toward the 50 but have their own budget of 15 per day; an alert over it goes to the K3-a fallback. Magic-link sign-in links go only to invited members and are exempt from the brand and per-recipient-domain caps, limited instead to one per member per minute, so nobody can lock an operator out.
- **V2** MUST raise volume gradually, with no sudden spikes. ([SES sending quotas](https://docs.aws.amazon.com/ses/latest/dg/manage-sending-quotas.html))
- **V3** MUST stay within the live SES quota of 50,000 per 24 hours and 14 per second. SES rejects sends over quota. ([SES sending quotas](https://docs.aws.amazon.com/ses/latest/dg/manage-sending-quotas.html))
- **V4** MUST test only against the mailbox simulator: `success@`, `bounce@`, `ooto@`, `complaint@` and `suppressionlist@simulator.amazonses.com`. Never test with real or made-up inboxes. ([SES simulator](https://docs.aws.amazon.com/ses/latest/dg/send-an-email-from-console.html))
- **V5** MUST stay on shared IPs at SG's volume. ([SES dedicated IPs](https://docs.aws.amazon.com/ses/latest/dg/dedicated-ip.html))
- **V6** MUST have a kill switch: one env flag stops every SES send. A critical alarm auto-pauses `sg-news`, then `sg-tx`. ([SES auto-pause pattern](https://docs.aws.amazon.com/ses/latest/dg/monitoring-sender-reputation-pausing.html))
- **V7** MUST assume the Gmail and Yahoo bulk-sender rules already apply. Gmail counts tx.* and news.* together under serviceghostmail.com, and bulk-sender status never expires. ([Google bulk-sender rules](https://support.google.com/a/answer/14229414))

### Credentials & isolation
- **K1** MUST NOT use root credentials. The production identity MUST be limited to `ses:SendEmail` on the two SG identities, `sg-tx`/`sg-news` and the `service-ghost` tenant. ([IAM best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html))
- **K2** SHOULD replace the static AWS keys in Vercel with temporary credentials (Vercel OIDC to an IAM role). Until then, rotate the keys and never print, log or commit them. ([SES compromised-credentials notice](https://docs.aws.amazon.com/ses/latest/dg/reputationdashboardmessages.html), [IAM best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html))
- **K3** MUST NOT dual-send (founder §7.5, AGENT-SEND-CONTRACT):
  - no fallback to Resend or any other provider for mail that SES would send
  - no other provider may send from `*.serviceghostmail.com`
  - if SES returns an error, including `SendingPausedException`, the mail is not sent

  ([SES enforcement FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html))
- **K3-a** (exception to K3, design decision 2026-09-25) Internal staff alerts only (campaign `sg-internal-alerts`, stream `internal`) MAY fall back to Resend when SES or the guard refuses or errors, so a new lead is never lost. The fallback:
  - sends only to an address in the `LEAD_NOTIFY_EMAIL` staff allowlist, never to a lead, prospect or owner
  - never sends from a `*.serviceghostmail.com` address (it uses `RESEND_FROM`)
  - lives in one module, `lib/email/staff-fallback.ts`, the only file allowed to call Resend
  - never runs when SES may already have the alert (an uncertain outcome) or when the same lead was alerted within 24 hours (`object_cooldown`): a Resend copy could duplicate it
  - puts `[SES refused: <reason>]` at the start of the subject, so an SES outage masked by the fallback still shows in the staff inbox

  Every other send has no fallback of any kind.
- **K4** GHL MUST NOT send Service Ghost email; it is CRM and booking only. No GHL workflow may send on the SG tags `Assessment`, `Contact Form`, `Gold` or `Silver`. SG remains legally liable for mail sent on its behalf. ([FTC CAN-SPAM guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business))
- **K5** Every server action or route that can send mail MUST check auth inside the handler, not rely on `proxy.ts` alone. ([Next.js data security](https://nextjs.org/docs/app/guides/data-security))

---

## 2. Thresholds

### Reputation signals

| Signal | Target | Our warn | Our critical: auto-pause `sg-news` | AWS: under review | AWS: may pause | Source |
|---|---|---|---|---|---|---|
| SES hard-bounce rate (`Reputation.BounceRate`). Counts only hard bounces to non-verified domains; excludes simulator and verified-domain mail. | < 2% | 3% | 5% | ≥ 5% | ≥ 10% | [SES FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html), founder §5 |
| SES complaint rate (`Reputation.ComplaintRate`). Counts only feedback-loop domains, so **excludes Gmail**. | < 0.1% | 0.05% | 0.1% | ≥ 0.1% | ≥ 0.5% | [SES FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html), founder §5 |
| Gmail user-reported spam rate (Postmaster Tools, measured daily) | < 0.10% | any day > 0.10% | never reach 0.30% | n/a: Gmail filters or rejects | At ≥ 0.30%, no mitigation help until 7 consecutive days below | [Google](https://support.google.com/a/answer/14229414) |
| Yahoo/AOL complaint rate | < 0.3% | — | — | n/a | Yahoo filters or rejects | [Yahoo](https://senders.yahooinc.com/best-practices/) |
| Spamtrap hits | 0 | any hit | stop the source list | Manual review. No threshold is published, and verifying a fix takes 3+ weeks. | Immediate pause possible | [SES FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html) |
| Complaints made directly to AWS or a mailbox provider | 0 | any AWS notice | stop and investigate | Not counted in the rate or in SNS | Pause possible if complaints continue 3 weeks with no review request | [SES FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html) |
| Tenant reputation findings (`service-ghost`) | none open | any finding (EventBridge) | — | Standard policy pauses the tenant on high-severity findings. The live policy is **unverified**. | Tenant pause; combined activity still counts toward account reputation | [SES tenants](https://docs.aws.amazon.com/ses/latest/dg/tenants.html) |

AWS recommends CloudWatch alarms at 0.05 bounce and 0.001 complaint ([source](https://docs.aws.amazon.com/ses/latest/dg/reputationdashboard-cloudwatch-alarm.html)). Our warn levels above are stricter. Whether the alarms exist is **unverified** (§7).

### Volumes and time limits

| Item | Limit | Source |
|---|---|---|
| SES daily quota | 50,000 recipients per rolling 24h (live). Short bursts are OK; sustained overage is rejected. | [SES quotas](https://docs.aws.amazon.com/ses/latest/dg/manage-sending-quotas.html) |
| SES max send rate | 14 messages/second (live) | [SES quotas](https://docs.aws.amazon.com/ses/latest/dg/manage-sending-quotas.html) |
| SG soft cap | 50/day for service-ghost, tx+news combined. The branch outbox also caps at 50 per UTC day. | AGENT-SEND-CONTRACT.md |
| Recipients per message | Hard limit 50 across To/CC/BCC; **we send exactly 1** | [SES quotas](https://docs.aws.amazon.com/ses/latest/dg/quotas.html) |
| Message size | 40 MB after encoding (v2/SMTP), 10 MB on v1; max 500 MIME parts | [SES quotas](https://docs.aws.amazon.com/ses/latest/dg/quotas.html) |
| Gmail bulk-sender line | About 5,000/24h to personal Gmail accounts, counted across serviceghostmail.com including tx.* and news.*. The status is permanent. | [Google](https://support.google.com/a/answer/14229414) |
| Microsoft high-volume line | Over 5,000/day to Outlook.com, Hotmail or Live requires SPF, DKIM and DMARC. Failing mail is rejected with `550 5.7.515`. | [Microsoft blog](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730), [MS support](https://support.microsoft.com/en-us/outlook/fix-ndr-error-550-5-7-515-in-outlook-com) |
| Unsubscribe processing | Immediate, and ≤ 2 days (Yahoo requirement; Google recommends 48h). Legal ceilings are 10 business days under both CAN-SPAM and CASL. | [Yahoo](https://senders.yahooinc.com/faqs/), [15 USC 7704](https://www.law.cornell.edu/uscode/text/15/7704), [CASL](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-2.html) |
| Opt-out mechanism lifetime | ≥ 30 days after the send (CAN-SPAM); ≥ 60 days (CASL) | [FTC](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business), [CASL](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-2.html) |
| CASL implied consent | 6 months after an inquiry; 2 years after a purchase | [CASL s.10(10)](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-2.html) |
| SES global suppression | Addresses stay up to 14 days, and sends to them count as bounces | [SES deliverability](https://docs.aws.amazon.com/ses/latest/dg/send-email-concepts-deliverability.html) |
| CAN-SPAM penalty | Up to $53,088 per email. This is the figure on the FTC page and is adjusted for inflation each year. | [FTC](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business) |
| California B&P 17529.5 | $1,000 per email in liquidated damages | [leginfo](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=17529.5) |

---

## 3. Which Service Ghost email goes where

Code references: prod = `083864a`; branch = `codex/business-leak-scorecard` @ `1ae2369`.

| # | Email | Code | Allowed via SES? | Stream, config set, From | Consent required | Required footer / headers |
|---|---|---|---|---|---|---|
| 1 | Assessment/hero form confirmation ("Your Job Leak Scorecard is being prepared") | prod `app/(marketing)/assessment/actions.ts:75,:153` → `lib/leads/notify.ts:91` | **Yes, after P6 hardening** | tx, `sg-tx`, `@tx.serviceghostmail.com`. Today it goes out on the news.* default with no config set. | The form submission, recorded in `leads` with source=assessment | No List-Unsubscribe needed. Add Privacy/Terms links. Keep the Launch Call CTA secondary; if it stays, add the postal address and an opt-out (S7). No submitter text (such as the website) in the subject. |
| 2 | Internal new-lead alert to `LEAD_NOTIFY_EMAIL` | prod `lib/leads/notify.ts:69` (called from 6 form actions) | **Yes** | tx, `sg-tx` | n/a: own staff, with the recipient allowlisted | None. Reply-To set to the lead's address is fine. |
| 3 | Path A "Email scorecard link" to a prospect | prod `app/(dashboard)/dashboard/prospects/[id]/scorecard-actions.ts:132` → `notify.ts:126` | **NO as built.** Yes only once the owner has requested it and given the address, with both recorded. | tx, `sg-tx` | Recorded owner request: `scorecard_requested_at`, `via`, and an owner-provided email | Same as #1, plus the postal address and an opt-out (Launch Call CTA). The subject must not imply a request that never happened. |
| 4 | GHL workflow email set off by SG tag sync | prod `lib/ghl/sync-lead.ts`, `lib/ghl/sync-prospect.ts` | **NO**: GHL never sends SG email (K4) | — | — | — |
| 5 | Business Leak teaser (`kind=teaser`) | branch `lib/assessment/mail.ts`, `workflow.ts:52-54` | **Yes** | tx, `sg-tx`, `@tx.` address other than noreply@ | Assessment request with Turnstile. Confirming the address first is preferred. | Postal address, opt-out and Privacy/Terms, because it carries the Growth Assessment CTA. No free text from the site or submitter. |
| 6 | Reminder double-opt-in confirmation (`kind=consent`) | branch `lib/assessment/mail.ts`, `workflow.ts:54` | **Yes** | tx, `sg-tx` | Reminder checkbox ticked on the form | No promotion. Privacy/Terms links. |
| 7 | Booking reminders day 2 and day 5 (`reminder_2` / `reminder_5`) | branch `lib/assessment/mail.ts`, `repository.ts:148-158` | **Yes, with confirmed double opt-in only** | news, `sg-news`, `@news.` | Double opt-in confirmed through POST `/api/assessment/consent`, and stored | Postal address, body unsubscribe link, `List-Unsubscribe` plus `List-Unsubscribe-Post` (RFC 8058), Privacy/Terms. No ad label needed because consent is affirmative. |
| 8 | Reviewed 30-day plan (`kind=plan`) | branch `lib/assessment/mail.ts`, `repository.ts:382-392` | **Yes** | tx, `sg-tx` | Owner completed the Growth Assessment | Remove the "Book your Growth Assessment" CTA. Privacy/Terms links. |
| 9 | Held-scorecard operator alert | branch `lib/scorecard/send-teaser.ts` (sends via Resend today) | **Yes, internal only.** Move it to the SES guard (K3). | tx, `sg-tx` | n/a: staff | None |
| 10 | New-lead alert, branch version | branch `lib/leads/notify.ts` (sends via Resend today) | Same as #2, through the SES guard | tx, `sg-tx` | n/a | None |
| 11 | Platform magic-link sign-in | branch `lib/platform/auth.ts:35-60` (Resend, `SG_AUTH_EMAIL_FROM`) | **Yes** (transactional). Send through the SES guard, or through Resend from a verified SG domain that is *not* `*.serviceghostmail.com`. | tx, `sg-tx` | An invited member requested the link | None. Keep the existing 3-per-60s rate limit. |
| 12 | Legacy scorecard teaser | branch `lib/scorecard/send-teaser.ts` (disabled stub) | Keep disabled | — | — | — |
| 13 | Crons and webhooks (`/api/recover-stuck-jobs`, `/api/signals/run`, apify/crm webhooks) | prod `vercel.json`, `app/api/*` | They send no email (confirmed by git grep) | — | — | — |
| 14 | Cold first touch or follow-up to a prospect | anywhere | **NO** (§4) | — | — | — |
| 15 | Mail sent for SG clients' businesses | — | **NO**: it stays in GHL (P8) | — | — | — |

---

## 4. Cold outreach

**Not allowed through SES, in any stream, at any volume, under any tenant in account `195458690489`:**
- A first-touch email to a business or person who has not asked Service Ghost for mail. That includes:
  - a one-to-one or operator-clicked email, and a single "personal-looking" email
  - B2B mail
  - mail to a public business address
  - mail to an owner address found by research, Apify, Google Maps, enrichment or agent seeding (for example the Path A prospects seeded today)
- Follow-ups to those people.
- "Your scorecard is ready" sent to someone who never requested a scorecard. That is also a misleading subject (C3).

Why:
- Production access was granted on the acknowledgement that we would "only send email to individuals who've explicitly requested it" ([source](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html)).
- AWS defines unsolicited email as any mail the recipient did not explicitly ask for ([SES FAQ](https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html)).
- No official SES page makes an exception for B2B, 1:1 or low-volume mail.
- The use case on file says recipients opt in through forms and signups.
- CASL's conspicuous-publication exemption does not change any of this for SES.

**Allowed through SES (tx, `sg-tx`) once the person asks:**
- The owner submits the assessment form and types their own address.
- On a call, or in a reply, the owner asks for the scorecard and gives the address. Record `scorecard_requested_at`, `scorecard_requested_via` (`call` or `email_reply`) and `email_source=owner_provided` first, then send. Write the copy as a follow-up the owner asked for ("As promised on our call…").
- Replies to an inquiry the person started.

**Where prospecting goes instead:**
- **Phone.** This is the existing SDR / GHL dial-queue motion (`docs/GHL-DIAL-QUEUE.md`). Phone rules (call-consent laws) are outside the scope of this document.
- **Manual one-to-one email from a real person's mailbox**, never an SES identity and never on `serviceghostmail.com` (Gmail counts every subdomain against that domain; see V7). This document makes **no claim** about what any mailbox provider (Google Workspace, Microsoft 365) or GHL/LeadConnector allows for cold email. Read and record that provider's acceptable-use terms before sending there.
- **The law still applies outside SES:**
  - CAN-SPAM has no B2B exemption. It requires a postal address, an opt-out, an honest subject and an ad label ([FTC](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business)).
  - Canada requires consent ([CASL](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-2.html)).
  - UK sole traders require consent ([ICO](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/electronic-mail-marketing/)).
  - EU/UK: an Art. 14 source notice and an Art. 21 objection notice by the first message ([Art. 14](https://gdpr-info.eu/art-14-gdpr/), [Art. 21](https://gdpr-info.eu/art-21-gdpr/)).
  - Germany requires prior express consent ([UWG §7](https://www.gesetze-im-internet.de/englisch_uwg/englisch_uwg.html)).
  - Never send to harvested or dictionary-generated addresses ([15 USC 7704(b)](https://www.law.cornell.edu/uscode/text/15/7704)).
- **When a prospect replies asking for the scorecard, that reply is a request.** From then on, SES tx is allowed for that person.

---

## 5. Per-send checklist for code (the single `sendEmail()` guard)

Every outbound email passes through one server-only function. It **fails closed**: any failed check returns `{ ok: false, reason }`, it never throws, and there is no fallback provider. Checks run in this order.

1. **Kill switch.** Refuse when `SES_SENDING_DISABLED === 'true'` (V6). The polarity is deliberate: unset means sending stays on, so merging the guard cannot silently stop the live lead alerts. Set it to `true` to stop every SES send; internal staff alerts then use the K3-a fallback.
2. **Campaign.** `campaignId` is in the code mirror of `campaigns/registry.yaml` with `status: active`. The stream comes from the campaign, not from the caller. A news campaign requires `double_opt_in: true` (F5, S2).
3. **Recipient.**
   - Exactly one address, trimmed and lowercased.
   - Valid syntax.
   - Not a role address: postmaster, abuse, noc, hostmaster, webmaster or security.
   - Not a disposable domain.
   - The domain had MX when collected.

   (F6, P7) The public forms run the same checks when they collect the address (`lib/intake/address.ts`): no MX is refused on the form, and a failed MX lookup sends the request to review instead of mailing it.
4. **Consent** (P1, P2, P5, S6), by stream:
   - `internal`: the recipient is in the staff allowlist (`LEAD_NOTIFY_EMAIL`).
   - `tx`: a request record exists that the recipient created (leads row, assessment case, or owner-requested prospect with `email_source` of `owner_provided` or `assessment_form`).
   - `news`: `doi_confirmed_at` is set.
   - A prospect row with no request record is always refused.
   - The legacy form's request record needs its consent evidence (P4): the intake attempt tied to the lead, with the form's request-wording version and the keyed IP hash (`intake_attempts.object_id`, migration 0007). The durable intake records the same on its `requested` event.
   - **Country (C10).** A commercial message kind also needs the country recorded with the recipient's own request to be `US` (`assessment_cases.country`, asked on the durable form). Unknown, Canada or elsewhere is refused as `recipient_country_not_us`. Senders pick the non-commercial variant for them: the teaser without its booking CTA (`teaser_basic`) and the legacy confirmation without its Launch Call CTA. The legacy forms ask no country, so their confirmation is always transactional; Canada needs the CASL elements verified before it is added.
5. **Suppression.** The app suppression table (bounce, complaint, "stop all" unsubscribe, operator, plus synced SES entries) has no row for this address (U6–U8). News mail also checks the marketing-only opt-outs (`email_marketing_opt_outs`): "only stop reminders" and RFC 8058 one-click never block mail the person asked for (the scorecard, the plan, a sign-in link).
6. **Caps.**
   - Brand total for today is under 50 (V1). Staff alerts have their own budget of 15 inside it; sign-in links are outside it and the per-domain cap, with a one-per-member-per-minute cooldown instead.
   - The per-form budget is not exhausted.
   - Per-recipient dedupe: at most one form confirmation per email per 24h.
   - Per-recipient-domain daily cap (P6).
   - At collection, before any of this: per-IP, per-registrable-domain and 24-hour per-recipient limits on the public forms (`lib/intake/limits.ts`, P6, P19).
7. **Content.**
   - Only template-owned subjects; no submitter free text (C3, P6).
   - No shortened links (C6).
   - No attachments, or only allowed types (C7).
   - Privacy/Terms links present (C5).
   - Commercial or dual-purpose mail: postal address and opt-out present (C1, U4, S7). Unset `SG_SENDER_POSTAL_ADDRESS` refuses it as `postal_address_missing`.
   - news: body unsubscribe link, plus both RFC 8058 headers with an opaque token (U1).
8. **Build.** Exactly this shape (F1–F6):
   ```ts
   new SendEmailCommand({
     TenantName: 'service-ghost',
     ConfigurationSetName: stream === 'news' ? 'sg-news' : 'sg-tx', // internal alerts use sg-tx
     FromEmailAddress: `Service Ghost <${localPart}@${stream === 'news' ? 'news' : 'tx'}.serviceghostmail.com>`, // localPart: founder decision, not "noreply"
     ReplyToAddresses: [env.SES_REPLY_TO], // must be a mailbox proven to receive mail
     Destination: { ToAddresses: [to] },
     EmailTags: [
       { Name: 'campaign_id', Value: campaignId },
       { Name: 'brand', Value: 'service-ghost' },
       { Name: 'stream', Value: stream },
       // plus lead_id / case_id / outbox_id
     ],
     Content: { Simple: { Subject, Body: { Html, Text }, Headers: stream === 'news' ? unsubscribeHeaders : undefined } },
   })
   ```
9. **Send.** SESv2 in `us-west-2` with `maxAttempts: 1`. If the outcome is uncertain, do not retry; reconcile from events first. **No Resend or other fallback on any error** (K3).
10. **Record.** Persist `message_id`, a keyed hash of the recipient (HMAC-SHA256 under `SG_EMAIL_HASH_SECRET`; never rotate it, or every suppression stops matching), `campaign_id`, `stream`, the object id and `sent_at`. Never log full addresses (F7). Production without the secret refuses every send as `email_hash_unavailable`.
11. **Events.** A consumer on the SNS topics (bounce, complaint and delivery, subscribed through SQS) writes to the suppression table, matching events by `message_id` (U6, U7).
    - The SNS subscriptions filter the message body on `mail.tags.brand = service-ghost`, so other brands' events never reach the queue (`infrastructure/assessment/email-events.json`).
    - The consumer acknowledges and ignores anything that is not a Service Ghost event, so it never dead-letters: other brands, plain text, subscription notices. Only a malformed Service Ghost event stays for retry and the dead-letter queue (P6).
    - Assessment mail is dispatched only after every Service Ghost event read in that sweep was applied, the queue read empty or the drain caught up to messages under two minutes old, and the dead-letter queue is empty (P7).
    - The queue is drained only by production (`VERCEL_ENV=production`, P8).
    - The runtime identity for SES and SQS is the OIDC role in `infrastructure/assessment/runtime-role.json` (K2).
12. **CI gate.** A test fails if `SendEmailCommand` (or any SES client import) appears outside `lib/email/ses.ts`, if `api.resend.com` / the Resend SDK appears outside the K3-a fallback module `lib/email/staff-fallback.ts`, if any email provider is required or dynamically imported, if code calls an SES endpoint directly, or if any module other than the guard and Path A (`lib/leads/notify.ts`) imports the transport for its values (F8). The rules themselves are tested against those injected cases.

---

## 6. Violations found today

Severity: Critical = can trigger AWS review or pause, or breaks the approved use case. High = legal exposure or no protection on a live path. Medium = must fix before launch or merge. Low = hygiene. Critical and live items come first.

| # | Where | File | Rule | Severity | Live now? | Fix |
|---|---|---|---|---|---|---|
| 1 | prod | `app/(dashboard)/dashboard/prospects/[id]/scorecard-actions.ts:132` → `lib/leads/notify.ts:126`, `lib/email/templates.ts:101` | P1, P2, P9, S6, C1–C3 | **Critical** | **Armed.** One click sends to any prospect that has an email and a scorecard. It has not fired in the last 24h. Whether the seeded rows have emails is unverified. **Founder decision 2026-09-25: the button stays enabled. The founder accepts the risk and will not click it for prospects who have not requested their scorecard.** Agents must not disable it without asking. | Recommended: turn it off with a `PATH_A_EMAIL_ENABLED=false` flag, or remove the button. Then send only when a recorded owner request exists (§4). Send tx from `sg-tx`, with the §3 row-3 footer. The `/api/ops/path-a-seed` endpoint exists only on the unmerged branch `cursor/ops-path-a-seed-841b` (production returns 404). Do not merge it with an email field. |
| 2 | prod | `lib/email/ses.ts:51`, plus the identity configuration | F2, C9 | **Critical** | **Yes, every send.** There is no config set, so no SNS events. Email feedback forwarding goes to `scorecards@news.serviceghostmail.com`, which has no MX. | Pass `ConfigurationSetName` in code. Founder: set `sg-tx` and `sg-news` as the identities' default config sets, and add a mailbox that receives mail (or identity SNS) before turning forwarding off. |
| 3 | prod | `app/(marketing)/assessment/actions.ts:75,:153`, `lib/email/templates.ts:21` | P6, P7 | High | Yes | The form mails any typed address. Protection is a honeypot only. The submitted website appears in the subject. Stopgap: an `ASSESSMENT_CONFIRMATION_ENABLED` flag defaulting off, or a Vercel WAF rate limit. Durable fix: Turnstile, per-IP/per-email/per-domain limits, 24h dedupe, generic greeting, and an MX check. |
| 4 | prod | `lib/leads/notify.ts:16-63`, `lib/env.ts:92` | K3, C4 | High | Yes, on any SES error other than a sandbox rejection (including `SendingPausedException`) | Remove the Resend fallback. It would send around an SES pause from `onboarding@resend.dev`. Resend itself returns 403 for third-party recipients on that domain ([Resend](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)). |
| 5 | prod | `lib/email/ses.ts:51` | F1, F5, U8 | High | Yes | No `TenantName` and no `EmailTags`: sends are not tenant-isolated, suppressions go only to the account list, and there is no campaign correlation. Route all sends through the §5 guard. |
| 6 | prod | `lib/env.ts:83` (default `scorecards@news.serviceghostmail.com`) | S1, S3, S4 | Medium | Unverified: the value of prod `SES_FROM_EMAIL` was not read | Set the default and the prod value to a tx.* address. Make the confirmation's Launch Call CTA a secondary text link. |
| 7 | prod | `lib/leads/notify.ts:108`, `lib/email/templates.ts:75,:177` | F4 | Medium | Yes | Copy says "Just reply to this email", but there is no Reply-To and the From cannot receive mail. Remove that line until the Reply-To mailbox works. Add a single `SES_REPLY_TO` default. |
| 8 | prod | `lib/leads/notify.ts:20` | F7 | Medium | Yes | The MessageId is only written to console.log, together with full addresses. Persist it to an `email_sends` table and log ids only. |
| 9 | prod | `lib/email/templates.ts:14-95` | C1, C5, S7 | Medium | Yes | The dual-purpose confirmation has no postal address, opt-out or Privacy/Terms links. Add them, or drop the sales CTA. |
| 10 | prod | `app/(dashboard)/dashboard/prospects/[id]/scorecard-actions.ts:132` | K5 | Medium | Yes | No auth check inside the action; it relies on `proxy.ts` alone. Also no idempotency or cooldown. Add `requireAuth()`, uuid validation, and refuse a resend when status is `delivered`. |
| 11 | prod | Vercel env `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` | K1, K2 | Medium | Yes | Static keys. Which IAM user owns them, and its scope, is unverified. Founder: check IAM "last used", confirm send-only scope, then move to OIDC. |
| 12 | prod | `lib/ghl/sync-lead.ts:18-58`, `lib/ghl/sync-prospect.ts:20-60` | K4 | High if a workflow sends | Unverified. Depends on `GHL_SYNC_ENABLED` and the GHL workflows. | Founder: audit GHL workflows on the SG tags. None may send email. |
| 13 | prod | `lib/email/ses.ts:55` (`to: string[]`) | F6 | Low | Yes (every current caller passes one address) | Change the type to a single `to: string`. |
| 14 | branch (merge) | `app/(marketing)/assessment/actions.ts:23`, `lib/leads/notify.ts`, `scorecard-actions.ts:160` | P1, F1, F2, P6 | High | No. Becomes live if merge conflicts are resolved toward main. | Resolve the form files to the branch versions. Delete `sendScorecardReadyEmail` and `sendScorecardConfirmation`. Route through the branch builder. Renumber the colliding `0000` migrations. |
| 15 | branch | `lib/assessment/templates.ts:32-33` | C1, C5 | Medium | No | Reminders (news) have no postal address and no Privacy/Terms links. Add a required `SG_SENDER_POSTAL_ADDRESS`; the builder throws if it is missing. Add tests. |
| 16 | branch | `app/api/assessment/unsubscribe/route.ts:7` | U2, U3 | Medium | No | Rejects multipart one-click POSTs with 403, and returns 405 on GET. Parse both content types. Make GET a no-op that goes to the confirm page. Check DKIM `h=` on a seed send. |
| 17 | branch | `lib/assessment/mail.ts:25` | F4 | Medium | No | The default Reply-To `hello@serviceghost.ai` has no MX, yet copy says "reply to stop". Fail closed when `SG_ASSESSMENT_REPLY_TO` is unset. Remove "reply" wording until a real reply has been received. Correct `CONFIGURATION.md:44`. |
| 18 | branch | `lib/assessment/mail.ts:32` | F3, C9 | Medium | No | The `noreply@` From cannot receive, and feedback forwarding points at it. Make the From configurable (not noreply). Give tx.* and news.* an MX, or use identity SNS. |
| 19 | branch | `lib/assessment/templates.ts:30`, `workflow.ts:53-54` | P6 | Medium | No | Emails include free text from the submitter or site, and the teaser is queued before the address is confirmed. Use fixed rubric labels only, an address confirmation first, caps per registrable domain, and per-IP limits. |
| 20 | branch | `lib/assessment/repository.ts:29` | P7 | Medium | No | No MX, role-address or disposable-domain checks at intake. Add `resolveMx`, the P7 blocklist and a disposable-domain list. SES Email Validation is optional. |
| 21 | branch | `lib/assessment/events.ts` | U6, U7 | Medium (launch blocker) | No | Expects an SQS queue subscribed to the 3 SNS topics, and that queue does not exist. Founder: create it with a policy that accepts only those 3 topic ARNs. |
| 22 | branch | `lib/assessment/workflow.ts:114` | U8 | Low | No | The suppression check only sees this campaign's events. Add a shared suppression table, and import SG entries from the account list into the tenant list. |
| 23 | branch | `lib/scorecard/send-teaser.ts:26-56`, `lib/leads/notify.ts`, `lib/platform/auth.ts:35-60` | K3, C4 | Low | No | Internal alerts and magic links go through Resend (default `onboarding@resend.dev`). Move them to the §5 guard. |
| 24 | branch | `lib/assessment/templates.ts:24` | S4 | Low | No | The plan email still says "Book your free Growth Assessment" after the assessment has happened. Remove it. |
| 25 | both | Vercel env `SCORECARD_AUTO_SEND` | P1 | Low | No: nothing on main reads it, but the branch `lib/scorecard/run.ts` does | Confirm the value is `false` before merging. |


### Status in code on `feat/business-leak-funnel` (not merged, not deployed)

The table above describes production and the branch as they were audited. This branch changes the code as follows; production is unchanged until it merges. Founder-only items (live AWS, Vercel, DNS and GHL settings) are untouched.

| # | Status in this branch |
|---|---|
| 1 | **Founder decision kept.** The button stays enabled and sends to the same prospects with the same content. It uses the transport (tenant, `sg-tx`, tx From, tags `campaign_id=sg-path-a-ready`, `prospect_id`), with no Resend fallback, an in-handler session check (all three scorecard actions now check it), the allowed resend cooldown of one send per prospect per 24 hours, and a record in `email_sends`. The earlier refusal once a scorecard was `delivered` is removed: it had no time limit and went beyond the allowed cooldown. A long or multi-line prospect name no longer breaks the subject. **Awaiting the founder's ruling:** three refusals beyond "auth check + cooldown" are kept because law or AWS requires them: addresses that bounced, complained or opted out in any way, including a reminders-only or one-click opt-out (Path A is commercial; CAN-SPAM 15 USC 7704(a)(4), U5–U7); the P7 role addresses; and the 50/day brand cap (V1). If the founder says no, `lib/leads/notify.ts` says exactly what to remove. Path A also skips C10 (no country is known for a prospect), which is part of the risk the founder accepted. The postal address, opt-out and Privacy/Terms links (C1, C5, U4) and the "just reply" line (F4) are still missing, because changing the content needs the founder. |
| 2 | Code part fixed: every send passes `ConfigurationSetName`. The identity defaults and the feedback mailbox remain founder items (§7 rows 1, 2). |
| 3 | Subject fixed (no submitted text anywhere in the email). The guard adds an MX check, per-recipient (1 per 24 hours), per-domain and daily campaign caps. At collection, both public forms now check syntax, role addresses, disposable domains and MX, and apply a per-IP cap (IP trusted only from Vercel's headers, stored only as a keyed hash), a per-registrable-domain cap and, on the legacy form, a 24-hour per-recipient dedupe (`lib/intake`, migrations 0006 and 0007). An IP already over its cap is answered before any MX lookup, and a domain without MX counts toward the IP cap. Over a cap the lead is still saved, with no email and no CRM sync. The contact, waitlist, redesign and roof-estimate forms use the same caps before their staff alert. **Turnstile (P6):** the legacy page and hero forms render it, and the owner confirmation is sent only after a passed challenge. Until the founder sets the Turnstile keys and `SG_ASSESSMENT_PUBLIC_ORIGIN` (runbook §2 item 5), no owner confirmation is sent (fail closed); leads, staff alerts and the CRM sync are unchanged. If the founder prefers confirmations without Turnstile, record that here as an accepted P6 exception. A recommended Vercel WAF rule is documented in `docs/assessment/CONFIGURATION.md`, not configured. |
| 4, 5, 8, 13, 22, 23 | Fixed. |
| 6 | Fixed: `SES_FROM_EMAIL` is gone; the legacy confirmation goes from the tx identity. |
| 7, 9, 24 | Fixed for the confirmation and the assessment email: no reply wording, Privacy/Terms links on every email, no booking CTA in the plan. The confirmation carries its Launch Call CTA (one secondary link below the requested content) only when `SG_SENDER_POSTAL_ADDRESS` and `SG_EMAIL_LINK_SECRET` (the stop-all link) are both set, and then includes the postal address and the stop-all link; otherwise it is purely transactional. The Reply-To comes from `SES_REPLY_TO` only, and the private pages invite a reply only while it is set (P9). |
| 10 | Fixed (see row 1). |
| 15, 17, 18 | Fixed in code: commercial mail (teaser, reminders, the confirmation with its CTA) is refused as `postal_address_missing` without `SG_SENDER_POSTAL_ADDRESS`; assessment mail is refused without `SES_REPLY_TO`, and the production intake stays closed until both are set; the From local part is configurable and never noreply. The MX records for the sending domains remain founder items. |
| 19 | Fixed: no submitted or collected free text, fixed rubric labels only; the score counts only the assessed checks ("70 of 80 points on the 8 of 10 checks assessed"), with a /100 total only when every check was assessed (D6). An address whose MX lookup failed at intake is held for review. Confirming the address (a click) before the teaser is **not** added. |
| 20 | Fixed: checked at intake and again at send time (syntax, role, disposable, MX). |
| 14 | Addressed differently: `sendScorecardConfirmation` stays for the legacy form but goes through the guard, the durable intake never calls it (B7), and `sendScorecardReadyEmail` stays under the founder decision. |
| 16 | Fixed in code: both unsubscribe endpoints accept the one-click POST as multipart/form-data or x-www-form-urlencoded with no cookie, auth or Origin, answer 200 (never a redirect), and a GET changes nothing and opens the preference page. Scopes: one-click and "only stop reminders" stop marketing (news) only, so the requested teaser and plan still go (R1); "stop all" blocks everything but sign-in links; bounces and complaints block everything. The DKIM `h=` check on a delivered message (U3) remains a founder item before reminders. |
| 11, 14 | **Founder gate before merge** (runbook §2 item 5): the branch always sends with `ConfigurationSetName` `sg-tx`, `TenantName` and a `tx.serviceghostmail.com` From, where main sent from `SES_FROM_EMAIL` with no configuration set. Confirm in IAM that the production key (or role) may `ses:SendEmail` on `identity/tx.serviceghostmail.com` and `configuration-set/sg-tx` (and `sg-news`), with no `ses:FromAddress` condition pinned to the old address. Otherwise every owner confirmation and Path A send fails as `ses_rejected` while staff alerts keep arriving through K3-a (now marked "[SES refused: …]"). Without a role, the code passes the static key pair explicitly and never a stray `AWS_SESSION_TOKEN`, as main did. |
| 11 | Prepared, not deployed: `infrastructure/assessment/runtime-role.json` creates the Vercel OIDC provider and a role only project `serviceghost` in production can assume, limited to `ses:SendEmail` as tenant `service-ghost` from the two sending domains and configuration sets, plus the event queue (steps in `infrastructure/assessment/README.md`). The code already uses it when `AWS_ROLE_ARN` is set. The founder deploys it, sets `AWS_ROLE_ARN` on Production only, then retires the static keys. |
| 21 | Prepared, not deployed: `infrastructure/assessment/email-events.json` creates the queue and dead-letter queue, subscribed to the 3 topics with a queue policy for those topic ARNs only and a `brand = service-ghost` filter policy. The consumer ignores other brands' and non-SES messages (P6), gates dispatch on Service Ghost events only (P7), and refuses the queue outside production (P8). |
| 12, 25 | Open: founder items or merge-time checks. |
| C10 | Fixed in code (see §5 step 4): the guard refuses commercial mail unless the recipient's own request recorded the US; the durable form asks where the business is (required; the "Three fields" line now says four) and only a US business may ask for reminders; everyone else gets the scorecard without its CTA. The legacy confirmation stays transactional because the legacy forms ask no country; adding the question there, and Canada (CASL elements), are founder decisions. |
| P4 | Fixed: the legacy form records the attempt with the lead id, the request-wording version and the keyed IP hash in the same transaction as the lead, and the guard requires it; the durable intake records form, wording version, IP hash and country on its `requested` event. |
| Hashes | Fixed in code: recipient, domain and IP hashes are keyed (HMAC-SHA256). **Founder gate before merge:** set `SG_EMAIL_HASH_SECRET` (32+ characters, never rotated); production refuses every send without it. |
| Reply-To | Founder gate before merge: read Production `SES_FROM_EMAIL`. If it receives mail, set `SES_REPLY_TO` to it, so replies to Path A ("Just reply to this email") keep reaching someone. |
| Privacy page | Corrected for PostHog (it receives the requester's email and website), the IP hash and the scorecard-link pages. Two sentences that were already on main are left for the founder: "Scorecard requests: 12 months, then deleted" (no deletion job exists) and "We will not email you about anything you didn't ask for" (Path A can). |

---

## 7. Live configuration gaps

Read-only audit of `us-west-2` as `serviceghost-agent` on 2026-09-25. Every fix below is a write, so **the founder performs it**; agents do not.

| # | Item | Observed | Status | Fix |
|---|---|---|---|---|
| 1 | Default config set on `tx.` / `news.serviceghostmail.com` | None | **Gap** | Set `sg-tx` and `sg-news` as defaults (`PutEmailIdentityConfigurationSetAttributes`). This is a backstop; code must still pass `TenantName` and `ConfigurationSetName`. |
| 2 | Email feedback forwarding | On for both identities. No ReturnPath or feedback address is set. tx.*, news.* and the apex have no MX. | **Gap** (Service Terms 15.4) | Add an inbound MX or identity SNS topics for tx.* and news.*. Turn forwarding off only after every path applies a config set and a `bounce@simulator` test shows up in SNS. |
| 3 | Reply-To domain `serviceghost.ai` | No MX; the A record points at Vercel. `hello@` cannot receive mail. | **Gap** | Cloudflare Email Routing (MX records, forward to a monitored inbox). Merge its SPF include into the single apex SPF record. Send a real test reply before relying on it. |
| 4 | Automated bounce/complaint consumer | The only subscriptions on the 3 SNS topics are email. No SQS or HTTPS subscriber. | **Gap** | Create the SQS queue, subscribe it to all 3 topics, and wire it to the app suppression table. |
| 5 | Use case on file compared with reality | The case lists serviceghost.co, not .ai. WebsiteURL is coolestcompanyever.com. | **Gap** (documentation) | Keep sending inside the quoted use case. Be ready to explain that .co and .ai are the same brand. Correct `PRODUCTION-APPEAL.md`, `COMPLIANCE-GUARDRAILS.md` §3/§9, `INVENTORY.md` and `SEND-CHEATSHEET.md`. |
| 6 | Postal address for commercial mail | No SG template has one | **Gap** (founder decision) | Supply a real street address, USPS PO box or registered CMRA mailbox. Do not invent one. |
| 7 | DMARC reporting | `_dmarc.serviceghostmail.com` = `p=none`, with no `rua`. The `serviceghost.ai` `rua` points to `app.serviceghost.ai`, which has no MX. The apex SPF still has `include:mailgun.org`. | Low | Add a `rua=` address that receives mail. Remove the Mailgun include if nothing sends through Mailgun. |
| 8 | Event types published | BOUNCE, COMPLAINT and DELIVERY only | Low | Add REJECT and DELIVERY_DELAY. |
| 9 | Google Postmaster Tools for serviceghostmail.com | Not checked | Unknown | Verify it with DNS TXT and watch the spam rate (U9). |
| 10 | Tenant reputation policy | `ses:GetReputationEntity` returned AccessDenied. Standard is the documented default. | Unknown | Grant read-only access or check the console. |
| 11 | CloudWatch alarms on BounceRate / ComplaintRate, and SNS topic `ses-reputation-alarms` | AccessDenied | Unknown | Grant `cloudwatch:DescribeAlarms` and `sns:GetTopicAttributes`. Create the §2 alarms if they don't exist. |
| 12 | EventBridge rules (tenant pause / reputation findings) | AccessDenied | Unknown | Grant `events:ListRules`. Add rules on "Sending Status Disabled" and "Advisor Recommendation Status Open". |
| 13 | Reputation findings, suppression list contents, contact lists, send history | AccessDenied on `ListRecommendations`, `ListSuppressedDestinations`, `ListContactLists` and `GetSendStatistics` | Unknown | Grant those read permissions. |
| 14 | IAM identity behind the prod keys | AccessDenied on IAM reads | Unknown | Founder checks IAM access-key "last used" (last 4 characters only) and scope (K1). |
| 15 | WHOIS for serviceghostmail.com | Not checked | Unknown | Keep it accurate ([SES best practices](https://docs.aws.amazon.com/ses/latest/dg/tips-and-best-practices.html)). |
| 16 | VDM | Off | Optional | Not required for compliance. |

**Correct as of 2026-09-25:**
- Account: ProductionAccessEnabled=true, GRANTED, HEALTHY. Account suppression covers BOUNCE and COMPLAINT.
- Tenant `service-ghost`: ENABLED, with TENANT-scope suppression (BOUNCE and COMPLAINT). Associated with `sg-tx`, `sg-news` and both identities.
- Identities: both verified. Easy DKIM RSA-2048 is SUCCESS, and MAIL FROM `mf.tx.` / `mf.news.` is SUCCESS with SPF `include:amazonses.com`.
- DMARC `p=none` is inherited by the subdomains.
- `sg-tx` and `sg-news` publish BOUNCE, COMPLAINT and DELIVERY to SNS, with ReputationMetricsEnabled=true.
- All 3 SNS email subscriptions are confirmed.

---

## Sources

**AWS: contract and policy**
- https://aws.amazon.com/aup/
- https://aws.amazon.com/service-terms/ (§1.2, §1.5, §15.3, §15.4, §15.6; page "Last Updated: September 15, 2026")

**AWS: SES Developer Guide and API**
- https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html (acknowledgement quote re-verified 2026-09-25)
- https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html
- https://docs.aws.amazon.com/ses/latest/dg/success-metrics.html
- https://docs.aws.amazon.com/ses/latest/dg/tips-and-best-practices.html
- https://docs.aws.amazon.com/ses/latest/dg/reputationdashboardmessages.html
- https://docs.aws.amazon.com/ses/latest/dg/reputationdashboard-cloudwatch-alarm.html
- https://docs.aws.amazon.com/ses/latest/dg/monitoring-sender-reputation-pausing.html
- https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity-using-notifications-email.html
- https://docs.aws.amazon.com/ses/latest/dg/tenants.html
- https://docs.aws.amazon.com/ses/latest/dg/sending-email-suppression-list.html
- https://docs.aws.amazon.com/ses/latest/dg/sending-email-suppression-list-tenant-level.html
- https://docs.aws.amazon.com/ses/latest/dg/send-email-concepts-deliverability.html
- https://docs.aws.amazon.com/ses/latest/dg/sending-email-subscription-management.html
- https://docs.aws.amazon.com/ses/latest/dg/manage-sending-quotas.html
- https://docs.aws.amazon.com/ses/latest/dg/quotas.html
- https://docs.aws.amazon.com/ses/latest/dg/attachments.html
- https://docs.aws.amazon.com/ses/latest/dg/email-validation.html
- https://docs.aws.amazon.com/ses/latest/dg/send-an-email-from-console.html
- https://docs.aws.amazon.com/ses/latest/dg/dedicated-ip.html
- https://docs.aws.amazon.com/ses/latest/dg/sending-authorization-delegate-sender-tasks.html
- https://docs.aws.amazon.com/ses/latest/dg/send-email-authentication-dmarc.html
- https://docs.aws.amazon.com/ses/latest/dg/mail-from.html
- https://docs.aws.amazon.com/ses/latest/dg/managing-configuration-sets.html
- https://docs.aws.amazon.com/ses/latest/dg/vdm.html
- https://docs.aws.amazon.com/ses/latest/APIReference-V2/API_EventDestination.html
- https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html

**AWS: blogs**
- https://aws.amazon.com/blogs/messaging-and-targeting/navigate-bulk-sender-requirements-with-amazon-ses/
- https://aws.amazon.com/blogs/messaging-and-targeting/an-overview-of-bulk-sender-changes-at-yahoo-gmail/
- https://aws.amazon.com/blogs/messaging-and-targeting/understanding-google-postmaster-tools-spam-complaints-for-amazon-ses-email-senders/
- https://aws.amazon.com/blogs/messaging-and-targeting/using-one-click-unsubscribe-with-amazon-ses/

**Mailbox providers**
- https://support.google.com/a/answer/81126
- https://support.google.com/a/answer/14229414
- https://senders.yahooinc.com/best-practices/
- https://senders.yahooinc.com/faqs/
- https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730 (the post is internally inconsistent about junk-folder vs reject; the support article below confirms rejection)
- https://support.microsoft.com/en-us/outlook/fix-ndr-error-550-5-7-515-in-outlook-com

**Standards**
- https://www.rfc-editor.org/rfc/rfc8058.html
- https://www.rfc-editor.org/rfc/rfc5321#section-5.1

**Law** (this is a compliance reference, not legal advice)
- https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business
- https://www.law.cornell.edu/uscode/text/15/7702
- https://www.law.cornell.edu/uscode/text/15/7704
- https://www.law.cornell.edu/uscode/text/15/7707
- https://www.law.cornell.edu/cfr/text/16/316.3
- https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=17529.5
- https://laws-lois.justice.gc.ca/eng/acts/E-1.6/page-2.html
- https://laws-lois.justice.gc.ca/eng/regulations/SOR-2013-221/page-1.html
- https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/electronic-mail-marketing/ (the ICO is revising this for the Data (Use and Access) Act 2025; the new fine levels are **unverified**)
- https://gdpr-info.eu/art-14-gdpr/
- https://gdpr-info.eu/art-21-gdpr/
- https://www.gesetze-im-internet.de/englisch_uwg/englisch_uwg.html

**Other**
- https://nextjs.org/docs/app/guides/data-security
- https://resend.com/docs/knowledge-base/403-error-resend-dev-domain

**Founder rulebook (baseline, local)**
- `/Users/coolestcompanyever/Projects/01-Active/marketing-plans/ses-migration/COMPLIANCE-GUARDRAILS.md`
- `/Users/coolestcompanyever/Projects/01-Active/marketing-plans/ses-migration/AGENT-SEND-CONTRACT.md`
- `/Users/coolestcompanyever/Projects/01-Active/marketing-plans/ses-migration/SEND-CHEATSHEET.md`
- `/Users/coolestcompanyever/Projects/01-Active/marketing-plans/ses-migration/INVENTORY.md`
- `/Users/coolestcompanyever/Projects/01-Active/marketing-plans/ses-migration/campaigns/registry.yaml`
- `/Users/coolestcompanyever/Projects/01-Active/marketing-plans/ses-migration/PRODUCTION-APPEAL.md`