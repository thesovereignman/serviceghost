---
source: https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-create-offline-user-list-job
scraped_at: 2026-08-16T08:48:53Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-create-offline-user-list-job/#__docusaurus_skipToContent_fallback)

Version: v3

# Create offline user list job

```
POST https://services.leadconnectorhq.com/ad-publishing/google/segments/offline-user-list-job
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Create a job to upload users to a Google customer match list

### Requirements

#### Scope(s)

`adPublishing.write`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-create-offline-user-list-job/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`2021-07-28`\]

API Version

**Example:** `2021-07-28`

- application/json

- Body
- Example (auto)

### Body **required**

**locationId** stringrequired

Location identifier

**Example:** `loc_abc123`

**smartListIds** string\[\]

Smart list IDs

**Example:**`["sl_123"]`

**csvPath** string

CSV file path

**Example:**`/uploads/users.csv`

**userListId** string

User list identifier

**Example:** `ul_123`

**isDynamic** boolean

Dynamic list flag

**Example:** `false`

```json
{

  "locationId": "loc_abc123",

  "smartListIds": [\
\
    "sl_123"\
\
  ],

  "csvPath": "/uploads/users.csv",

  "userListId": "ul_123",

  "isDynamic": false

}
```

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-create-offline-user-list-job/\#responses "Direct link to Responses")

- 201
- 400
- 401
- 422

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

Unprocessable Entity

- application/json

- Schema
- Example (auto)

**Schema**

**statusCode** number

**Example:** `422`

**message** string\[\]

**Example:**`["Unprocessable Entity"]`

**error** string

**Example:** `Unprocessable Entity`

```json
{

  "statusCode": 422,

  "message": [\
\
    "Unprocessable Entity"\
\
  ],

  "error": "Unprocessable Entity"

}
```

## Share your feedback

★★★★★

#### Authorization: Authorization

```
name: Authorizationtype: httpscopes: adPublishing.writescheme: bearerbearerFormat: JWTin: headerdescription: Use the Access Token generated with user type as Sub-Account (OR) Private Integration Token of Sub-Account.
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
curl -L 'https://services.leadconnectorhq.com/ad-publishing/google/segments/offline-user-list-job' \
-H 'Content-Type: application/json' \
-H 'Version: 2021-07-28' \
-H 'Authorization: Bearer <Authorization>' \
-d '{
  "locationId": "loc_abc123",
  "smartListIds": [\
    "sl_123"\
  ],
  "csvPath": "/uploads/users.csv",
  "userListId": "ul_123",
  "isDynamic": false
}'
```

RequestCollapse all

Base URL

Edit

https://services.leadconnectorhq.com

Auth

Bearer Token

Parameters

Version — headerrequired\-\-\-2021-07-28

Body required

```json
{
  "locationId": "loc_abc123",
  "smartListIds": [\
    "sl_123"\
  ],
  "csvPath": "/uploads/users.csv",
  "userListId": "ul_123",
  "isDynamic": false
}
```

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!