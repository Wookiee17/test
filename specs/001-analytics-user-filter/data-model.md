# Data Model: Analytics User Filter Dropdown

**Branch**: `001-analytics-user-filter` | **Date**: 2026-04-16

---

## Entities

### OrgUser

Represents an active member of the organisation. Fetched from endpoint `345C8531` on page mount.

| Field | Type | Source | Notes |
|-------|------|--------|-------|
| `id` | `string` (GUID) | API response | Used as `userIds` query param value |
| `firstName` | `string` | API response | Combined with `lastName` for display |
| `lastName` | `string` | API response | Combined with `firstName` for display |
| `email` | `string` | API response | Not displayed; available for future use |
| `isActive` | `boolean` | API response | Server filters inactive users; frontend displays all returned |

**Display name**: `${firstName} ${lastName}` — used as the visible label in the dropdown.

**Existing type**: `User` from `src/types/index.ts` (already defined, no new type needed).

---

### UserFilterState

Client-side UI state held in `ReportsPage.tsx`. Not persisted anywhere.

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| `selectedUserId` | `string \| null` | `null` | `null` = "All" (no filter). Set to `User.id` when a user is selected. |
| `selectedUserName` | `string \| null` | `null` | Display value shown in the dropdown trigger when a user is selected. |

**State transitions**:
- `null → id`: User selects a person from the dropdown → triggers card refresh + trackEvent("selected")
- `id → null`: User selects "All" → triggers card refresh + trackEvent("cleared")
- On page mount: always initialised to `null`

---

### AnalyticsRequestContext (extended)

The existing API call pattern gains one optional parameter.

| Field | Type | Existing? | Notes |
|-------|------|-----------|-------|
| `range` | `DateRangePreset` | ✅ | Unchanged |
| `from` | `string` (UTC ISO) | ✅ | Only sent when `range === "custom"` |
| `to` | `string` (UTC ISO) | ✅ | Only sent when `range === "custom"` |
| `userIds` | `string` (GUID) | ❌ NEW | Only sent when `selectedUserId !== null`. Single GUID value. |

**Query string behaviour**:
- `selectedUserId = null` → `userIds` param is `undefined` → filtered out by `apiGet()` → not sent
- `selectedUserId = "abc-123"` → `params.userIds = "abc-123"` → sent as `?range=weekly&userIds=abc-123`

---

## State Transitions Diagram

```
Page Mount
    │
    ▼
selectedUserId = null ("All")
    │
    ├─── User selects a person ──→ selectedUserId = user.id
    │                                    │
    │                                    ├─── All 12 cards refresh (with userIds param)
    │                                    └─── trackEvent("selected")
    │
    ├─── User selects "All" ─────→ selectedUserId = null
    │                                    │
    │                                    ├─── All 12 cards refresh (no userIds param)
    │                                    └─── trackEvent("cleared")
    │
    └─── Navigate away & back ──→ Page remounts → selectedUserId = null ("All")
```

---

## Component Hierarchy (new additions)

```
ReportsPage.tsx                        ← owns selectedUserId state
├── [header row]
│   ├── [date preset buttons]           ← existing, unchanged
│   └── UserFilterSelect               ← NEW component
│       ├── Popover (trigger + content) ← existing shadcn/ui
│       │   ├── Button (trigger)        ← shows selected user name or "All Users"
│       │   └── Command (content)       ← existing cmdk-based component
│       │       ├── CommandInput        ← search input (FR-009a)
│       │       ├── CommandList
│       │       │   ├── CommandEmpty    ← "No users found"
│       │       │   └── CommandGroup
│       │       │       ├── CommandItem ("All Users")
│       │       │       └── CommandItem × N (one per org user)
│       │       └── [loading skeleton]  ← shown while users are fetching
└── [cards grid]
    └── [all 12 card components]        ← each receives selectedUserId as new prop
```

---

## Files Modified / Created

| File | Change |
|------|--------|
| `src/components/reports/ReportsPage.tsx` | Add `selectedUserId` state, fetch users, render `UserFilterSelect`, pass `selectedUserId` to all card components |
| `src/lib/reportsApi.ts` | Add optional `userId?: string` param to all 12 fetch functions; inject `userIds` into `params` when defined |
| `src/components/reports/UserFilterSelect.tsx` | **NEW** — Combobox component (Command + Popover) |
| `src/components/reports/cards/*.tsx` | Add `userId?: string` prop; pass through to fetch function call |
