---
source: https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact
scraped_at: 2026-08-16T09:29:18Z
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

# Workflow Action - DND Contact

Modified on: Wed, 4 Feb, 2026 at 9:51 AM

This article shows how to setup DND Contact Action in HighLevel workflows.

* * *

**TABLE OF CONTENTS**

- [What is DND Contact Workflow Action?](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#What-is-DND-Contact-Workflow-Action?)
- [Action Name](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#Action-Name)
  - [DND Contact](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#DND-Contact)
  - [Action Description](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#Action-Description)
- [How to Setup DND Contact Workflow Action](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#How-to-Setup-DND-Contact-Workflow-Action)
- [Some Triggers which can be used with the action (But not limited to)](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#Some-Triggers-which-can-be-used-with-the-action-(But-not-limited-to))
- [Logging and attribution](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#Logging-and-attribution)
- [Example](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#Example)
- [Related Articles](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact#Related-Articles)

* * *

## **What is DND Contact Workflow Action?**

The " **DND Contact**" action allows you to manage the Do-Not-Disturb (DND) settings for a contact. This action can enable or disable DND across all communication channels or specific ones, and for either Inbound or Outbound direction.

It’s useful for ensuring that contacts are not disturbed by automated messages when they have requested not to be contacted, or for blocking unwanted inbound communication from specific contacts.

* * *

## **Action Name**

### **DND Contact**

### **Action Description**

|     |     |     |
| --- | --- | --- |
| **Field Name** | **Description** | **Mandatory** |
| Mark as Read or Unread | Choose to mark the conversation as either read or unread. Options include: None. Mark as Read. Mark as Unread | No |

The "DND Contact" action provides options to:

1. Set DND direction to Inbound or Outbound.
2. Enable DND for all channels.
3. Enable DND for specific channels.
4. Disable DND for all channels.
5. Disable DND for specific channels.

By using this action, you can control the flow of communication based on the preferences or requirements of your contacts.

![](https://jumpshare.com/share/EIGZ8h6RJrmWYs1kkL4Y+/Screen+Shot+2026-02-04+at+8.50.59+PM.png)

* * *

## **How to Setup DND Contact Workflow Action**

Follow these steps to add the action to a workflow and configure it for consistent, predictable outcomes.

1. Log in to your sub-account.

2. Go to **Automations > Workflows**.



![](https://jumpshare.com/share/Cnveqtr2TxPJeI2Wif1E+/Screen+Shot+2026-01-05+at+6.02.58+PM.png)

3. Create a **new** **workflow** or **open** an **existing** one.



![](https://jumpshare.com/share/vy9UlWTok3ZfxkZZpVLC+/Screen+Shot+2026-01-05+at+6.04.41+PM.png)

4. Click on the **\+ Add New Trigger** button to add a **trigger** (e.g., _Customer Booked Appointment_).



![](https://jumpshare.com/share/BUg8dugNkMNLEXI11AnS+/GIF+Recording+2026-02-04+at+9.02.32+PM.gif)

5. Click **+** to **add** an **Action** and search for **Enable/Disable** **DND**.

6. **Name** the Action.

7. Select DND **Direction** \- Inbound or Outbound.

8. Select **Enable** or **Disable** for **Selected** or **All** **Channels**.



![](https://jumpshare.com/share/NRoxKpLr1BS6wI293P1r+/GIF+Recording+2026-02-04+at+9.10.39+PM.gif)

9. **Publish** and **Save** the Workflow.



![](https://jumpshare.com/share/OGq6TLFzsqv5qc5ixY1o+/Screen+Shot+2026-02-04+at+9.15.36+PM.png)


* * *

## **Some Triggers which can be used with the action (But not limited to)**

- **Appointment Status Changed:**





  - **Trigger:** Use the "Appointment Status Changed" trigger.

  - **Configuration:** Set a filter for the appointment status to be "Completed" or "Showed" (depending on the terminology used in your system).

  - **Action:** Add the "DND Contact" action to disable DND, indicating that the contact can now receive communications.
- **Appointment Scheduled:**





  - **Trigger:** Use the "Appointment Scheduled" trigger.

  - **Configuration:** Add a condition to wait for a specific period after the appointment time (e.g., 1 hour after the scheduled end time).

  - **Action:** After the waiting period, add the "DND Contact" action to disable DND, assuming the appointment has been completed.
- **Task Completed:**





  - **Trigger:** Use the "Task Completed" trigger associated with appointment follow-up tasks.

  - **Configuration:** Link the task to follow-up actions post-appointment, such as sending a thank you email or a survey.

  - **Action:** Once the task is marked as completed, add the "DND Contact" action to disable DND, allowing communication to resume.
- **Custom Field Update:**





  - **Trigger:** Use a "Custom Field Update" trigger where a field is updated to indicate the appointment's completion.

  - **Configuration:** Create a custom field that is marked when the appointment is considered completed (manually or via another process).

  - **Action:** When this field is updated, use the "DND Contact" action to disable DND.
- **Manual Trigger via Internal Notification:**





  - **Trigger:** Set up a process where team members manually update a contact's record or status after verifying appointment completion.

  - **Configuration:** Use an internal notification or task completion as a trigger.

  - **Action:** Use the "DND Contact" action to disable DND for the contact.
- **Contact Created (Inbound Spam Blocking):**
  - **Trigger:** Use the "Contact Created" trigger when a contact is created via inbound call or SMS.

  - **Configuration:** Add conditions to identify spam patterns (e.g., phone number format, lack of engagement, or known spam indicators).

  - **Action:** Use the "DND Contact" action with DND Direction set to Inbound to block future incoming calls and SMS from the contact.

* * *

## **Logging and attribution**

When this workflow action enables or disables DND, HighLevel records it in Conversations and activity logs as:

- **DND Enabled by Workflows**

- **DND Disabled by Workflows**

If DND is changed manually by a team member, logs show DND Enabled/Disabled by User. If the contact changes DND, logs show DND Enabled/Disabled by Contact. This applies across all channels.

* * *

## **Example**

**Scenario:** A customer has opted out of receiving promotional SMS but wants to stay updated via email.

1. Set up a workflow trigger when a contact opts out of SMS communication.
2. Add the "DND Contact" action.
3. Configure it to enable DND for SMS only while keeping other channels active.
4. This setup ensures the contact will not receive SMS notifications but can still receive updates via email or other preferred channels.

This approach respects customer preferences and helps maintain a positive relationship by avoiding unwanted communications.

**Scenario**: A marketing agency wants to block incoming spam calls from cluttering their pipeline with junk contacts.

1. Set up a workflow trigger when a contact is identified as spam (via custom field, tag, or manual process).
2. Add the "DND Contact" action.
3. Configure it to enable DND for all channels with Direction set to Inbound.
4. This setup blocks incoming calls and SMS from the contact, preventing them from creating noise in your system.


This approach helps agencies maintain clean pipelines by filtering out unwanted inbound traffic.

* * *

### **Related Articles**

- [How to Use Do Not Disturb (DND)](https://help.gohighlevel.com/en/support/solutions/articles/48001214849)

- [Workflow Trigger - Contact DND](https://help.gohighlevel.com/en/support/solutions/articles/155000002673)

- [How to Use Mobile App DND in Contacts](https://help.gohighlevel.com/en/support/solutions/articles/155000005437)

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

CAPTCHA verification is required.


Cancel


Send


Feedback sent

We appreciate your effort and will try to fix the article

![Article views count](https://help.gohighlevel.com/support/solutions/articles/155000003270-workflow-action-dnd-contact/hit)