# Data Model: Release Notes — "What's New" System

**Branch**: `001-release-notes-crud` | **Date**: 2026-04-01

---

## Core Entity: ReleaseNote

Represents a single product update entry published by an admin and visible to all users.

### TypeScript Interface

```typescript
// src/types/index.ts (add to existing types file)

export interface ReleaseNote {
  id: string;           // UUID — unique identifier
  title: string;        // Short headline, required, non-empty
  body: string;         // Markdown-formatted description, required, non-empty
  appVersionId: string; // UUID — reference to the AppVersion entity (backend)
  version: string;      // Human-readable version string, e.g. "2.5.0" (derived from AppVersion)
  createdDate: string;  // ISO 8601 datetime
  modifiedDate: string; // ISO 8601 datetime
}

// API request/response types
export interface CreateReleaseNoteRequest {
  title: string;
  body: string;
  appVersionId: string;
}

export interface UpdateReleaseNoteRequest {
  title: string;
  body: string;
}

export interface ReleaseNotesListResponse {
  releaseNotes: ReleaseNote[];
}
```

### Field Validation Rules

| Field | Required | Constraints |
|-------|----------|-------------|
| `title` | Yes | Non-empty string; shown in bold in viewer cards |
| `body` | Yes | Non-empty markdown string; rendered via ReactMarkdown |
| `appVersionId` | Yes | Valid UUID string; provided by admin (hint from `version.ts`) |
| `version` | No (read-only) | Derived from AppVersion; returned by API, displayed as badge |
| `id` | Read-only | UUID; assigned by API on creation |
| `createdDate` | Read-only | ISO datetime; assigned by API |
| `modifiedDate` | Read-only | ISO datetime; updated by API on edit |

---

## Pagination State

Used by the "What's New" viewer panel for infinite scroll.

```typescript
interface PaginationState {
  page: number;         // Current page (starts at 1)
  pageSize: number;     // Items per page (fixed at 30)
  hasMore: boolean;     // True if more pages available
  isLoading: boolean;   // True while fetching
}
```

**Infinite scroll logic**: `hasMore = releaseNotes.length === pageSize`. If the last page returned fewer than `pageSize` items, there are no more pages.

---

## Admin Form State

```typescript
interface ReleaseNoteFormState {
  title: string;
  body: string;
  appVersionId: string;
}

interface ReleaseNoteFormErrors {
  title?: string;
  body?: string;
  appVersionId?: string;
}
```

**Validation**:
- `title`: required, non-empty after trim → "Title is required"
- `body`: required, non-empty after trim → "Body is required"
- `appVersionId`: required, non-empty → "App Version ID is required"

---

## Component State Diagram

### Viewer Panel ("What's New")

```
[Closed]
  │ ⓘ icon clicked
  ▼
[Open - Loading page 1]
  │ API success + items
  ▼
[Open - Showing items]
  ├─ Scroll near bottom + hasMore → [Loading next page] → append items → [Showing items]
  ├─ Scroll near bottom + !hasMore → no-op (no spinner)
  ├─ API error → [Error state] → retry → [Loading page 1]
  ├─ Empty response → [Empty state: "No updates yet"]
  └─ Click outside / Escape → [Closed] (reset: page=1, items=[])
```

### Admin CRUD Page

```
[List view]
  ├─ "New Release Note" → [Create Dialog open]
  │     ├─ Submit (valid) → API POST → [List view, refreshed]
  │     ├─ Submit (invalid) → [Inline validation errors]
  │     └─ Cancel → [List view]
  ├─ Edit icon → [Edit Dialog open, pre-filled]
  │     ├─ Save (valid) → API PUT → [List view, refreshed]
  │     ├─ Save (invalid) → [Inline validation errors]
  │     └─ Cancel → [List view]
  └─ Delete icon → [Delete Confirm Dialog]
        ├─ Confirm → API DELETE → [List view, refreshed]
        └─ Cancel → [List view]
```

---

## API Endpoint Mapping

| Operation | Method | Endpoint | Request | Response |
|-----------|--------|----------|---------|----------|
| List (paginated) | GET | `/E5B8F2C4?page={n}&pageSize=30` | — | `ReleaseNotesListResponse` |
| Get by ID | GET | `/F6C9A3D5/{id}` | — | `ReleaseNote` |
| Create | POST | `/D4A7E1B3` | `CreateReleaseNoteRequest` | `ReleaseNote` |
| Update | PUT | `/A7D4B5E6/{id}` | `UpdateReleaseNoteRequest` | `ReleaseNote` |
| Delete | DELETE | `/B8E5C6F7/{id}` | — | `{ message: string }` |

All calls use `authToken` header from `localStorage.getItem('authToken')`.
Base URL from `src/config/env.ts`.

---

## Constants

```typescript
// src/components/releaseNotes/releaseNotes.constants.ts
export const RELEASE_NOTES_CALENDLY_URL =
  "https://calendly.com/saleslife/success-15min"; // placeholder — replace before release

export const RELEASE_NOTES_PAGE_SIZE = 30;
```
