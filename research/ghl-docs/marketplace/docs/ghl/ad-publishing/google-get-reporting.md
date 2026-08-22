---
source: https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-get-reporting
scraped_at: 2026-08-16T08:50:54Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-get-reporting/#__docusaurus_skipToContent_fallback)

Version: v3

# Get reporting data

```
GET https://services.leadconnectorhq.com/ad-publishing/google/reporting
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Retrieve aggregated Google Ads reporting metrics for a location

### Requirements

#### Scope(s)

`adPublishing.readonly`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-get-reporting/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`2021-07-28`\]

API Version

**Example:** `2021-07-28`

### Query Parameters

**locationId** stringrequired

Location identifier

**Example:** `fRMewNQIxSyZ5R4nQyit`

**fields** string\[\]required

**Possible values:** \[`impressions`, `clicks`, `cost_micros`, `average_cpc`, `conversions`, `average_cpm`, `cost_per_conversion`, `ctr`\]

Reporting fields. Pass as comma-separated values on the wire (e.g. ?fields=impressions,clicks).

**Example:**`["impressions","clicks","cost_micros"]`

**groupBy** string

**Possible values:** \[`date`, `week`, `month`\]

Group by period

**Example:** `month`

**startDate** stringrequired

Report start date

**Example:** `2022-01-11`

**endDate** stringrequired

Report end date

**Example:** `2022-01-31`

**type** stringrequired

**Possible values:** \[`AD_MANAGER`, `INTEGRATION`\]

Integration type

**Example:** `INTEGRATION`

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/google-get-reporting/\#responses "Direct link to Responses")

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
curl -L 'https://services.leadconnectorhq.com/ad-publishing/google/reporting?locationId=fRMewNQIxSyZ5R4nQyit&fields=impressions%2Cclicks%2Ccost_micros&groupBy=month&startDate=2022-01-11&endDate=2022-01-31&type=INTEGRATION' \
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

fields — queryrequiredimpressionsclickscost\_microsaverage\_cpcconversionsaverage\_cpmcost\_per\_conversionctr

startDate — queryrequired

endDate — queryrequired

type — queryrequired\-\-\-AD\_MANAGERINTEGRATION

Version — headerrequired\-\-\-2021-07-28

Show optional parameters

groupBy — query\-\-\-dateweekmonth

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!