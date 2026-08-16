---
source: https://marketplace.gohighlevel.com/docs/ghl/calendars/get-service-booking-by-id
section: marketplace
scraped_at: 2026-08-16T08:22:28Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/calendars/get-service-booking-by-id/#__docusaurus_skipToContent_fallback)

Version: v3

# Get Service Booking by ID

```
GET https://services.leadconnectorhq.com/calendars/services/bookings/:bookingId
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Get a specific service booking by ID

### Requirements

#### Scope(s)

`calendars/events.readonly`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/calendars/get-service-booking-by-id/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`v3`\]

API Version

### Path Parameters

**bookingId** stringrequired

Unique Service Booking ID

**Example:** `IkqiJlXJ7o9h61tCHHod`

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/calendars/get-service-booking-by-id/\#responses "Direct link to Responses")

- 200
- 400
- 401

Successful response

- application/json

- Schema
- Example (auto)

**Schema**

**bookingId** stringrequired

Booking ID

**Example:** `7NkT25Vor1v4aQatFsv2`

**locationId** stringrequired

Location ID

**Example:** `0007BWpSzSwfiuSl0tR2`

**contactId** stringrequired

Contact ID

**Example:** `9NkT25Vor1v4aQatFsv2`

**serviceLocationId** stringrequired

Service Location ID

**Example:** `65e5f6dfacf123513228d384`

**title** stringrequired

Service Booking Title

**Example:** `John Doe - Hair Styling`

**startTime** stringrequired

Start Time

**Example:** `2023-09-25T16:00:00+05:30`

**endTime** stringrequired

End Time

**Example:** `2023-09-25T16:30:00+05:30`

**services** object\[\]required

Services

Array \[\
\
**id** stringrequired\
\
Service ID\
\
**Example:** `68e5f6dfacf123513228d384`\
\
**serviceCategoryId** stringrequired\
\
Service Category ID\
\
**Example:** `3c4d5e6f7890123456789abc`\
\
**serviceStaffId** stringrequired\
\
Service Staff ID\
\
**Example:** `7NkT25Vor1v4aQatFsv2`\
\
**serviceStartTime** stringrequired\
\
Service Start Time\
\
**Example:** `2023-09-25T16:00:00+05:30`\
\
**serviceEndTime** stringrequired\
\
Service End Time\
\
**Example:** `2023-09-25T16:30:00+05:30`\
\
**serviceResources** object\[\]\
\
Service Resources\
\
Array \[\
\
**id** stringrequired\
\
Resource ID\
\
**Example:** `6985f6dfacf123513228d384`\
\
\]\
\
**serviceAddOns** object\[\]\
\
Service Add-ons\
\
Array \[\
\
**id** stringrequired\
\
Add-on ID\
\
**Example:** `6985f6dfacf123513228d384`\
\
**quantity** number\
\
Add-on quantity\
\
**Example:** `2`\
\
\]\
\
\]

**timezone** stringrequired

Timezone

**Example:** `America/New_York`

**status** stringrequired

Status

**Example:** `confirmed`

**deleted** booleanrequired

Tells if the booking is deleted

**Example:** `false`

**dateAdded** stringrequired

Date Added

**Example:** `2023-09-25T16:00:00+05:30`

**dateUpdated** stringrequired

Date Updated

**Example:** `2023-09-25T16:00:00+05:30`

**createdBy** objectrequired

Booking booked by metadata

**userId** string

The ID of the user who created or updated the appointment

**source** stringrequired

The source of the appointment

**meetingLocation** string

Meeting Location (If service location is an ask the booker, then the meeting location is used for the booking)

**Example:** `123 Main St, Anytown, USA`

```json
{

  "bookingId": "7NkT25Vor1v4aQatFsv2",

  "locationId": "0007BWpSzSwfiuSl0tR2",

  "contactId": "9NkT25Vor1v4aQatFsv2",

  "serviceLocationId": "65e5f6dfacf123513228d384",

  "title": "John Doe - Hair Styling",

  "startTime": "2023-09-25T16:00:00+05:30",

  "endTime": "2023-09-25T16:30:00+05:30",

  "services": [\
\
    {\
\
      "id": "68e5f6dfacf123513228d384",\
\
      "serviceCategoryId": "3c4d5e6f7890123456789abc",\
\
      "serviceStaffId": "7NkT25Vor1v4aQatFsv2",\
\
      "serviceStartTime": "2023-09-25T16:00:00+05:30",\
\
      "serviceEndTime": "2023-09-25T16:30:00+05:30",\
\
      "serviceResources": [\
\
        {\
\
          "id": "6985f6dfacf123513228d384"\
\
        }\
\
      ],\
\
      "serviceAddOns": [\
\
        {\
\
          "id": "6985f6dfacf123513228d384",\
\
          "quantity": 2\
\
        }\
\
      ]\
\
    }\
\
  ],

  "timezone": "America/New_York",

  "status": "confirmed",

  "deleted": false,

  "dateAdded": "2023-09-25T16:00:00+05:30",

  "dateUpdated": "2023-09-25T16:00:00+05:30",

  "createdBy": {

    "userId": "string",

    "source": "string"

  },

  "meetingLocation": "123 Main St, Anytown, USA"

}
```

Bad Request

- application/json

- Schema
- Example (auto)

**Schema**

**statusCode** number

**Example:** `400`

**message** string

**Example:** `Bad Request`

```json
{

  "statusCode": 400,

  "message": "Bad Request"

}
```

User not authenticated

- application/json

- Schema
- Example (auto)

**Schema**

**statusCode** number

**Example:** `401`

**message** string

**Example:** `Invalid token: access token is invalid`

**error** string

**Example:** `Unauthorized`

```json
{

  "statusCode": 401,

  "message": "Invalid token: access token is invalid",

  "error": "Unauthorized"

}
```

## Share your feedback

★★★★★

#### Authorization: Authorization

```
name: Authorizationtype: httpscopes: calendars/events.readonlyscheme: bearerbearerFormat: JWTin: headerdescription: Use the Access Token generated with user type as Sub-Account (OR) Private Integration Token of Sub-Account.
```

- curl
- nodejs
- python
- php
- java
- go
- ruby
- powershell

- CURL

```bash
curl -L 'https://services.leadconnectorhq.com/calendars/services/bookings/IkqiJlXJ7o9h61tCHHod' \
-H 'Accept: application/json' \
-H 'Authorization: Bearer <Authorization>'
```

RequestCollapse all

Base URL

Edit

https://services.leadconnectorhq.com

Auth

Bearer Token

Parameters

bookingId — pathrequired

Version — headerrequired\-\-\-v3

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!