---
source: https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks
scraped_at: 2026-08-16T09:04:08Z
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

# API Center of Excellence \| Python and PHP SDKs

Modified on: Wed, 10 Dec, 2025 at 7:40 AM

Ship integrations faster—no more hand-rolling OAuth flows. The new HighLevel PHP and Python SDKs drop into your stack, handle all token work automatically, and expose every public API with type-safe helpers.

* * *

**TABLE OF CONTENTS**

- [What is the HighLevel PHP & Python SDK?](https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks#What-is-the-HighLevel-PHP-&-Python-SDK?)
- [Key Benefits of HighLevel SDKs](https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks#Key-Benefits-of-HighLevel-SDKs)
- [Supported OAuth 2.0 Workflows](https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks#Supported-OAuth-2.0-Workflows)
- [Database-Agnostic Token Storage](https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks#Database-Agnostic-Token-Storage)
- [SDK Auto-Generation](https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks#SDK-Auto-Generation)
- [Resources](https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks#Resources)
- [Frequently Asked Questions](https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks#Frequently-Asked-Questions)

* * *

## **What is the HighLevel PHP & Python SDK?**

HighLevel’s officially supported gohighlevel/api-client (PHP) and gohighlevel-api-client (Python) libraries wrap the entire v2 Public API. Each SDK automates OAuth 2.0 token exchange, rotation, uninstall cleanup, and even marketplace bulk-installs—letting you focus on features instead of authentication plumbing.

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155060321917/original/SzpLl2OJXC64EvQusMdtByD1i29VBVnhrA.png?1765373604)

* * *

## **Key Benefits of HighLevel SDKs**

- One-line OAuth 2.0: exchange, store, and refresh tokens behind the scenes.

- Database-agnostic session storage adapters (Memory, MongoDB, Redis, MySQL, etc.).

- Webhook helpers validate signatures and process INSTALL / UNINSTALL events automatically.

- Typed service methods for every public endpoint, cutting boilerplate and runtime errors.

- Auto-generated with each API release—your client stays current without manual updates.

* * *

## **Supported OAuth 2.0 Workflows**

A flexible token engine covers every installation path developers meet.

- Sub-account installs via the Marketplace “Connect” button

- Bulk agency installs (all locations at once)

- Future auto-installs when new sub-accounts are created

- Daily silent refresh before expiry and graceful uninstall cleanup

* * *

## **Database-Agnostic Token Storage**

Pluggable storage adapters keep tokens safe wherever you already persist data. Swap in:

- In-memory cache for local dev

- MongoDB, Redis, MySQL, PostgreSQL, or your own class implementing the storage interface

* * *

## **SDK Auto-Generation**

Both clients rebuild automatically from the OpenAPI spec each time HighLevel releases new endpoints or fields, so you can update with a simple composer update or pip install --upgrade.

The SDK aims to abstract the complexity of implementing OAuth 2.0 away from developers, fully managing tokens for them across all scenarios.

* * *

## **Resources**

**1.** **[SDK OVERVIEW](https://marketplace.gohighlevel.com/docs/oauth/GettingStartedSDK)**

**2\. PYTHON:**

- [HighLevel Python SDK](https://marketplace.gohighlevel.com/docs/sdk/python)

- [Example Python Project](https://github.com/GoHighLevel/ghl-sdk-examples/tree/main/python)



![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155060322014/original/TzejHIopDTa4ll3p1SIwLtmuAUmWKlRXrA.png?1765373668)


**3\. PHP:**

- [HighLevel PHP SDK](https://marketplace.gohighlevel.com/docs/sdk/php)

- [Example PHP Project](https://github.com/GoHighLevel/ghl-sdk-examples/tree/main/php)



![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155060322062/original/IBTCyeuVMOGPPUsh4Pww4In7tumD5F6jGg.png?1765373697)

* * *

## **Frequently Asked Questions**

**Q: Do I still need to refresh tokens manually?**

No. Once session storage is configured, the SDK refreshes tokens silently before they expire.

**Q: Can I store tokens in MySQL instead of MongoDB?**

Yes. Extend the provided storage base class with your own create/read/update logic.

**Q: Does the SDK support Private Integration Tokens (PIT)?**

Absolutely—pass privateIntegrationToken when you don’t need OAuth flows.

**Q: How do I validate webhook signatures?**

Use client.webhooks.subscribe() in Python or getWebhookManager()->verifySignature() in PHP.

**Q: Is the SDK compatible with HighLevel’s v1 endpoints?**

No. The SDK targets Public API v2 only.

**Q: Will updates break my code?**

New releases are semver-tagged; breaking changes trigger a major version bump so you can pin and upgrade deliberately.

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

CAPTCHA verification is required.


Cancel


Send


Feedback sent

We appreciate your effort and will try to fix the article

![Article views count](https://help.gohighlevel.com/support/solutions/articles/155000007096-api-center-of-excellence-python-and-php-sdks/hit)