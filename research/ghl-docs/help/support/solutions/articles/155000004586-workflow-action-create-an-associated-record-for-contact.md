---
source: https://help.gohighlevel.com/support/solutions/articles/155000004586-workflow-action-create-an-associated-record-for-contact
scraped_at: 2026-08-16T09:25:38Z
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

# Workflow Action - Create an Associated Record for Contact

Modified on: Wed, 15 Oct, 2025 at 1:38 AM

**TABLE OF CONTENTS**

- [Overview](https://help.gohighlevel.com/support/solutions/articles/155000004586-workflow-action-create-an-associated-record-for-contact#%E2%80%8B%E2%80%8BOverview)
- [Action Name](https://help.gohighlevel.com/support/solutions/articles/155000004586-workflow-action-create-an-associated-record-for-contact#Action-Name)
- [Action Description](https://help.gohighlevel.com/support/solutions/articles/155000004586-workflow-action-create-an-associated-record-for-contact#Action-Description)
- [Action Details](https://help.gohighlevel.com/support/solutions/articles/155000004586-workflow-action-create-an-associated-record-for-contact#Action-Details)
- [Example](https://help.gohighlevel.com/support/solutions/articles/155000004586-workflow-action-create-an-associated-record-for-contact#Example)

## Overview

The **Create an Associated Record** action in Contact-based workflows allows users to create a new custom object record and associate it with a contact. This feature is useful when managing related entities such as properties, contracts, or any other custom object tied to a contact.

## Action Name

**Create Associated Record for Contact**

## Action Description

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155041052361/original/3dCs8bbLAWbHlPfWuwNbASA2jKu2OBKKfg.png?1738754630)This action enables users to create a new custom object record directly from a workflow and associate it with a contact. The available objects for creation depend on the custom objects configured within the sub-account.

## Action Details

- This action is possible only after creating custom objects in the subaccount and creating an association label between at least one of those objects and contacts.
- It allows defining multiple fields for the new object record.
- Users can specify an **[association label](https://help.gohighlevel.com/a/solutions/articles/155000004033?portalId=48000045315)** to categorize the relationship between the contact and the custom object.
- The newly created record is automatically linked to the contact using the selected label.
- Users can also use custom value and custom fields - merge fields to add the information to the object

## Example

A solar company needs to track crucial dates for installations, such as:

- **Site Survey Date**
- **Install Date**

When an **Opportunity** is marked as "Won," the system should **automatically create an "Install" custom object record** for tracking these dates.

**Example Setup:**

1. **Object Record to Create** → Install
2. **Fields:**
   - **Site Survey Date** → Auto-filled with today’s date
   - **Install Date** → Auto-filled based on scheduling
3. **Association Label** → Installation Scheduled


When triggered, the workflow creates an **Install** record and links it to the contact for seamless tracking.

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

![Article views count](https://help.gohighlevel.com/support/solutions/articles/155000004586-workflow-action-create-an-associated-record-for-contact/hit)