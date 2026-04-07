# Data Model: Daily Agenda Phase 2 Enhancements

**Date**: 2026-04-07 | **Branch**: `001-agenda-phase2`

## Entities

### MeetingTimeSlot (new embedded type)

Represents a single meeting slot that a CRM item is associated with. Comes from the API response nested inside each CRM item.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `start` | `string` (ISO 8601) | Yes | Meeting start UTC datetime |
| `end` | `string` (ISO 8601) | Yes | Meeting end UTC datetime |

---

### AgendaMeeting (existing — no changes)

| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` | UUID |
| `subject` | `string` | Meeting title |
| `start` | `string` (ISO 8601) | UTC start |
| `end` | `string` (ISO 8601) | UTC end — **drives hide-past logic** |
| `lstart` | `number?` | Unix timestamp (alternative) |
| `lend` | `number?` | Unix timestamp (alternative) |
| `isactive` | `boolean?` | Server-side flag (not used for hide logic) |
| *(other fields)* | | Unchanged |

**Hide rule**: `isPastMeeting(meeting.end)` → hide when `new Date(end) < new Date()`

---

### AgendaContact (updated)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | `string` | Yes | UUID |
| `name` | `string` | Yes | Display name |
| `email` | `string?` | No | |
| `linked_in` | `string?` | No | LinkedIn URL |
| `profile_pic` | `string?` | No | Avatar URL |
| `designation` | `string?` | No | Job title |
| `meeting_times` | `MeetingTimeSlot[]?` | No (**NEW**) | Meeting slots this contact belongs to |

**Hide rule**: `!hasActiveMeetingTime(contact.meeting_times)` → hide when all slots have ended

---

### AgendaAccount (updated)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | `string` | Yes | UUID |
| `name` | `string` | Yes | Company name |
| `logo` | `string?` | No | Logo URL (already in API response) |
| `domain` | `string?` | No | |
| `linkedin` | `string?` | No | |
| `meeting_times` | `MeetingTimeSlot[]?` | No (**NEW**) | Meeting slots this account belongs to |
| *(index signature)* | `unknown` | No | Catch-all for other API fields |

**Hide rule**: `!hasActiveMeetingTime(account.meeting_times)` → hide when all slots have ended

---

### AgendaDeal (updated)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | `string` | Yes | UUID |
| `name` | `string?` | No | Deal name |
| `logo` | `string?` | No | Deal/company logo URL (**already in API; now rendered**) |
| `meeting_times` | `MeetingTimeSlot[]?` | No (**NEW**) | Meeting slots this deal belongs to |
| *(index signature)* | `unknown` | No | Catch-all for other API fields |

**Hide rule**: `!hasActiveMeetingTime(deal.meeting_times)` → hide when all slots have ended
**Logo rule**: `pic = (d.logo as string) || null` — already mapped in `CrmPanel`; `CrmRow` renders `<img>` when truthy, fallback icon when null

---

## State Transitions

```
CRM Item visibility:
  API response loaded
        │
        ▼
  hasActiveMeetingTime(item.meeting_times)?
        │
   YES  │  NO
        │   └──→ HIDDEN (not rendered)
        ▼
    VISIBLE

Meeting card visibility:
  API response loaded
        │
        ▼
  isPastMeeting(meeting.end)?
        │
   NO   │  YES
        │   └──→ HIDDEN (not rendered)
        ▼
    VISIBLE
```

---

## Filter Utility Signatures

Located in `src/components/askVivi/home/agendaUtils.ts`:

```typescript
// Returns true if the meeting's end time is in the past
// Returns false (show) if end is missing or unparseable (fail-safe)
function isPastMeeting(end: string | undefined): boolean

// Returns true if at least one meeting_times slot is still active (end >= now)
// Returns false (hide) if array is empty, undefined, or all slots have ended
function hasActiveMeetingTime(
  meetingTimes: { start: string; end: string }[] | undefined
): boolean
```

---

## Scroll Cap Constraints

| Panel | Item element height | Gap | Max-h for 5 items |
|-------|--------------------|----|-------------------|
| Meetings | ~56px (`h-14`) | 8px (`gap-2`) | ~312px |
| CRM rows (Accounts, People, Deals) | ~32px (`py-1`) | 4px (`gap-1`) | ~176px |

These are CSS-only constraints applied to the list wrapper. All items remain in the DOM.
