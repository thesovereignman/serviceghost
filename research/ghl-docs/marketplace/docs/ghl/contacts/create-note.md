---
source: https://marketplace.gohighlevel.com/docs/ghl/contacts/create-note
section: marketplace
scraped_at: 2026-08-16T08:24:48Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/contacts/create-note/#__docusaurus_skipToContent_fallback)

Version: v3

# Create Note

```
POST https://services.leadconnectorhq.com/contacts/:contactId/notes
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Create Note

### Requirements

#### Scope(s)

`contacts.write`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/contacts/create-note/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`v3`\]

API Version

**Example:** `v3`

### Path Parameters

**contactId** stringrequired

Contact Id

**Example:** `ve9EPM428h8vShlRW1KT`

- application/json

- Body
- Example (auto)

### Body **required**

**userId** string

User Id of the note author

**Example:** `GCs5KuzPqTls7vWclkEV`

**body** stringrequired

Body content of the note

**Example:** `lorem ipsum`

**title** string

Title of the note

**Example:** `Follow-up summary`

**color** string

Hex color code for the note

**Example:**`#FFAA00`

**pinned** boolean

Whether the note is pinned

**Example:** `false`

```json
{

  "userId": "GCs5KuzPqTls7vWclkEV",

  "body": "lorem ipsum",

  "title": "Follow-up summary",

  "color": "#FFAA00",

  "pinned": false

}
```

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/contacts/create-note/\#responses "Direct link to Responses")

- 201
- 400
- 401
- 422

Successful response

- application/json

- Schema
- Example (auto)

**Schema**

**note** object

Note details

**id** string

Unique identifier of the note

**Example:** `HGPcayliwcdoUFzvbTok`

**body** string

Body content of the note

**Example:** `lorem ipsum`

**userId** string

User Id of the note author

**Example:** `TUcmRxWrjqzJS8EjkxNK`

**dateAdded** string

Date the note was added (ISO 8601 format)

**Example:** `2021-07-08T12:02:11.285Z`

**contactId** string

Contact Id associated with the note

**Example:** `TUcmRxWrjqzJS8EjkxNK`

**title** string

Title of the note

**Example:** `Follow-up summary`

**color** string

Hex color code for the note

**Example:**`#FFAA00`

**pinned** boolean

Whether the note is pinned

**Example:** `false`

```json
{

  "note": {

    "id": "HGPcayliwcdoUFzvbTok",

    "body": "lorem ipsum",

    "userId": "TUcmRxWrjqzJS8EjkxNK",

    "dateAdded": "2021-07-08T12:02:11.285Z",

    "contactId": "TUcmRxWrjqzJS8EjkxNK"

  }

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
name: Authorizationtype: httpscopes: contacts.writescheme: bearerbearerFormat: JWTin: headerdescription: Use the Access Token generated with user type as Sub-Account (OR) Private Integration Token of Sub-Account.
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
curl -L 'https://services.leadconnectorhq.com/contacts/ve9EPM428h8vShlRW1KT/notes' \
-H 'Content-Type: application/json' \
-H 'Accept: application/json' \
-H 'Version: v3' \
-H 'Authorization: Bearer <Authorization>' \
-d '{
  "userId": "GCs5KuzPqTls7vWclkEV",
  "body": "lorem ipsum",
  "title": "Follow-up summary",
  "color": "#FFAA00",
  "pinned": false
}'
```

RequestCollapse all

Base URL

Edit

https://services.leadconnectorhq.com

Auth

Bearer Token

Parameters

contactId — pathrequired

Version — headerrequired\-\-\-v3

Body required

```json
{
  "userId": "GCs5KuzPqTls7vWclkEV",
  "body": "lorem ipsum",
  "title": "Follow-up summary",
  "color": "#FFAA00",
  "pinned": false
}
```

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!