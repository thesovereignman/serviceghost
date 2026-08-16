---
source: https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/li-get-ad-analytics
scraped_at: 2026-08-16T08:52:38Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/li-get-ad-analytics/#__docusaurus_skipToContent_fallback)

Version: v3

# Get ad analytics

```
GET https://services.leadconnectorhq.com/ad-publishing/linkedin/reporting
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Retrieve LinkedIn Ads analytics data with configurable pivot and time grouping

### Requirements

#### Scope(s)

`adPublishing.readonly`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/li-get-ad-analytics/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`2021-07-28`\]

API Version

**Example:** `2021-07-28`

### Query Parameters

**locationId** stringrequired

Location ID

**Example:** `loc_abc123`

**pivot** string

**Possible values:** \[`ACCOUNT`, `CAMPAIGN`, `CAMPAIGN_GROUP`, `CREATIVE`\]

Analytics pivot type

Default value:`ACCOUNT`

**Example:** `ACCOUNT`

**groupBy** string

**Possible values:** \[`day`, `month`, `year`\]

Time granularity for analytics

Default value:`day`

**Example:** `day`

**startDate** stringrequired

Start date in yyyy-mm-dd format

**Example:** `2024-01-01`

**endDate** stringrequired

End date in yyyy-mm-dd format

**Example:** `2024-01-31`

**entityUrns** string

Comma-separated list of entity URNs

**Example:** `urn:li:sponsoredCampaign:123,urn:li:sponsoredCampaign:456`

**fields** string\[\]

**Possible values:** \[`clicks`, `oneClickLeads`, `costInLocalCurrency`, `impressions`, `costInUsd`, `ctr`, `cpc`, `cpm`, `cpl`, `externalWebsitePostClickConversions`, `conversionRate`\]

Reporting fields. Pass as comma-separated values on the wire (e.g. ?fields=impressions,clicks).

**Example:**`["impressions","clicks","costInUsd"]`

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/ad-publishing/li-get-ad-analytics/\#responses "Direct link to Responses")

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
curl -L 'https://services.leadconnectorhq.com/ad-publishing/linkedin/reporting?locationId=loc_abc123&pivot=ACCOUNT&groupBy=day&startDate=2024-01-01&endDate=2024-01-31&entityUrns=urn%3Ali%3AsponsoredCampaign%3A123%2Curn%3Ali%3AsponsoredCampaign%3A456&fields=impressions%2Cclicks%2CcostInUsd' \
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

startDate — queryrequired

endDate — queryrequired

Version — headerrequired\-\-\-2021-07-28

Show optional parameters

pivot — query\-\-\-ACCOUNTCAMPAIGNCAMPAIGN\_GROUPCREATIVE

groupBy — query\-\-\-daymonthyear

entityUrns — query

fields — queryclicksoneClickLeadscostInLocalCurrencyimpressionscostInUsdctrcpccpmcplexternalWebsitePostClickConversionsconversionRate

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!