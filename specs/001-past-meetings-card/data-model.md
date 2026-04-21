# Data Model: Add Past Meetings Card to Meeting Detail Page

## Entities

### CompanyModel (existing — read-only)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Company identifier |
| name | string | Display name |
| domain | string? | Used as key for past meetings API fetch — optional |
| linkedin | string? | LinkedIn URL |
| hasDeal | boolean? | Deal association flag |
| isDealSyncedToCrm | boolean? | CRM sync status |

**Source**: `src/components/meetings/hooks/useMeetingCache.ts`
**Usage**: `companies[0]?.domain` is the domain passed to `PastMeetingsCard`.

---

### Meeting (inside PastMeetingsCard — existing — read-only)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Meeting identifier |
| eventid | string | Calendar event ID |
| subject | string | Meeting title |
| start | string | ISO datetime string |
| end | string | ISO datetime string |
| location | string \| null | Meeting location |
| onlinemeetinglink | string \| null | Video call link |
| eventAttendees | EventAttendee[] | Attendees list |

**Source**: Internal to `PastMeetingsCard` — fetched via `/CF80D397?domain={domain}&page=1&pageSize=3`

---

## State Flow

```
MeetingDetail loads
  └─> useMeetingCache hook populates `companies[]`
        └─> companies[0]?.domain exists?
              ├─ YES → render <PastMeetingsCard domain={companies[0].domain} />
              │         └─> PastMeetingsCard internally:
              │               - fetches API (with IndexedDB cache)
              │               - shows loading spinner
              │               - shows meetings list OR "No past meetings found"
              │               - click meeting → MeetingDetailsPopup
              │               - click "View All" → MeetingsModal (domain-based)
              └─ NO  → nothing rendered
```

## No New Entities or State

This feature introduces no new data types, no new state variables, and no new API calls. All data management is handled by the existing `PastMeetingsCard` component and its `useContactCardData` hook.
