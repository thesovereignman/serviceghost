# GoHighLevel API — Service Ghost cheat sheet

**Brain dump:** curated scrapes live in [`research/ghl-docs/`](../research/ghl-docs/) (`INDEX.md` + `MANIFEST.json`).  
**Official API docs:** https://marketplace.gohighlevel.com/docs/  
**Help portal:** https://help.gohighlevel.com/support/home  
**API overview article:** https://help.gohighlevel.com/support/solutions/articles/48001060529-highlevel-api-documentation

## Canon fences

| Location | Use |
|----------|-----|
| **SG sales GHL** (`GHL_LOCATION_ID`) | Our pipeline, Gold/Silver dial queues, Launch Call ops |
| **Client GHL sub-accounts** | Job Capture installs, Ghost Agent tools — **never** point agent tools at sales |

## Auth (v2 / Lead Connector)

- **Base URL:** `https://services.leadconnectorhq.com`
- **Header:** `Authorization: Bearer <Private Integration Token>`
- **Header:** `Version: v3` (contacts upsert docs require `v3`)
- **Token type for contacts:** Sub-Account / location PIT (`contacts.write`)
- **V1 API:** end-of-support (2025-12-31). Do not build new V1 integrations.
- Prefer **Private Integration Token** for this internal Hub sync (not Marketplace OAuth).

## Rate limits (API 2.0)

- Burst: **100 requests / 10 seconds** per Marketplace app per resource (Location/Company)
- Daily: **200,000** / day per resource
- Headers: `X-RateLimit-*` on responses

## Contacts — upsert (Gold/Silver sync)

```
POST /contacts/upsert
```

Key body fields: `locationId` (required), `name`, `phone`, `email`, `companyName`, `address1`, `city`, `website`, `tags[]`, `customFields[]`.

**Tags warning:** sending `tags` on upsert **overwrites all tags**. Prefer upsert without tags, then **Add Tags** endpoint for `Gold` / `Silver`.

**Custom fields:** pass `{ key: "presence_score", fieldValue: "72" }` (or `id`). Founder must create matching custom fields in the sales location (see [`GHL-DIAL-QUEUE.md`](GHL-DIAL-QUEUE.md)).

## Hub → sales sync (this repo)

Env:

- `GHL_PIT_TOKEN` — Private Integration Token (sales location)
- `GHL_LOCATION_ID` — SG sales location id
- `GHL_SYNC_ENABLED=true` — gate production writes

Code: `lib/ghl/*` · triggered after Apify qualify when tier ∈ {gold, silver} and phone present.

## Sales pipeline stages (minimum)

`Lead → Scorecard sent → Launch Call booked → Assessment → Won A/B/C → Deposit → Install → Live → Retained`

## Related

- Snapshot / client install: [`GHL-SNAPSHOT-RUNBOOK.md`](GHL-SNAPSHOT-RUNBOOK.md)
- Integration design: [`omega-venture/GHL-INTEGRATION.md`](omega-venture/GHL-INTEGRATION.md)
- Dial queue founder checklist: [`GHL-DIAL-QUEUE.md`](GHL-DIAL-QUEUE.md)
