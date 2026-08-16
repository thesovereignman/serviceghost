---
source: https://marketplace.gohighlevel.com/docs/ghl/locations/get-location
scraped_at: 2026-08-16T08:36:06Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/locations/get-location/#__docusaurus_skipToContent_fallback)

Version: v3

# Get Sub-Account (Formerly Location)

```
GET https://services.leadconnectorhq.com/locations/:locationId
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Get details of a Sub-Account (Formerly Location) by passing the sub-account id

### Requirements

#### Scope(s)

`locations.readonly`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token``Agency Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/locations/get-location/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`v3`\]

API Version

### Path Parameters

**locationId** stringrequired

Location Id

**Example:** `ve9EPM428h8vShlRW1KT`

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/locations/get-location/\#responses "Direct link to Responses")

- 200
- 400
- 401
- 422

Successful response

- application/json

- Schema
- Example (auto)

**Schema**

**location** object

**id** string

**Example:** `ve9EPM428h8vShlRW1KT`

**companyId** string

**Example:** `5DP4iH6HLkQsiKESj6rh`

**name** string

**Example:** `dentist`

**domain** string

**Example:** `test.msgsndr.com`

**address** string

**Example:** `ganthi nagar, gyanbabu chauk motihati`

**city** string

**Example:** `motihari`

**state** string

**Example:** `Loca`

**logoUrl** string

**Example:** `https://dummyimage.com/o/locationPhotos%2Fve9EPM428h8vShlRW1KT.jpeg`

**country** string

**Example:** `IN`

**postalCode** string

**Example:** `567654`

**website** string

**Example:** `https://gohighlevel.com/`

**timezone** string

**Example:** `America/Chicago`

**firstName** string

**Example:** `Dr. Rane`

**lastName** string

**Example:** `deo`

**email** string

**Example:** `rane@due.com`

**phone** string

**Example:** `+919039160788`

**business** object

**name** string

**Example:** `dentist`

**address** string

**Example:** `MIG 14, Delhi`

**city** string

**Example:** `delhi`

**state** string

**Example:** `delhi`

**country** string

**Example:** `IN`

**postalCode** string

**Example:** `567654`

**website** string

**Example:** `https://gohighlevel.com/`

**timezone** string

**Example:** `America/Chicago`

**logoUrl** string

**Example:** `https://dummyimage.com/o/locationPhotos%2Fve9EPM428h8vShlRW1KT.jpeg`

**social** object

**facebookUrl** string

Facebook URL

**Example:** `https://www.facebook.com/`

**googlePlus** string

Googleplus URL

**Example:** `https://www.googleplus.com/`

**linkedIn** string

LinkedIn URL

**Example:** `https://www.linkedIn.com/`

**foursquare** string

Foursquare URL

**Example:** `https://www.foursquare.com/`

**twitter** string

Twitter URL

**Example:** `https://www.foutwitterrsquare.com/`

**yelp** string

Yelp URL

**Example:** `https://www.yelp.com/`

**instagram** string

Instagram URL

**Example:** `https://www.instagram.com/`

**youtube** string

Instagram URL

**Example:** `https://www.youtube.com/`

**pinterest** string

Instagram URL

**Example:** `https://www.pinterest.com/`

**blogRss** string

Instagram URL

**Example:** `https://www.blogRss.com/`

**googlePlacesId** string

Google Business Places ID

**Example:** `ChIJJGPdVbQTrjsRGUkefteUeFk`

**settings** object

**allowDuplicateContact** boolean

**Example:** `false`

**allowDuplicateOpportunity** boolean

**Example:** `false`

**allowFacebookNameMerge** boolean

**Example:** `false`

**disableContactTimezone** boolean

**Example:** `false`

**reseller** object

```json
{

  "location": {

    "id": "ve9EPM428h8vShlRW1KT",

    "companyId": "5DP4iH6HLkQsiKESj6rh",

    "name": "dentist",

    "domain": "test.msgsndr.com",

    "address": "ganthi nagar, gyanbabu chauk motihati",

    "city": "motihari",

    "state": "Loca",

    "logoUrl": "https://dummyimage.com/o/locationPhotos%2Fve9EPM428h8vShlRW1KT.jpeg",

    "country": "IN",

    "postalCode": "567654",

    "website": "https://gohighlevel.com/",

    "timezone": "America/Chicago",

    "firstName": "Dr. Rane",

    "lastName": "deo",

    "email": "rane@due.com",

    "phone": "+919039160788",

    "business": {

      "name": "dentist",

      "address": "MIG 14, Delhi",

      "city": "delhi",

      "state": "delhi",

      "country": "IN",

      "postalCode": "567654",

      "website": "https://gohighlevel.com/",

      "timezone": "America/Chicago",

      "logoUrl": "https://dummyimage.com/o/locationPhotos%2Fve9EPM428h8vShlRW1KT.jpeg"

    },

    "social": {

      "facebookUrl": "https://www.facebook.com/",

      "googlePlus": "https://www.googleplus.com/",

      "linkedIn": "https://www.linkedIn.com/",

      "foursquare": "https://www.foursquare.com/",

      "twitter": "https://www.foutwitterrsquare.com/",

      "yelp": "https://www.yelp.com/",

      "instagram": "https://www.instagram.com/",

      "youtube": "https://www.youtube.com/",

      "pinterest": "https://www.pinterest.com/",

      "blogRss": "https://www.blogRss.com/",

      "googlePlacesId": "ChIJJGPdVbQTrjsRGUkefteUeFk"

    },

    "settings": {

      "allowDuplicateContact": false,

      "allowDuplicateOpportunity": false,

      "allowFacebookNameMerge": false,

      "disableContactTimezone": false

    },

    "reseller": {}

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
name: Authorizationtype: httpscopes: locations.readonlyscheme: bearerbearerFormat: JWTin: headerdescription: Use the Access Token generated with user type as Sub-Account (OR) Private Integration Token of Sub-Account.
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
curl -L 'https://services.leadconnectorhq.com/locations/ve9EPM428h8vShlRW1KT' \
-H 'Accept: application/json' \
-H 'Authorization: Bearer <Authorization>'
```

RequestCollapse all

Base URL

Edit

https://services.leadconnectorhq.com

Auth

Security SchemeLocation-AccessAgency-Access

Bearer Token

Parameters

locationId — pathrequired

Version — headerrequired\-\-\-v3

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!