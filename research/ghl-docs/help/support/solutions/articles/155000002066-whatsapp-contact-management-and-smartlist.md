---
source: https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist
scraped_at: 2026-08-16T09:02:57Z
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

# WhatsApp Contact Management and Smartlist

Modified on: Tue, 30 Jun, 2026 at 7:13 AM

# The "Valid WhatsApp" Contact Field

Using this feature, users can check if a particular contact is on WhatsApp or not. This field can be used to create a smart list of contacts which have a valid WhatsApp number to increase overall deliverability.

Table of Contents

[Introducing the "Valid WhatsApp" Field](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist#introducing) [Understanding the "Valid WhatsApp" Field](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist#understanding) [How to Use This Feature](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist#how-to-use) [How is the Valid WhatsApp Field Updated](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist#how-updated) [How to Utilize the Valid WhatsApp Field](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist#how-utilize) [How to Add the Valid WhatsApp Column](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist#add-column) [How to Create a Smart List Excluding Invalid Contacts](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist#smart-list) [Frequently Asked Questions](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist#faq)

* * *

Introducing the "Valid WhatsApp" Field at the Contact Level

We have introduced a new field called "Valid WhatsApp" at the contact level to help businesses identify the WhatsApp status of their contacts more efficiently. This feature provides clear insights into whether a contact's phone number is active on WhatsApp, making communication smoother and more targeted.

* * *

Understanding the "Valid WhatsApp" Field

The "Valid WhatsApp" field helps determine the WhatsApp availability of a contact's phone number. It includes three possible statuses:

●**Is Valid** — The phone number is active on WhatsApp, meaning you can send messages to this contact successfully.

●**Is Invalid** — The phone number is not available on WhatsApp, meaning the contact cannot receive WhatsApp messages.

●**Is Not Validated** — The system has not yet confirmed whether the phone number is active on WhatsApp. This may require further validation before messaging the contact.

* * *

How to Use This Feature

With the "Valid WhatsApp" filter, businesses can:

✓Ensure they are messaging only active WhatsApp users.

✓Avoid sending messages to inactive or non-WhatsApp numbers, reducing failed delivery attempts.

✓Identify numbers that need further validation before sending messages.

This feature helps improve efficiency, message deliverability, and overall engagement with contacts.

* * *

How is the Valid WhatsApp Field Updated

1

When a Message is Successfully Delivered on WhatsApp

When a message is successfully delivered, the system automatically marks the contact as **"Is Valid"**.

2

If a Message Fails to Deliver or Encounters Meta Issues

In cases where a message fails to deliver or encounters issues with Meta, the contact is marked as **"Is Invalid"**.

3

When a Contact Initiates a WhatsApp Message

When a contact initiates a WhatsApp message, the status is updated to **"Is Valid"**, ensuring real-time validation. This reflects that the contact has actively engaged via WhatsApp, confirming the validity of their number.

4

If There is No Conversation Over WhatsApp

If there is no conversation over WhatsApp with a particular contact, the status remains in the **"Not Validated"** state until further interaction.

* * *

How to Utilize the Valid WhatsApp Field

Filter Contacts Efficiently

Leverage the filter options to segment contacts based on their WhatsApp status. For targeted outreach, filter contacts based on "Is Valid" to reach active WhatsApp users.

Smartlist Optimization

Optimize your smart lists by incorporating the "Valid WhatsApp" field for tailored communication strategies.

Enhanced Insights

Gain valuable insights into the responsiveness and engagement levels of your WhatsApp contacts.

* * *

How to Add the Valid WhatsApp Column in the Contacts Page

1

Go to the Contacts tab

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155023274480/original/UPFW41wUhPttWj5Fq5fkdZLvGy1UbV9bug.png?1711007073)

2

Click on Columns and select Valid WhatsApp

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155023274764/original/hbwGJwU9BPdyEDltBNgWk_LXYfx_ZCSsHg.png?1711007328)

* * *

How to Create a Smart List Excluding Invalid WhatsApp Contacts

1

Go to Contacts page and click on More Filters

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155023275294/original/J59WILOZHgSeHUauKqq1rTvgK4ZG_aE82Q.png?1711007696)

2

Search for Valid WhatsApp

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155023275546/original/JMGojRXSSboClOC5ekm6g6q7hXWz2C_fug.png?1711007988)

3

Select Is Valid and select Apply

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155023275915/original/cLsMJ1Mser6zmrQvck7Pmcb-p3lhvi4X_A.png?1711008342)

4

Select OR condition and select Is Not Validated

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155023276106/original/CeZHBthWsl0Mde0xxUFba5BMeeZi6V1tKw.png?1711008515)

5

Click on Save as Smart List and add a name to your smart list

![](https://s3.amazonaws.com/cdn.freshdesk.com/data/helpdesk/attachments/production/155023296917/original/FPfajJdIA5SKgTI8ykKKxWOcs050LrD4BQ.png?1711022014)

```
This smart list will get dynamically updated as soon as a contact becomes active or inactive on WhatsApp. You can use the smart list created above to send WhatsApp campaigns.
```

```
Why include "Is Not Validated" contacts: This is to ensure that WhatsApp messages are sent to contacts where the system has not yet determined whether the contact is on WhatsApp or not, because of no WhatsApp conversation history.
```

* * *

Frequently Asked Questions

Q: How often are these fields updated?

The fields are updated in real-time based on the specified scenarios.

Q: Can I manually update the WhatsApp status of a contact?

No, the system automatically updates the status based on user interactions and message delivery outcomes.

Q: What is the "Valid\_WhatsApp" field?

The "Valid\_WhatsApp" field is a new feature that tells you directly whether a contact's phone number is registered and active on WhatsApp.

Q: What do the different "Valid\_WhatsApp" values mean?

- **Valid:** The contact has an active WhatsApp account.
- **Invalid:** The contact's number is not currently on WhatsApp.
- **Not Validated:** The system hasn't yet confirmed if the number is on WhatsApp.

Q: How does the "Valid\_WhatsApp" status get updated?

It's automatic. Here's how it works:

- You send a message successfully: the status changes to "Valid".
- Message delivery fails: the status changes to "Invalid".
- Contact messages you on WhatsApp: their status instantly changes to "Valid".

Q: Can I filter my contacts based on their WhatsApp status?

Yes. There's a filter specifically for "Valid WhatsApp". Use it to see only contacts you can reach on WhatsApp.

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

![Article views count](https://help.gohighlevel.com/support/solutions/articles/155000002066-whatsapp-contact-management-and-smartlist/hit)