# Data Model: Org Chart Contact Source Expansion & Default Chart Add

**Branch**: `001-fix-orgchart-contacts` | **Date**: 2026-03-23

## Entities

### ContactResponse (Modified)

Existing type in `OrgChart.tsx`. Adding optional `source` field.

| Field       | Type                          | Description                              | New? |
| ----------- | ----------------------------- | ---------------------------------------- | ---- |
| contactId   | `string?`                     | CRM contact ID or org chart externalId   | No   |
| name        | `string`                      | Display name                             | No   |
| email       | `string`                      | Contact email address                    | No   |
| linkedin    | `string`                      | LinkedIn URL                             | No   |
| designation | `string?`                     | Job title / role                         | No   |
| companyId   | `string?`                     | Company identifier                       | No   |
| source      | `'crm' \| 'orgchart'?`       | Data origin (CRM vs org chart positions) | Yes  |

**Identity/Uniqueness**: Deduplicated by `email` (lowercase) or `contactId`. CRM contacts take precedence when both sources provide the same contact.

**Source Assignment**:
- Contacts from `B2E74F1A` (CRM API) → `source: 'crm'`
- Contacts from `739D87F5` (org chart positions API) → `source: 'orgchart'`

### OrgChartPosition (Unchanged)

No changes to the org chart position type. The existing structure supports all needed operations.

## Relationships

```
ContactResponse (source: 'crm')     ─┐
                                      ├── merged list in contacts panel
ContactResponse (source: 'orgchart') ─┘
                                          │
                                          ▼ (drag-and-drop)
                                    OrgChartPosition (added via 87B71232)
```

## State Transitions

### Contact → Org Chart Person (via Drop)

```
Contact in Panel  ──(drag to chart)──▶  Drop Confirm Card  ──(confirm)──▶  API 87B71232  ──(success)──▶  Refresh view
                                                                              │
                                                                              └──(failure)──▶  Error toast, no state change
```

After successful add:
- Contact marked as "In chart" in the popover (duplicate detection)
- Org chart refreshes via view-aware `handleDropRefresh`
