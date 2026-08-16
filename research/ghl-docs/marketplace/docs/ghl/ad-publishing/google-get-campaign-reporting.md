---
source: https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-get-campaign-reporting
scraped_at: 2026-08-16T08:50:31Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-get-campaign-reporting/#__docusaurus_skipToContent_fallback)

Version: v3

# Get campaign reporting

```
GET https://services.leadconnectorhq.com/ad-publishing/google/reporting/campaign/:campaignId
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Retrieve reporting metrics for a specific Google campaign

### Requirements

#### Scope(s)

`adPublishing.readonly`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-get-campaign-reporting/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`2021-07-28`\]

API Version

**Example:** `2021-07-28`

### Path Parameters

**campaignId** stringrequired

Campaign identifier

**Example:** `507f1f77bcf86cd799439011`

### Query Parameters

**locationId** stringrequired

Location identifier

**Example:** `fRMewNQIxSyZ5R4nQyit`

**startDate** stringrequired

Report start date

**Example:** `2022-01-11`

**endDate** stringrequired

Report end date

**Example:** `2022-01-31`

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-get-campaign-reporting/\#responses "Direct link to Responses")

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
curl -L 'https://services.leadconnectorhq.com/ad-publishing/google/reporting/campaign/507f1f77bcf86cd799439011?locationId=fRMewNQIxSyZ5R4nQyit&startDate=2022-01-11&endDate=2022-01-31' \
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

campaignId — pathrequired

locationId — queryrequired

startDate — queryrequired

endDate — queryrequired

Version — headerrequired\-\-\-2021-07-28

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!