---
source: https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-delete-ad
scraped_at: 2026-08-16T08:44:56Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-delete-ad/#__docusaurus_skipToContent_fallback)

Version: v3

# Delete ad

```
DELETE https://services.leadconnectorhq.com/ad-publishing/facebook/ads/:adId
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Delete a Facebook ad by ID

### Requirements

#### Scope(s)

`adPublishing.write`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-delete-ad/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`2021-07-28`\]

API Version

**Example:** `2021-07-28`

### Path Parameters

**adId** stringrequired

Ad identifier

**Example:** `507f1f77bcf86cd799439013`

- application/json

- Body
- Example (auto)

### Body **required**

**locationId** stringrequired

Location identifier

**Example:** `HChooFuiyPpVYzeJ4HMe`

```json
{

  "locationId": "HChooFuiyPpVYzeJ4HMe"

}
```

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/fb-delete-ad/\#responses "Direct link to Responses")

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
curl -L -X DELETE 'https://services.leadconnectorhq.com/ad-publishing/facebook/ads/507f1f77bcf86cd799439013' \
-H 'Content-Type: application/json' \
-H 'Version: 2021-07-28' \
-H 'Authorization: Bearer <Authorization>' \
-d '{
  "locationId": "HChooFuiyPpVYzeJ4HMe"
}'
```

RequestCollapse all

Base URL

Edit

https://services.leadconnectorhq.com

Auth

Bearer Token

Parameters

adId — pathrequired

Version — headerrequired\-\-\-2021-07-28

Body required

```json
{
  "locationId": "HChooFuiyPpVYzeJ4HMe"
}
```

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!