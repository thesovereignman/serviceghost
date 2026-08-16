# HighLevel docs brain

_Generated 2026-08-16 09:35 UTC_

Curated scrapes of HighLevel help + Marketplace API docs for Service Ghost agents.
Operator cheat sheet: [`docs/GHL-API.md`](../../docs/GHL-API.md).

## Coverage

| Source | Mapped URLs | Scraped OK | Notes |
|--------|-------------|------------|-------|
| Marketplace API (`marketplace.gohighlevel.com/docs`) | 535 | 225 | Prefer non-versioned OpenAPI pages |
| Help portal priority | 750 (of 3987 articles) | 243 | Full help site exceeds Firecrawl credits; priority set first |
| **Total** | — | **468** OK / 0 fail | See `MANIFEST.json` |

On-disk markdown pages (excl. INDEX): **469**

## Critical pages present

- `help/support/solutions/articles/155000000521-how-to-use-custom-fields-for-opportunities.md`
- `help/support/solutions/articles/155000001241-filtering-opportunities.md`
- `help/support/solutions/articles/155000001241-how-to-filter-opportunities.md`
- `help/support/solutions/articles/155000001983-understanding-opportunities-in-highlevel.md`
- `help/support/solutions/articles/155000001999-step-by-step-guide-to-creating-opportunities.md`
- `help/support/solutions/articles/155000002270-how-to-decouple-owners-for-contacts-and-opportunities.md`
- `help/support/solutions/articles/155000002273-how-to-decouple-owners-for-contacts-and-opportunities.md`
- `help/support/solutions/articles/155000002517-importing-opportunities-using-a-csv-file.md`
- `help/support/solutions/articles/155000003097-bulk-edit-opportunities.md`
- `help/support/solutions/articles/155000003440-multiple-opportunities-toggle-in-workflows.md`
- `help/support/solutions/articles/155000003905-importing-contacts-and-opportunities-via-csv.md`
- `help/support/solutions/articles/155000004052-how-to-integrate-woocommerce-with-e-commerce-stores.md`
- `help/support/solutions/articles/155000004356-adding-custom-fields-in-the-chat-widget-contact-form.md`
- `help/support/solutions/articles/155000004384-using-add-tags-in-the-send-or-schedule-page-email-campaigns.md`
- `help/support/solutions/articles/155000004555-efficiently-using-highlevel-notes-for-managing-contacts-opportunities-and-company-records.md`
- `help/support/solutions/articles/155000004555-highlevel-notes-for-managing-contacts-opportunities-and-company-records.md`
- `help/support/solutions/articles/155000004560-powering-up-your-pipeline-smart-ads-strategies-for-electricians-using-highlevel-.md`
- `help/support/solutions/articles/155000005006-crm-notes-association-link-notes-across-contacts-opportunities.md`
- `help/support/solutions/articles/155000005314-understanding-leadconnector-inbound-call-rate-limits.md`
- `help/support/solutions/articles/155000005476-how-to-reach-out-to-prospect-leads-generated-via-the-prospecting-tool.md`
- `help/support/solutions/articles/155000005529-unified-task-management-across-contacts-and-opportunities.md`
- `help/support/solutions/articles/155000006144-using-custom-fields-in-sub-account-dashboard-table-widgets.md`
- `help/support/solutions/articles/155000007392-workflow-action-generate-marketing-audit-report.md`
- `help/support/solutions/articles/155000007528-use-kanban-view-in-opportunities.md`
- `help/support/solutions/articles/155000007739-how-to-customize-pipeline-stage-colors-in-opportunities.md`
- `help/support/solutions/articles/155000007889-payments-tab-in-contacts-and-opportunities-on-mobile.md`
- `help/support/solutions/articles/155000008030-how-to-use-custom-fields.md`
- `help/support/solutions/articles/155000008031-how-to-use-custom-fields.md`
- `help/support/solutions/articles/155000008391-highlevel-mcp-for-anthropic-increased-scopes.md`
- `help/support/solutions/articles/155000008427-conditional-custom-fields-for-opportunities.md`
- `help/support/solutions/articles/48000982199-editing-opportunities-status.md`
- `help/support/solutions/articles/48001152117-dashboard-opportunities-pipeline-value-conversion-rate-funnel-stages-distribution.md`
- `help/support/solutions/articles/48001161579-how-to-use-custom-fields.md`
- `help/support/solutions/articles/48001204027-how-do-i-migrate-my-agency-and-sub-account-over-to-lc-phone-.md`
- `marketplace/docs/Authorization/OAuth2-0.md`
- `marketplace/docs/Authorization/Scopes.md`
- `marketplace/docs/Authorization/TargetUserAgency.md`
- `marketplace/docs/Authorization/TargetUserSubAccount.md`
- `marketplace/docs/ghl/contacts/add-tags.md`
- `marketplace/docs/ghl/contacts/create-contact.md`

## Layout

```
research/ghl-docs/
  _maps/           # URL inventories from firecrawl map
  marketplace/     # Marketplace API markdown
  help/            # help.gohighlevel.com solution articles
  MANIFEST.json    # url → path + ok flag
  INDEX.md         # this file
```

## Refresh

```bash
npx firecrawl-cli credit-usage
python3 scripts/scrape-ghl-docs.py
python3 scripts/build-ghl-docs-index.py
```

Raw Firecrawl artifacts stay in `.firecrawl/` (gitignored).

## Canon fence

SG **sales** GHL location ≠ client sub-accounts. See `docs/GHL-API.md`.
