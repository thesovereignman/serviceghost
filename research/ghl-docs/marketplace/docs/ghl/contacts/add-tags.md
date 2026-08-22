---
source: https://marketplace.gohighlevel.com/docs/ghl/contacts/add-tags
section: marketplace
scraped_at: 2026-08-16T08:24:25Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/contacts/add-tags/#__docusaurus_skipToContent_fallback)

Version: v3

# Add Tags

```
POST https://services.leadconnectorhq.com/contacts/:contactId/tags
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Add Tags

### Requirements

#### Scope(s)

`contacts.write`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/contacts/add-tags/\#request "Direct link to request")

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

**tags** string\[\]required

List of tags to add or remove

**Example:**`["minim","velit magna"]`

```json
{

  "tags": [\
\
    "minim",\
\
    "velit magna"\
\
  ]

}
```

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/contacts/add-tags/\#responses "Direct link to Responses")

- 201
- 400
- 401
- 422

Successful response

- application/json

- Schema
- Example (auto)

**Schema**

**tags** string\[\]

Current tags on the contact after the operation

**Example:**`["minim","velit magna"]`

```json
{

  "tags": [\
\
    "minim",\
\
    "velit magna"\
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
curl -L 'https://services.leadconnectorhq.com/contacts/ve9EPM428h8vShlRW1KT/tags' \
-H 'Content-Type: application/json' \
-H 'Accept: application/json' \
-H 'Version: v3' \
-H 'Authorization: Bearer <Authorization>' \
-d '{
  "tags": [\
    "minim",\
    "velit magna"\
  ]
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
  "tags": [\
    "minim",\
    "velit magna"\
  ]
}
```

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!