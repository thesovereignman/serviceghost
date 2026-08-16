---
source: https://help.gohighlevel.com/support/solutions/articles/155000006486-workflow-action-add-associated-records-to-workflow
scraped_at: 2026-08-16T09:23:49Z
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

# Workflow Action – Add Associated Records to Workflow

Modified on: Mon, 13 Oct, 2025 at 3:31 AM

**TABLE OF CONTENTS**

- [Overview](https://help.gohighlevel.com/support/solutions/articles/155000006486-workflow-action-add-associated-records-to-workflow#Overview)
- [Action Name](https://help.gohighlevel.com/support/solutions/articles/155000006486-workflow-action-add-associated-records-to-workflow#Action-Name)
- [Action Description](https://help.gohighlevel.com/support/solutions/articles/155000006486-workflow-action-add-associated-records-to-workflow#Action-Description)
- [Action Details](https://help.gohighlevel.com/support/solutions/articles/155000006486-workflow-action-add-associated-records-to-workflow#Action-Details)
- [Examples](https://help.gohighlevel.com/support/solutions/articles/155000006486-workflow-action-add-associated-records-to-workflow#Examples)


## Overview

The Add Associated Records to Workflow action allows users to automatically add records that are associated with the trigger object into another workflow.

The Add Associated Records to Workflow action is available in all workflow types — Contact-based, Company-based, and Custom Object-based workflows. It allows users to automatically add records that are associated with the trigger record into another workflow.

This action extends the functionality of the existing [Add to Workflow action](https://help.gohighlevel.com/en/support/solutions/articles/155000002554). While _Add to Workflow_ only adds the current record (e.g., a contact) to another workflow, Add Associated Records to Workflow enables enrolling associated records (Contacts, Companies, or Custom Objects) based on an association label.

## Action Name

Add Associated Records to Workflow

## Action Description

This action enables workflow users to:

- Select an **object type.**

- **Choose an association label t** hat determines which associated records will be picked. (does not apply to company - contact assocaitions)

- Enroll those associated records directly into another workflow.


This action is possible only after creating custom objects (or using contacts) in the subaccount and ensuring that an association label exists between the trigger record and the associated records.

## Action Details

![Add Associated Records to another Workflow in HighLevel](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155054809211/original/AsJo3DMQEwM_1N24PA3G-AYtaD1Dyxju5g.png?1759143523)

- **Select an Object**: Choose which type of record should be added.

- **Association Label**: Required dropdown. Defines which associated records will be included.

- **Workflow**: Select the workflow to which the associated records will be added.


## Examples

#### **Example 1: Car ↔ Dealer (Custom Object Workflow)**

An automotive CRM has **Cars** associated with **Dealers**. When a Car record is updated to status = _Ready for Sale_, the workflow automatically adds all associated Dealers (under the _Assigned Dealer_ label) into a **Dealer Notification Workflow**.

**Setup**

- **Object** → Dealer

- **Association Label** → Assigned Dealer

- **Workflow** → Dealer Notification Workflow


**How It Works**

1. A Car record is updated to _Ready for Sale_.

2. The action finds all associated Dealers under the label _Assigned Dealer_.

3. Each Dealer is enrolled in the **Dealer Notification Workflow**, where they receive automated alerts.


* * *

#### **Example 2: Contact ↔ Contact (Contact Workflow)**

A university manages **Contacts** for both students and guardians. When a new semester starts, the workflow automatically adds all **Parent Contacts** (associated under the _Parent-Child_ label) into a **Semester Start Notification Workflow**.

**Setup**

- **Object** → Contact (Parent)

- **Association Label** → Parent-Child

- **Workflow** → Semester Start Notification


**How It Works**

1. A Student Contact record triggers the workflow at the start of the semester.

2. The action finds all associated Parent Contacts under the _Parent-Child_ label.

3. Those Parents are enrolled in the **Semester Start Notification Workflow**, ensuring they receive timely updates.


* * *

#### **Example 3: Company ↔ Contact (Company Workflow)**

A marketing agency manages **Companies** and their associated **Contacts**. When a Company record is added to the _VIP Client Program_, all associated Contacts are automatically enrolled in a **VIP Communication Workflow**.

**Setup**

- **Object** → Contact

- **Workflow** → VIP Communication Workflow


**How It Works**

1. A Company record is updated with a new status ( _VIP Client_).

2. Those Contacts are enrolled in the **VIP Communication Workflow** to receive VIP-only updates.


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

![Article views count](https://help.gohighlevel.com/support/solutions/articles/155000006486-workflow-action-add-associated-records-to-workflow/hit)