---
source: https://help.gohighlevel.com/support/solutions/articles/155000007245-save-whatsapp-media-to-contact-documents-add-to-documents-
scraped_at: 2026-08-16T09:42:56Z
---

All

Articles


Recent Searches

Clear all

No recent searches

Popular Articles

* * *

Articles

[View all](https://help.gohighlevel.com/support/search/solutions)

* * *

Topics

[View all](https://help.gohighlevel.com/support/search/topics)

* * *

Tickets

[View all](https://help.gohighlevel.com/support/search/tickets)

![no results](https://help.gohighlevel.com/assets/cdn/portal/images/no-results.png)

Sorry! nothing found for

# Save WhatsApp Media to Contact Documents ("Add to Documents")

Modified on: Thu, 16 Jul, 2026 at 6:56 AM

# How to Migrate Your Existing WhatsApp Account to WhatsApp Cloud API

If you're using CRM and want to connect your existing WhatsApp business number to WhatsApp Cloud API, you first need to migrate that number. This is a required step — you can't simply add a number that's already registered on WhatsApp (personal or business app) to the Cloud API without disconnecting it first.

**Needs validation from Meta documentation:** This guide describes the standard migration path, where the number is fully removed from the WhatsApp or WhatsApp Business app before it can run on the Cloud API. Meta's WhatsApp Coexistence feature now offers an alternative for eligible accounts: it lets the same number run on both the WhatsApp Business App and the Cloud API at once, without deleting the app account, through a separate onboarding flow. If you want to keep using the number on your phone, check whether Coexistence is available in your region and for your number before following the delete-and-migrate steps below.

## Why Migration Is Necessary

When you try to add a phone number that's already active on WhatsApp to the Cloud API (via Meta's Business Manager or CRM's WhatsApp integration), you'll see an error like this:

```
"This number is registered to an existing WhatsApp account. To use this number, disconnect it from the existing account. Then, return to this page and re-enter the number. Note: It may take up to 3 minutes for the number to become available."
```

This happens because WhatsApp doesn't allow a number to be active on two platforms at once through the standard connection path. You need to delete or unlink the number from the standard WhatsApp or WhatsApp Business app before it can be used with the Cloud API inside CRM. In practice, if the number was previously linked to a WhatsApp Business API account through another provider, Meta may require a longer cooldown of several weeks rather than a few minutes before it's eligible again.

## What You'll Lose (and What You Won't)

Before you migrate, keep this in mind:

|     |     |
| --- | --- |
| **Your phone number** stays the same<br>**Your business profile** can be recreated on the Cloud API | **Your chat history** will not transfer — it stays on the old device/app<br>The number will be **temporarily unavailable** (usually up to 3 minutes) during the switch |

## Step-by-Step: How to Migrate Your Number

|     |     |
| --- | --- |
| 1 | Back Up Your Chat History (Optional)<br>If you want to keep a local copy of your conversations before disconnecting:<br>- **WhatsApp:** Go to Settings → Chats → Chat Backup and back up to Google Drive or iCloud.<br>- **WhatsApp Business:** Same path — Settings → Chats → Chat Backup.<br>This is optional since the backup won't transfer to the Cloud API, but it's good practice. |

|     |     |
| --- | --- |
| 2 | Delete Your WhatsApp Account (or Unlink the Number)<br>You need to remove the number from the existing WhatsApp or WhatsApp Business app.<br>On WhatsApp (Personal):<br>1. Open WhatsApp on your phone.<br>2. Go to Settings → Account → Delete Account.<br>3. Select your country code and enter your phone number.<br>4. Tap Delete My Account.<br>On WhatsApp Business App:<br>1. Open WhatsApp Business.<br>2. Go to Settings → Account → Delete Account.<br>3. Enter your number and confirm.<br>This deletes your WhatsApp account tied to that number — not your phone number itself. Your SIM and number are unaffected. |

|     |     |
| --- | --- |
| 3 | Wait Up to 3 Minutes<br>After deleting, Meta's system takes a short time to release the number. Wait 2–3 minutes before proceeding. |

|     |     |
| --- | --- |
| 4 | Add the Number in CRM<br>Now head into CRM and connect your WhatsApp number via the Cloud API:<br>1. In your CRM sub-account, go to Settings → Integrations → WhatsApp.<br>2. Click Connect WhatsApp.<br>3. Follow the Meta Business Manager flow (you'll be asked to log into Facebook and select or create a Meta Business account).<br>4. When prompted to add a phone number, enter the number you just freed up.<br>5. Verify it via OTP (SMS or call).<br>If it still shows the "number is registered" error, wait another 2–3 minutes and try again. |

|     |     |
| --- | --- |
| 5 | Set Up Your WhatsApp Business Profile in CRM<br>Once connected, configure your business profile:<br>- **Business Display Name** — the name customers will see<br>- **Category** — choose the closest match to your business type<br>- **Profile photo and description**<br>This information is managed through Meta's Business Manager but will reflect inside CRM's conversations. |

|     |     |
| --- | --- |
| 6 | Start Automating in CRM<br>With the Cloud API connected, you now unlock the full power of WhatsApp inside CRM:<br>- **Bulk messaging** — send campaigns to your contact lists via WhatsApp<br>- **Workflow automations** — trigger WhatsApp messages based on pipeline stage, form submissions, appointments, and more<br>- **Two-way conversations** — manage replies in the CRM Conversations inbox<br>- **WhatsApp templates** — create and send pre-approved message templates for outbound outreach<br>- **CRM integration** — all WhatsApp activity logs against your contacts automatically |

## Common Issues & Fixes

| Problem | Fix |
| --- | --- |
| "Number is already registered" error | Wait 3–5 minutes after deleting the account and try again |
| OTP not received | Make sure the number can receive SMS or calls; try the call option |
| Number shows as pending in Meta Business Manager | Verify your Meta Business account is approved and your phone number is added correctly |
| WhatsApp messages not showing in CRM | Check that the webhook is properly configured under your CRM WhatsApp settings |

## Final Tips

- Use a dedicated business number for your Cloud API connection — avoid using your personal WhatsApp number.
- If you're managing multiple client sub-accounts in CRM, each sub-account needs its own unique phone number.
- Once on Cloud API through this standard path, you cannot use that number on the regular WhatsApp or WhatsApp Business app simultaneously — unless your account is eligible for Coexistence.

Migrating your number is a one-time step, and once it's done, you have the full flexibility of the WhatsApp Cloud API working seamlessly inside CRM — automations, campaigns, CRM data, and two-way messaging all in one place.

Was this article helpful?

No
Yes


That’s Great!

Thank you for your feedback

Sorry! We couldn't be helpful

Thank you for your feedback

Your e-mail address

\*

Let us know how can we improve this article!\*

Need more information



Difficult to understand



Inaccurate/irrelevant content



Missing/broken link



Select at least one of the reasons


Please give your comments



reCAPTCHA

Recaptcha requires verification.

I'm not a robot

reCAPTCHA

reCAPTCHA

CAPTCHA verification is required.


Cancel


Send


Feedback sent

We appreciate your effort and will try to fix the article

![Article views count](https://help.gohighlevel.com/support/solutions/articles/155000007245-save-whatsapp-media-to-contact-documents-add-to-documents-/hit)