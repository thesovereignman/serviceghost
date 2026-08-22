---
source: https://marketplace.gohighlevel.com/docs/ghl/associations/create-association
scraped_at: 2026-08-16T08:55:16Z
---

[Skip to main content](https://marketplace.gohighlevel.com/docs/ghl/associations/create-association/#__docusaurus_skipToContent_fallback)

Version: v3

# Create Association

```
POST https://services.leadconnectorhq.com/associations/
```

Copy for LLMView as MarkdownOpen in ClaudeOpen in ChatGPTOpen in Cursor

Allow you to create contact - contact , contact - custom objects associations, will add more in the future.Documentation Link - [https://doc.clickup.com/8631005/d/h/87cpx-293776/cd0f4122abc04d3](https://doc.clickup.com/8631005/d/h/87cpx-293776/cd0f4122abc04d3)

### Requirements

#### Scope(s)

`associations.write`

#### Auth Method(s)

`OAuth Access Token``Private Integration Token`

#### Token Type(s)

`Sub-Account Token`

## Request [​](https://marketplace.gohighlevel.com/docs/ghl/associations/create-association/\#request "Direct link to request")

### Header Parameters

**Version** stringrequired

**Possible values:** \[`v3`\]

API Version

- application/json

- Body
- Example (auto)

### Body **required**

**locationId** stringrequired

**Example:** `string`

**key** stringrequired

Association's Unique key

**Example:** `student_teacher`

**firstObjectLabel** objectrequired

First Objects Association Label (custom\_objects.children)

**Example:** `student`

**firstObjectKey** objectrequired

First Objects Key

**Example:** `custom_objects.children`

**secondObjectLabel** objectrequired

Second Object Association Label (contact)

**Example:** `Teacher`

**secondObjectKey** objectrequired

Second Objects Key

**Example:** `contact`

```json
{

  "locationId": "string",

  "key": "student_teacher",

  "firstObjectLabel": "student",

  "firstObjectKey": "custom_objects.children",

  "secondObjectLabel": "Teacher",

  "secondObjectKey": "contact"

}
```

## Responses [​](https://marketplace.gohighlevel.com/docs/ghl/associations/create-association/\#responses "Direct link to Responses")

- 201
- 400
- 401
- 422

Successful response

- application/json

- Schema
- Example (auto)

**Schema**

**locationId** stringrequired

**Example:** `string`

**id** stringrequired

**Example:** `ve9EPM428h8vShlRW1KT`

**key** stringrequired

First Objects Association Label (custom\_objects.children)

**Example:** `student`

**firstObjectLabel** objectrequired

First Objects Association Label (custom\_objects.children)

**Example:** `student`

**firstObjectKey** objectrequired

First Objects Key

**Example:** `custom_objects.children`

**secondObjectLabel** objectrequired

Second Object Association Label (contact)

**Example:** `Teacher`

**secondObjectKey** objectrequired

Second Objects Key

**Example:** `contact`

**associationType** objectrequired

Association Type can be USER\_DEFINED or SYSTEM\_DEFINED

**Example:** `USER_DEFINED`

```json
{

  "locationId": "string",

  "id": "ve9EPM428h8vShlRW1KT",

  "key": "student",

  "firstObjectLabel": "student",

  "firstObjectKey": "custom_objects.children",

  "secondObjectLabel": "Teacher",

  "secondObjectKey": "contact",

  "associationType": "USER_DEFINED"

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
name: Authorizationtype: httpscopes: associations.writescheme: bearerbearerFormat: JWTin: headerdescription: Use the Access Token generated with user type as Sub-Account (OR) Private Integration Token of Sub-Account.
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
curl -L 'https://services.leadconnectorhq.com/associations/' \
-H 'Content-Type: application/json' \
-H 'Accept: application/json' \
-H 'Authorization: Bearer <Authorization>' \
-d '{
  "locationId": "string",
  "key": "student_teacher",
  "firstObjectLabel": "student",
  "firstObjectKey": "custom_objects.children",
  "secondObjectLabel": "Teacher",
  "secondObjectKey": "contact"
}'
```

RequestCollapse all

Base URL

Edit

https://services.leadconnectorhq.com

Auth

Bearer Token

Parameters

Version — headerrequired\-\-\-v3

Body required

```json
{
  "locationId": "string",
  "key": "student_teacher",
  "firstObjectLabel": "student",
  "firstObjectKey": "custom_objects.children",
  "secondObjectLabel": "Teacher",
  "secondObjectKey": "contact"
}
```

Send API Request

ResponseClear

Click the `Send API Request` button above and see the response here!