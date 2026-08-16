# Hub → GoHighLevel integration

**Status:** Implemented for Gold/Silver dial sync (2026-08-16).  
**CRM:** **GHL sales location** is SG sales system of record. Attio deprecated (`docs/ATTIO.md`).

## Goals

1. Sales location = operator pipeline + Gold/Silver dial queues + Launch Call ops.  
2. Qualified Hub prospects upsert into sales GHL without CSV glue.  
3. Client fulfillment remains snapshot clone in **client** GHL sub-accounts.

## Live path

```
Apify scrape → Hub prospects → PageSpeed + presence score
  → tier gold|silver|skip
  → if gold/silver + phone: POST /contacts/upsert + Add Tags (Gold|Silver)
  → Jeth dials smart lists in sales GHL
```

Code: `lib/ghl/` · env `GHL_PIT_TOKEN` · `GHL_LOCATION_ID` · `GHL_SYNC_ENABLED`  
Checklist: [`docs/GHL-DIAL-QUEUE.md`](../GHL-DIAL-QUEUE.md) · API cheat: [`docs/GHL-API.md`](../GHL-API.md)

## Tags + custom fields

| Hub | GHL |
|-----|-----|
| `qualificationTier=gold` | tag `Gold` + custom `qualification_tier` |
| `qualificationTier=silver` | tag `Silver` + custom `qualification_tier` |
| `qualificationScore` | custom `presence_score` |
| prospect `id` | custom `hub_prospect_id` |
| `niche` / `city` | custom `niche` / `source_city` |
| `skip` | **not synced** |

## Fence

Ghost Agent / snapshot installs never use the sales location PIT.

## Inbound

Keep `/api/crm-webhook` for optional GHL → Hub tenant provisioning (`CRM_WEBHOOK_SECRET`).
