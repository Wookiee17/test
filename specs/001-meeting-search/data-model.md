# Data Model: Comprehensive Meeting Search (SAL-451)

**Date**: 2026-05-25  
**Branch**: `001-meeting-search`

All types added to `src/types/index.ts`.

---

## New Types

### MeetingSearchResult

Represents a single meeting returned by the search API (`C9D3A7F1`).

```typescript
export type MeetingSearchResult = {
  id: string;
  title: string;
  startAt: string;           // ISO 8601 datetime
  endAt: string;             // ISO 8601 datetime
  status: "past" | "upcoming";
  contacts: string[];        // display names of attendees
  accountNames: string[];    // linked company/account names
  descriptionSnippet: string; // pre-truncated by backend; frontend highlights matches
};
```

### MeetingSearchPagination

Pagination metadata from the search API response envelope.

```typescript
export type MeetingSearchPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
```

### MeetingSearchFilter

The active temporal status filter. Mirrors the API `filter` param values plus a frontend "all" sentinel.

```typescript
export type MeetingSearchFilter = "all" | "past" | "upcoming";
```

### MeetingSearchType

The active search type — controls which API query parameter is used for the text input.

```typescript
export type MeetingSearchType = "keyword" | "contact_name" | "account_name";
```

Maps to API params:
- `"keyword"` → `q`
- `"contact_name"` → `contact_name`
- `"account_name"` → `account_name`

### MeetingSearchQuery

Complete state of an active search request. Used as the TanStack Query key.

```typescript
export type MeetingSearchQuery = {
  text: string;                    // raw input value
  type: MeetingSearchType;         // which param to use
  filter: MeetingSearchFilter;     // status filter
  page: number;                    // current page (1-indexed)
  limit: number;                   // page size (default 20)
};
```

### MeetingSearchResponse

The full API response envelope (for internal fetch typing only — not exported if not needed externally).

```typescript
export type MeetingSearchResponse = {
  data: MeetingSearchResult[];
  pagination: MeetingSearchPagination;
};
```

---

## API Parameter Mapping

| UI State | API Param | Value |
|----------|-----------|-------|
| Type = "Keyword" | `q` | text input value |
| Type = "Contact Name" | `contact_name` | text input value |
| Type = "Account Name" | `account_name` | text input value |
| Filter = "past" | `filter` | `"past"` |
| Filter = "upcoming" | `filter` | `"upcoming"` |
| Filter = "all" | *(omitted)* | — |
| Pagination | `page` | current page number |
| Pagination | `limit` | `20` |

---

## Validation Rules

- `text` must be ≥ 2 characters OR empty before an API call fires.  
  - If `text.trim().length === 1` → no API call; show default list.  
  - If `text.trim().length === 0` → no API call; show default list (filter-only calls are exempt from the 2-char rule).
- `filter = "all"` → omit `filter` param from API call.
- `page` resets to `1` whenever `text`, `type`, or `filter` changes.

---

## State Transitions (useMeetingSearch hook)

```
IDLE (empty bar, default list shown)
  │
  ├─ user types ≥ 2 chars ──────────────────→ LOADING → RESULTS / EMPTY_STATE
  │
  ├─ user selects Past/Upcoming filter ─────→ LOADING → RESULTS / EMPTY_STATE
  │
  └─ (1 char typed) ───────────────────────→ IDLE (no API call)

RESULTS
  ├─ user clears input + filter = "all" ───→ IDLE
  ├─ user clicks "Load more" ──────────────→ LOADING (appends page N+1)
  ├─ user changes type selector ───────────→ LOADING (reset page=1)
  └─ API error ────────────────────────────→ ERROR_STATE

ERROR_STATE
  └─ user clicks Retry ────────────────────→ LOADING
```
