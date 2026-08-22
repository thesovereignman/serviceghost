---
source: https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-get-instagram-accounts
scraped_at: 2026-08-16T08:46:40Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-get-instagram-accounts/#__docusaurus_skipToContent_fallback)

Version: v3

# Get Instagram accounts for page

```
GET https://services.leadconnectorhq.com/ad-publishing/facebook/page/:pageId/instagram
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Retrieve Instagram accounts linked to a specific Facebook page

### Requirements

#### Scope(s)

`adPublishing.readonly`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-get-instagram-accounts/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`2021-07-28`\]

API Version

**Example:** `2021-07-28`

### Path Parameters

**pageId** stringrequired

Facebook page identifier

**Example:** `103456789012345`

### Query Parameters

**locationId** stringrequired

Location identifier

**Example:** `HChooFuiyPpVYzeJ4HMe`

**type** string

**Possible values:** \[`INTEGRATION`, `AD_MANAGER`\]

Integration type

**Example:** `INTEGRATION`

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-get-instagram-accounts/\#responses "Direct link to Responses")

- 200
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
name: Authorizationtype: httpscopes: adPublishing.readonlyscheme: bearerbearerFormat: JWTin: headerdescription: Use the Access Token generated with user type as Sub-Account (OR) Private Integration Token of Sub-Account.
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
curl -L 'https://services.leadconnectorhq.com/ad-publishing/facebook/page/103456789012345/instagram?locationId=HChooFuiyPpVYzeJ4HMe&type=INTEGRATION' \
-H 'Version: 2021-07-28' \
-H 'Authorization: Bearer <Authorization>'
```

RequestCollapse all

Base URL

Edit

https://services.leadconnectorhq.com

Auth

Bearer Token

Parameters

pageId — pathrequired

locationId — queryrequired

Version — headerrequired\-\-\-2021-07-28

Show optional parameters

type — query\-\-\-INTEGRATIONAD\_MANAGER

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!