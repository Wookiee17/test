# Data Model: CRM Deal Creation Flow

**Branch**: `001-deal-creation-flow` | **Date**: 2026-06-10

## Entities

### Deal

The primary record created by this flow.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | string | auto | Server-assigned on creation |
| name | string | yes | Rep-entered; must be non-empty |
| amount | number \| null | no | Dollars; null if not entered |
| stage | string | no | Defaults to first stage option |
| owner | string | no | Defaults to current user |
| closedDate | string \| null | no | ISO date (yyyy-MM-dd) |
| companyId | string \| null | no | Selected account's ID |
| description | string \| null | no | Not exposed in this flow |
| contactIds | string[] | no | IDs of explicitly selected contacts |

**State**: Created → (activities associated) → visible in Deals list

---

### Account (Company)

Selected in Step 1. Read-only in this flow (not created here).

| Field | Type | Notes |
|-------|------|-------|
| id | string | Used as companyId on deal creation |
| name | string | Displayed in account picker |
| domain | string | Shown as subtitle in picker |

---

### Contact

Explicitly selected by the rep in the two-column panel. Read-only in this flow.

| Field | Type | Notes |
|-------|------|-------|
| id | string | Sent in `contactIds[]` on deal creation |
| firstName | string | Used for display name |
| lastName | string | Used for display name |
| displayName | string | Preferred display; falls back to first+last |
| email | string | Shown in contact row |
| title | string | Shown as subtitle |

**Relationship**: Contact ↔ Deal is many-to-many. A contact can be on multiple deals.

---

### Activity

Fetched in Step 2. Displayed for selection; not mutated in this flow.

| Field | Type | Notes |
|-------|------|-------|
| id / sourceId | string | Primary identifier used as `assocSourceId` |
| type (typeEnum) | number | 0=EmailSent, 1=EmailReceived, 2=DM, 3=Call, 4=Meeting, 5=Task, 6=Note, 7=VoiceNote, 8=VideoNote |
| direction | string | "sent" / "received" / "inbound" / "outbound" |
| timestamp | number \| string | Unix ms or ISO string |
| title / subject | string | Displayed as row title |
| preview | string | 2-line clamped body preview |
| fromName / from | string | Sender/participant display |
| providerId | string \| null | Used as `sourceId` for Provider (email) activities |

**Display grouping**:

| typeEnum | UI Group | assocSource |
|----------|----------|-------------|
| 0, 1 | Email | Provider |
| 4 | Meeting | Event |
| 3 | Call log | ContactActivity |
| 6, 5 | Note | CRM |
| 2, 7, 8 | Slack DM | DM |

---

### Activity Association

A link between a deal and an activity. Created by the associate API call.

| Field | Type | Notes |
|-------|------|-------|
| source | string | "Provider" / "Event" / "ContactActivity" / "CRM" / "DM" |
| sourceId | string | Activity's `providerId` (for Provider) or `id` for others |

---

## State Transitions

```
[New Deal Modal open]
  → Step 1: account + deal fields + contacts selected
  → Step 2: activities loaded and filtered
  → [Associate with deal clicked]
      → createDeal() → Deal record created
      → POST associate → Activity links created (non-fatal if fails)
      → Navigate to /d/:dealId
```

```
[Deal Detail View — Past Activities card]
  → [Red link icon clicked]
  → AssociateActivityModal open
  → Activities fetched for deal's contacts
  → [Associate clicked]
      → POST associate → Activity links created
      → Modal closes with success toast
```
