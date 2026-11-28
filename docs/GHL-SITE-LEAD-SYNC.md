# Service Ghost website form delivery to GrowthOS

Public Service Ghost forms save a website lead before delivering it to HighLevel. The destination is the Service Ghost subaccount `DTafylVf1SnoEKcB82ZB` in GrowthOS agency `mI1lME0ZasvvMFrB0S2H`. The Hub Lead ID on the GrowthOS contact links it to the website record.

## Intake and consent

| Intake | When the contact becomes eligible |
|---|---|
| Contact | Successful submission |
| Job Leak Assessment, including the homepage and EPIC scorecards | Confirmed email address |
| Waitlist and capacity claims | Successful submission, retaining the visitor’s selected intent |
| Roof estimate and contractor demo | Successful submission, retaining homeowner or contractor intent |

The site keeps the inquiry text and estimate details with the Hub Lead ID. GrowthOS receives the contact details and source labels needed for follow-up. Optional analytics consent is separate from the request for service. Historical lead imports and operator prospecting use separate processes.

## Delivery and recovery

The production integration uses the dedicated `GROWTHOS_SERVICEGHOST_FORMS_PIT` credential. Before sending contact data, it checks the destination and resolves the required contact fields in GrowthOS. It upserts the contact and then appends the source tags so existing tags are preserved.

The private `sg_growthos_form_outbox` records the website lead ID, delivery progress and destination contact ID. Vercel runs `/api/campaign-tracking/website-forms` to retry pending writes. Inspect its production logs for delivery status. A successful website form response confirms that the site saved a lead. CRM delivery is confirmed by matching the website ID to the Hub Lead ID on the GrowthOS contact.

The production build applies `db/migrations/growthos-website-forms.sql` when `SG_APPLY_GROWTHOS_FORM_MIGRATION=1` is explicitly set. It verifies the private table and intake trigger. Remove the switch after the release is verified. Use fixtures for local and preview testing.

[Service Ghost in GrowthOS](https://app.gohighlevel.com/v2/location/DTafylVf1SnoEKcB82ZB/contacts/smart_list/All)
