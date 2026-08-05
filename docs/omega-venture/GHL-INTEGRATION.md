# Hub → GoHighLevel integration (document now — implement after 2A file move)

**Status:** Spec only. Not blocking workspace consolidation.  
**CRM:** GHL is system of record. No Twenty/Espo/SuiteCRM.

## Goals

1. Sales location stays the operator’s pipeline + Launch Call calendar.  
2. Qualified Hub prospects / form leads upsert into GHL without CSV glue.  
3. Client fulfillment remains snapshot clone in GHL sub-accounts.

## Phase checklist (implement later)

1. **Private Integration Token** for the **sales** location (SG pipeline).  
2. On prospect `qualified` / marketing form lead:  
   - Upsert GHL **contact**  
   - Create/update **opportunity**  
   - Apply tags: `website_first` / `bundle` (Job Capture) / `ai_agent_first`  
3. **Calendar:** Launch Call booking link on contact success + setter packs.  
4. Keep existing Hub `/api/crm-webhook` as **inbound** GHL → tenants when needed.

## Non-goals (this doc)

- Building the sync code in pass 2A  
- Replacing GHL with another CRM  
- Auto-publishing SMS/email without human approve  

## Dependencies

- Workspace tree live under `8. Service Ghost/`  
- First manual installs working (snapshot + calendar) preferred before API sync  

## Related

`../00_Vision/VISION.md` · `../HOT-CODE.md` · Hub repo `app/api/crm-webhook`
