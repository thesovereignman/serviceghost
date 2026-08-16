---
source: https://help.gohighlevel.com/support/solutions/articles/155000003266-workflow-action-remove-contact-tag
scraped_at: 2026-08-16T09:05:16Z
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

# Workflow Action - Remove Contact Tag

Modified on: Wed, 18 Sep, 2024 at 2:10 AM

**TABLE OF CONTENTS**

- [Overview](https://help.gohighlevel.com/support/solutions/articles/155000003266-workflow-action-remove-contact-tag#Overview)
- [Action Name](https://help.gohighlevel.com/support/solutions/articles/155000003266-workflow-action-remove-contact-tag#Action-Name)
- [Action Description](https://help.gohighlevel.com/support/solutions/articles/155000003266-workflow-action-remove-contact-tag#Action-Description)
- [Action Details](https://help.gohighlevel.com/support/solutions/articles/155000003266-workflow-action-remove-contact-tag#Action-Details)
- [Example](https://help.gohighlevel.com/support/solutions/articles/155000003266-workflow-action-remove-contact-tag#Example)

## Overview

The **Remove Contact Tag** action is used to remove specific tags from a contact's profile within your CRM. This action is useful for managing contact segments, updating contact status, and ensuring accurate tracking of interactions and behaviors.

## Action Name

**Remove Contact Tag**

## Action Description

This action removes the selected or all tag(s) from a contact's record. Tags are often used to categorize contacts based on their interactions, interests, or status. By removing a tag, you can alter a contact's segmentation and the workflows they may be a part of.

## Action Details

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155033057116/original/wQImrBPmuP4sN3SmiwE4HK1tW8oOoC6biw.png?1726642708)

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155033057217/original/GPaLbK2PrsfWH0vtgOFzs6f1h_rpmZEkcQ.png?1726642832)

|     |     |     |
| --- | --- | --- |
| Field Name | Description | Mandatory |
| Tags | Select the tag(s) you wish to remove from the contact's profile. You can choose multiple tags. | Yes |
| Remove All Tags | Switch on the toggle if you want to remove all the tags | No |

**How to Configure the Remove Contact Tag Action**:

1. **Action Name**: Enter a meaningful name for the action. This name will help you identify the purpose of this action in the workflow.
2. **Tags**: Click on the "Select a tag" dropdown and choose the tag(s) you want to remove from the contact. You can select multiple tags if needed.
3. **Remove All Tags:** Switch on the toggle if you want all the tags to removed. When the toggle is switched on they user will not be able to access the "Tags" field.

**Suggested Triggers to Combine with This Action (But not limited to)**

1. **Customer Replied**: Use this trigger to remove a tag based on specific keywords or phrases in a customer's reply. For example, if a customer responds with "unsubscribe" or "not interested," you might remove tags like "Interested" or "Potential Lead."

2. **Appointment Status Changed**: This trigger can initiate the tag removal action if an appointment is canceled or rescheduled. You could remove tags like "Appointment Booked" to accurately reflect the contact's current status.

3. **Survey Submitted**: If a survey response indicates that a contact is no longer interested in a service or product, use this trigger to remove tags that categorize them as a potential customer.


## Example

**Configuration Example**:

You are running a campaign where contacts are tagged as "Interested" when they sign up for a webinar. If they do not attend the webinar, you want to remove this tag to avoid sending them follow-up emails intended for engaged participants.

- **Action Name**: "Remove Webinar Interested Tag"
- **Tags**: "Interested"

**Workflow Steps**:

1. **Trigger**: Webinar Not Attended - Triggers if a contact does not attend the scheduled webinar.
2. **Action**: Remove Contact Tag - Configured to remove the "Interested" tag from these contacts.
3. **Action**: Update Contact Field - Optionally, add a new tag like "Missed Webinar" to accurately segment these contacts for future follow-ups or different workflows.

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

![Article views count](https://help.gohighlevel.com/support/solutions/articles/155000003266-workflow-action-remove-contact-tag/hit)