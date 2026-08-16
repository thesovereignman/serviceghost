---
source: https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-get-entity
scraped_at: 2026-08-16T08:45:49Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-get-entity/#__docusaurus_skipToContent_fallback)

Version: v3

# Get entities

```
GET https://services.leadconnectorhq.com/ad-publishing/facebook/entity
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Retrieve Facebook campaigns, adsets, or ads based on entity type

### Requirements

#### Scope(s)

`adPublishing.readonly`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-get-entity/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`2021-07-28`\]

API Version

**Example:** `2021-07-28`

### Query Parameters

**locationId** stringrequired

Location identifier

**Example:** `loc_abc123`

**type** stringrequired

**Possible values:** \[`AD_MANAGER`, `INTEGRATION`\]

Integration source type

**Example:** `AD_MANAGER`

**next** string

Pagination cursor

**Example:** `cursor_abc`

**fetchAll** string

Fetch all entities

**Example:** `true`

**campaignId** string

Campaign identifier

**Example:** `camp_123`

**adSetId** string

Ad set identifier

**Example:** `adset_123`

**entityType** stringrequired

**Possible values:** \[`CAMPAIGN`, `ADSET`, `AD`\]

Entity type to fetch

**Example:** `CAMPAIGN`

**searchId** string

Search identifier

**Example:** `search_123`

**selectedAdAccountId** string

Selected ad account ID

**Example:** `act_123456`

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-get-entity/\#responses "Direct link to Responses")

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
curl -L 'https://services.leadconnectorhq.com/ad-publishing/facebook/entity?locationId=loc_abc123&type=AD_MANAGER&next=cursor_abc&fetchAll=true&campaignId=camp_123&adSetId=adset_123&entityType=CAMPAIGN&searchId=search_123&selectedAdAccountId=act_123456' \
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

locationId — queryrequired

type — queryrequired\-\-\-AD\_MANAGERINTEGRATION

entityType — queryrequired\-\-\-CAMPAIGNADSETAD

Version — headerrequired\-\-\-2021-07-28

Show optional parameters

next — query

fetchAll — query

campaignId — query

adSetId — query

searchId — query

selectedAdAccountId — query

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!