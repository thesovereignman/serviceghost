---
source: https://help.gohighlevel.com/support/solutions/articles/155000005314-understanding-leadconnector-inbound-call-rate-limits
scraped_at: 2026-08-16T09:05:05Z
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

# Understanding LeadConnector Inbound Call Rate Limits

Modified on: Tue, 20 May, 2025 at 11:23 PM

To maintain the reliability and performance of our voice infrastructure, LeadConnector enforces inbound call rate limits across different types of phone numbers. These safeguards are essential to prevent spam, abuse, and system overloads, ensuring a high-quality experience for all users.

This article outlines how rate limits work for **IVR-connected numbers**, **Voice AI-connected numbers**, and **regular numbers**.

### 1\. **IVR-Connected Numbers**

- **No restrictions apply.**

- These numbers are designed to handle high volumes and are not subject to inbound call rate limiting.


* * *

### 2\. **Voice AI-Connected Numbers**

Voice AI numbers are designed for intelligent call handling through automation. Due to their potential for high concurrency, they are subject to stricter rate controls.

#### ? Violations and Limits:

| Condition | Threshold | Result |
| --- | --- | --- |
| **From a number:** | >200 calls per minute | 1 violation (current call is blocked) |
| **To a number:** | >200 calls per minute | 1 violation (current call is blocked) |
| **Violation cap:** | >5 violations per hour | All inbound calls for the account are blocked |

* * *

### 3\. **Regular Numbers**

Standard phone numbers (not connected to IVR or Voice AI) have more conservative rate limits to avoid potential misuse or system degradation.

#### ? Violations and Limits:

| Condition | Threshold | Result |
| --- | --- | --- |
| **From a number:** | >10 calls per minute | 1 violation (current call is blocked) |
| **To a number:** | >15 calls per minute | 1 violation (current call is blocked) |
| **Violation cap:** | >5 violations per hour | All inbound calls for the account are blocked |

## **What Happens When the Violation Cap is Reached?**

If your account incurs more than 5 violations within an hour, all inbound calls will be permanently blocked for both Voice AI and regular numbers. To restore access, P **lease contact GHL support for assistance**.

## **Best Practices to Avoid Rate Limits**

- **Use IVR for High Volume**: If you anticipate heavy inbound traffic, connect your numbers to an IVR system where possible.

- **Distribute Call Volume**: Avoid routing excessive traffic through a single number. Use multiple numbers to balance load.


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

![Article views count](https://help.gohighlevel.com/support/solutions/articles/155000005314-understanding-leadconnector-inbound-call-rate-limits/hit)