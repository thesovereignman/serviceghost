---
source: https://marketplace.gohighlevel.com/docs/ghl/calendars/get-calendars
section: marketplace
scraped_at: 2026-08-16T08:22:05Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/calendars/get-calendars/#__docusaurus_skipToContent_fallback)

Version: v3

# Get Calendars

```
GET https://services.leadconnectorhq.com/calendars/
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Get all calendars in a location.

### Requirements

#### Scope(s)

`calendars.readonly`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/calendars/get-calendars/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`v3`\]

API Version

### Query Parameters

**locationId** stringrequired

Location Id

**Example:** `ve9EPM428h8vShlRW1KT`

**groupId** string

Group Id

**Example:** `BqTwX8QFwXzpegMve9EQ`

**showDrafted** boolean

Show drafted

Default value:`true`

**Example:** `false`

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/calendars/get-calendars/\#responses "Direct link to Responses")

- 200
- 400
- 401

Successful response

- application/json

- Schema
- Example (auto)

**Schema**

**calendars** object\[\]

Array \[\
\
**isActive** boolean\
\
Should the created calendar be active or draft\
\
**Default value:** `true`\
\
**notifications** object\[\]deprecated\
\
🚨 Deprecated! Please use 'Calendar Notifications APIs' instead.\
\
Array \[\
\
**type** string\
\
Calendar Notification\
\
**Possible values:** \[`email`\]\
\
**Default value:** `email`\
\
**Example:** `email`\
\
**shouldSendToContact** booleanrequired\
\
**shouldSendToGuest** booleanrequired\
\
**shouldSendToUser** booleanrequired\
\
**shouldSendToSelectedUsers** booleanrequired\
\
**selectedUsers** stringrequired\
\
Comma separated emails\
\
**Example:** `user1@testemail.com,user2@testemail.com`\
\
\]\
\
**locationId** stringrequired\
\
**Example:** `ocQHyuzHvysMo5N5VsXc`\
\
**groupId** string\
\
Group Id\
\
**Example:** `BqTwX8QFwXzpegMve9EQ`\
\
**teamMembers** object\[\]\
\
Team members are for calendars of type: Round Robin, Collective, Class, Service. Personal calendar must have exactly one team member.\
\
Array \[\
\
**userId** stringrequired\
\
**Example:** `ocQHyuzHvysMo5N5VsXc`\
\
**priority** number\
\
**Possible values:** \[`0`, `0.5`, `1`\]\
\
**Default value:** `0.5`\
\
**meetingLocationType** stringdeprecated\
\
🚨 Deprecated! Use `locationConfigurations.kind` instead.\
\
**Possible values:** \[`custom`, `zoom`, `gmeet`, `phone`, `address`, `teams`, `booker`\]\
\
**Default value:** `custom`\
\
**Example:** `custom`\
\
**meetingLocation** stringdeprecated\
\
🚨 Deprecated! Use `locationConfigurations.location` instead.\
\
**isPrimary** boolean\
\
Marks a user as primary. This property is required in case of collective booking calendars. Only one user can be primary.\
\
**locationConfigurations** object\[\]\
\
Meeting location configurations\
\
Array \[\
\
**kind** stringrequired\
\
Type of meeting location. zoom\_conference/google\_conference/ms\_teams\_conference is not supported in event calendar type\
\
**Possible values:** \[`custom`, `zoom_conference`, `google_conference`, `inbound_call`, `outbound_call`, `physical`, `booker`, `ms_teams_conference`\]\
\
**Example:** `custom`\
\
**location** string\
\
Address for meeting location. Not applicable on "zoom\_conference", "google\_conference" and "ms\_teams\_conference" kind\
\
**Examples:**\
\
- Example 1\
- Example 2\
\
**Example:** `+14455550132`\
\
**Example:** `http://meet.google.com/your-meeting-location`\
\
**meetingId** string\
\
Unique ID used to select a specific meeting location\
\
**Example:** `my_conference_id`\
\
\]\
\
\]\
\
**eventType** string\
\
**Possible values:** \[`RoundRobin_OptimizeForAvailability`, `RoundRobin_OptimizeForEqualDistribution`\]\
\
**Default value:** `RoundRobin_OptimizeForAvailability`\
\
**name** stringrequired\
\
**Example:** `test calendar`\
\
**description** string\
\
**Example:** `this is used for testing`\
\
**slug** string\
\
**Example:** `test1`\
\
**widgetSlug** string\
\
**Example:** `test1`\
\
**calendarType** string\
\
**Possible values:** \[`round_robin`, `event`, `class_booking`, `collective`, `service_booking`, `personal`\]\
\
**widgetType** string\
\
Calendar widget type. Choose "default" for "neo" and "classic" for "classic" layout.\
\
**Possible values:** \[`default`, `classic`\]\
\
**Default value:** `classic`\
\
**Example:** `classic`\
\
**eventTitle** string\
\
**Default value:**`{{contact.name}}`\
\
**eventColor** string\
\
**Default value:**`#039be5`\
\
**meetingLocation** stringdeprecated\
\
🚨 Deprecated! Use `locationConfigurations.location` or `teamMembers[].locationConfigurations.location` instead.\
\
**locationConfigurations** object\[\]\
\
Meeting location configuration for event calendar\
\
Array \[\
\
**kind** stringrequired\
\
Type of meeting location. zoom\_conference/google\_conference/ms\_teams\_conference is not supported in event calendar type\
\
**Possible values:** \[`custom`, `zoom_conference`, `google_conference`, `inbound_call`, `outbound_call`, `physical`, `booker`, `ms_teams_conference`\]\
\
**Example:** `custom`\
\
**location** string\
\
Address for meeting location. Not applicable on "zoom\_conference", "google\_conference" and "ms\_teams\_conference" kind\
\
**Examples:**\
\
- Example 1\
- Example 2\
\
**Example:** `+14455550132`\
\
**Example:** `http://meet.google.com/your-meeting-location`\
\
**meetingId** string\
\
Unique ID used to select a specific meeting location\
\
**Example:** `my_conference_id`\
\
\]\
\
**slotDuration** number\
\
This controls the duration of the meeting\
\
**Default value:** `30`\
\
**slotDurationUnit** string\
\
Unit for slot duration.\
\
**Possible values:** \[`mins`, `hours`\]\
\
**slotInterval** number\
\
Slot interval reflects the amount of time the between booking slots that will be shown in the calendar.\
\
**Default value:** `30`\
\
**slotIntervalUnit** string\
\
Unit for slot interval.\
\
**Possible values:** \[`mins`, `hours`\]\
\
**slotBuffer** number\
\
Slot-Buffer is additional time that can be added after an appointment, allowing for extra time to wrap up\
\
**slotBufferUnit** string\
\
Unit for slot buffer.\
\
**Possible values:** \[`mins`, `hours`\]\
\
**preBuffer** number\
\
Pre-Buffer is additional time that can be added before an appointment, allowing for extra time to get ready\
\
**preBufferUnit** string\
\
Unit for pre-buffer.\
\
**Possible values:** \[`mins`, `hours`\]\
\
**appoinmentPerSlot** number\
\
Maximum bookings per slot (per user). Maximum seats per slot in case of Class Booking Calendar.\
\
**Default value:** `1`\
\
**appoinmentPerDay** number\
\
Number of appointments that can be booked for a given day\
\
**allowBookingAfter** number\
\
Minimum scheduling notice for events\
\
**allowBookingAfterUnit** string\
\
Unit for minimum scheduling notice\
\
**Possible values:** \[`hours`, `days`, `weeks`, `months`, `mins`\]\
\
**Example:** `days`\
\
**allowBookingFor** number\
\
Minimum number of days/weeks/months for which to allow booking events\
\
**allowBookingForUnit** string\
\
Unit for controlling the duration for which booking would be allowed for\
\
**Possible values:** \[`days`, `weeks`, `months`\]\
\
**Example:** `days`\
\
**openHours** object\[\]deprecated\
\
While we will support this property for backward compatibility, it is recommended to use 'Availability' APIs instead.\
\
Array \[\
\
**daysOfTheWeek** number\[\]required\
\
**Possible values:**`>= 0` and `<= 6`\
\
**hours** object\[\]required\
\
Array \[\
\
**openHour** numberrequired\
\
**Possible values:**`>= 0` and `<= 23`\
\
**openMinute** numberrequired\
\
**Possible values:**`>= 0` and `<= 60`\
\
**closeHour** numberrequired\
\
**Possible values:**`>= 0` and `<= 23`\
\
**closeMinute** numberrequired\
\
**Possible values:**`>= 0` and `<= 60`\
\
\]\
\
\]\
\
**enableRecurring** boolean\
\
Enable recurring appointments for the calendars. Please note that only one member should be added in the calendar to enable this\
\
**Default value:** `false`\
\
**recurring** object\
\
**freq** string\
\
**Possible values:** \[`DAILY`, `WEEKLY`, `MONTHLY`\]\
\
**count** number\
\
Number of recurrences\
\
**Possible values:**`<= 24`\
\
**bookingOption** string\
\
This setting contols what to do incase a recurring slot is unavailable\
\
**Possible values:** \[`skip`, `continue`, `book_next`\]\
\
**bookingOverlapDefaultStatus** string\
\
This setting contols what to do incase a recurring slot is unavailable\
\
**Possible values:** \[`confirmed`, `new`\]\
\
**formId** string\
\
**stickyContact** boolean\
\
**isLivePaymentMode** boolean\
\
**autoConfirm** boolean\
\
**Default value:** `true`\
\
**shouldSendAlertEmailsToAssignedMember** boolean\
\
**alertEmail** string\
\
**googleInvitationEmails** boolean\
\
**Default value:** `false`\
\
**allowReschedule** boolean\
\
**Default value:** `true`\
\
**allowCancellation** boolean\
\
**Default value:** `true`\
\
**shouldAssignContactToTeamMember** boolean\
\
**shouldSkipAssigningContactForExisting** boolean\
\
**notes** string\
\
**pixelId** string\
\
**formSubmitType** string\
\
**Possible values:** \[`RedirectURL`, `ThankYouMessage`\]\
\
**Default value:** `ThankYouMessage`\
\
**formSubmitRedirectURL** string\
\
**formSubmitThanksMessage** string\
\
**availabilityType** numberdeprecated\
\
While we will support this property for backward compatibility, it is not required anymore.\
\
**Possible values:** \[`0`, `1`\]\
\
**availabilities** object\[\]deprecated\
\
While we will support this property for backward compatibility, it is recommended to use 'Availability' APIs instead.\
\
Array \[\
\
**date** stringrequired\
\
Formulate the date string in the format of `<YYYY-MM-DD in local timezone>T00:00:00.000Z`.\
\
**Example:** `2023-09-24T00:00:00.000Z`\
\
**hours** object\[\]required\
\
Array \[\
\
**openHour** numberrequired\
\
**Possible values:**`>= 0` and `<= 23`\
\
**openMinute** numberrequired\
\
**Possible values:**`>= 0` and `<= 60`\
\
**closeHour** numberrequired\
\
**Possible values:**`>= 0` and `<= 23`\
\
**closeMinute** numberrequired\
\
**Possible values:**`>= 0` and `<= 60`\
\
\]\
\
**deleted** boolean\
\
**Default value:** `false`\
\
\]\
\
**guestType** string\
\
**Possible values:** \[`count_only`, `collect_detail`\]\
\
**consentLabel** string\
\
**calendarCoverImage** string\
\
**Example:** `https://path-to-image.com`\
\
**lookBusyConfig** object\
\
Look Busy Configuration\
\
**enabled** booleanrequired\
\
Apply Look Busy\
\
**Default value:** `false`\
\
**Example:** `true`\
\
**LookBusyPercentage** numberrequired\
\
Percentage of slots that will be hidden\
\
**id** stringrequired\
\
**Example:** `0TkCdp9PfvLeWKYRRvIz`\
\
\]

```json
{

  "calendars": [\
\
    {\
\
      "isActive": true,\
\
      "locationId": "ocQHyuzHvysMo5N5VsXc",\
\
      "groupId": "BqTwX8QFwXzpegMve9EQ",\
\
      "teamMembers": [\
\
        {\
\
          "userId": "ocQHyuzHvysMo5N5VsXc",\
\
          "priority": 0.5,\
\
          "isPrimary": true,\
\
          "locationConfigurations": [\
\
            {\
\
              "kind": "custom",\
\
              "location": "+14455550132",\
\
              "meetingId": "my_conference_id"\
\
            }\
\
          ]\
\
        }\
\
      ],\
\
      "eventType": "RoundRobin_OptimizeForAvailability",\
\
      "name": "test calendar",\
\
      "description": "this is used for testing",\
\
      "slug": "test1",\
\
      "widgetSlug": "test1",\
\
      "calendarType": "round_robin",\
\
      "widgetType": "classic",\
\
      "eventTitle": "{{contact.name}}",\
\
      "eventColor": "#039be5",\
\
      "locationConfigurations": [\
\
        {\
\
          "kind": "custom",\
\
          "location": "+14455550132",\
\
          "meetingId": "my_conference_id"\
\
        }\
\
      ],\
\
      "slotDuration": 30,\
\
      "slotDurationUnit": "mins",\
\
      "slotInterval": 30,\
\
      "slotIntervalUnit": "mins",\
\
      "slotBuffer": 0,\
\
      "slotBufferUnit": "mins",\
\
      "preBuffer": 0,\
\
      "preBufferUnit": "mins",\
\
      "appoinmentPerSlot": 1,\
\
      "appoinmentPerDay": 0,\
\
      "allowBookingAfter": 0,\
\
      "allowBookingAfterUnit": "days",\
\
      "allowBookingFor": 0,\
\
      "allowBookingForUnit": "days",\
\
      "enableRecurring": false,\
\
      "recurring": {\
\
        "freq": "DAILY",\
\
        "count": 0,\
\
        "bookingOption": "skip",\
\
        "bookingOverlapDefaultStatus": "confirmed"\
\
      },\
\
      "formId": "string",\
\
      "stickyContact": true,\
\
      "isLivePaymentMode": true,\
\
      "autoConfirm": true,\
\
      "shouldSendAlertEmailsToAssignedMember": true,\
\
      "alertEmail": "string",\
\
      "googleInvitationEmails": false,\
\
      "allowReschedule": true,\
\
      "allowCancellation": true,\
\
      "shouldAssignContactToTeamMember": true,\
\
      "shouldSkipAssigningContactForExisting": true,\
\
      "notes": "string",\
\
      "pixelId": "string",\
\
      "formSubmitType": "ThankYouMessage",\
\
      "formSubmitRedirectURL": "string",\
\
      "formSubmitThanksMessage": "string",\
\
      "guestType": "count_only",\
\
      "consentLabel": "string",\
\
      "calendarCoverImage": "https://path-to-image.com",\
\
      "lookBusyConfig": {\
\
        "enabled": true,\
\
        "LookBusyPercentage": 0\
\
      },\
\
      "id": "0TkCdp9PfvLeWKYRRvIz"\
\
    }\
\
  ]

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

Unauthorized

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
name: Authorizationtype: httpscopes: calendars.readonlyscheme: bearerbearerFormat: JWTin: headerdescription: Use the Access Token generated with user type as Sub-Account (OR) Private Integration Token of Sub-Account.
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
curl -L 'https://services.leadconnectorhq.com/calendars/?locationId=ve9EPM428h8vShlRW1KT&groupId=BqTwX8QFwXzpegMve9EQ&showDrafted=true' \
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

locationId — queryrequired

Version — headerrequired\-\-\-v3

Show optional parameters

groupId — query

showDrafted — query\-\-\-truefalse

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!