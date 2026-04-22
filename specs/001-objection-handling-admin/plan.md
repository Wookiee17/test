# Implementation Plan: Admin Configuration — Objection Handling Guidance

**Branch**: `001-objection-handling-admin` | **Date**: 2026-04-22 | **Spec**: [spec.md](./spec.md)
**Jira**: SAL-124
**Input**: Feature specification from `specs/001-objection-handling-admin/spec.md`

---

## Summary

Build a full CRUD admin UI for sales enablement admins to create, edit, deactivate, and preview Objection Handling categories — each with display label, trigger phrases, intent signals, structured guidance fields, and a detection sensitivity level (Strict/Broad). Follows the existing Competitor Battlecard admin UX pattern (Dashboard + `initialMenu`, 380px sidebar list, detail/edit pane). Hard validation blocks save on missing trigger phrases, empty guidance, or duplicate labels. Custom unsaved-changes modal guards navigation. Version history rendered as a collapsible read-only section in the edit view.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui (Radix), Tailwind CSS 3, Lucide React, native `fetch`
**Storage**: N/A — server-side API only; no IndexedDB caching for this feature
**Testing**: Playwright E2E (existing project test suite)
**Target Platform**: Web browser (admin section of SalesLife React SPA)
**Project Type**: Web application (feature addition to existing SPA)
**Performance Goals**: Standard web app; 5-minute propagation SLA is backend-owned
**Constraints**: Must follow Dashboard + `initialMenu` routing pattern; no axios; TypeScript strict: false; reuse shadcn/ui components
**Scale/Scope**: Admin-only; low concurrency; expected < 200 objection categories

---

## Constitution Check

*No project constitution defined — applying SalesLife project standards from CLAUDE.md.*

| Gate | Status | Notes |
|------|--------|-------|
| Uses native `fetch` (no axios) | PASS | All API calls use `fetch` + `authToken` header |
| Uses shadcn/ui components | PASS | Card, Button, Badge, Dialog, Tooltip from `src/components/ui/` |
| No new Context providers | PASS | State in Dashboard (existing pattern) + co-located hook |
| Co-located hooks inside feature folder | PASS | `hooks/useObjectionHandling.ts` inside `objectionHandling/` |
| No hardcoded API URLs | PASS | Endpoint IDs via `API_ENDPOINTS` from `src/lib/utils.ts` |
| Auth via `authToken` header | PASS | Consistent with all existing admin API calls |
| PascalCase component filenames | PASS | All new files follow naming convention |
| Reuses existing Dashboard + initialMenu routing | PASS | No new layout wrapper or auth logic needed |

---

## Project Structure

### Documentation (this feature)

```text
specs/001-objection-handling-admin/
├── plan.md                    ← This file
├── research.md                ← Phase 0 output
├── data-model.md              ← Phase 1 output
├── contracts/
│   └── api.md                 ← Phase 1 output
└── tasks.md                   ← Phase 2 output (/speckit.tasks)
```

### Source Code (new files)

```text
src/
└── components/
    └── objectionHandling/
        ├── ObjectionHandlingList.tsx             # Sidebar list: search, Add, Edit, Deactivate/Reactivate
        ├── ObjectionHandlingEdit.tsx             # Create + Edit form: all fields, validation, preview, version history
        ├── ObjectionHandlingPreview.tsx          # Rep guidance card preview panel (used inside Edit)
        └── ObjectionHandlingVersionHistory.tsx   # Collapsible read-only version log (used inside Edit)
```

### Source Code (modified files)

```text
src/
├── types/index.ts             # Add: ObjectionSensitivity, ObjectionCategoryVersion, ObjectionCategory
├── App.tsx                    # Add: /objectionhandling and /objectionhandling/:id routes
├── components/Sidebar.tsx     # Add: "objection-handling" → "/objectionhandling", ShieldAlert icon
└── pages/Dashboard.tsx        # Add: objection handling state, API calls, menu render case
```

**Structure Decision**: Single-project web app (Option 1 variant). Feature components live in `src/components/objectionHandling/` following the same co-location pattern as `src/components/battleCardTemplate/`. All state management stays in `Dashboard.tsx` per the established admin section pattern.

---

## Implementation Phases

### Phase 1 — Foundation (Types + Routes + Nav)

**Goal**: App compiles with new routes; Sidebar shows "Objection Handling" link; Dashboard renders placeholder for the section.

**Files**:
- `src/types/index.ts` — add `ObjectionSensitivity`, `ObjectionCategoryVersion`, `ObjectionCategory` types
- `src/App.tsx` — add `/objectionhandling` and `/objectionhandling/:id` routes with `initialMenu="objection-handling"`
- `src/components/Sidebar.tsx` — add `"objection-handling"` case, `ShieldAlert` icon, route `/objectionhandling`
- `src/pages/Dashboard.tsx` — add `"objection-handling"` menu render case (placeholder `<div>` initially)

**Gate**: `npx tsc --noEmit` passes; nav link visible in sidebar; route loads without errors.

---

### Phase 2 — List View

**Goal**: Admin sees all objection categories in the sidebar list; search works; Inactive badge shows; deactivate/reactivate works.

**Files**:
- `src/components/objectionHandling/ObjectionHandlingList.tsx` — 380px sidebar, client-side search on `label`, Plus (Add) button, Pencil (Edit) icon per row, Toggle (Deactivate/Reactivate) icon per row, Inactive badge (`Badge` variant secondary)
- `src/pages/Dashboard.tsx` — objection handling state (`categories`, `selectedCategory`, `isLoading`, `loadingAction`), fetch on mount via `OBJ00001`, PATCH `OBJ00004/{id}/status` for deactivate/reactivate, confirmation dialog before status toggle

**Gate**: List renders fetched data; search filters correctly; deactivate toggles badge; reactivate restores Active state.

---

### Phase 3 — Create & Edit Form

**Goal**: Admin can create new categories and edit existing ones with full field set, hard validation, duplicate label check, and unsaved-changes guard.

**Files**:
- `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — form with:
  - Label (text input, required, unique check)
  - Trigger Phrases (tag/pill input — Enter or comma to add, × to remove; at least 1 required)
  - Intent Signals (tag/pill input — optional)
  - Recommended Response (textarea)
  - Talk Track (textarea)
  - Proof Points (textarea)
  - Suggested Follow-Up Questions (textarea)
  - Sensitivity toggle (Strict / Broad) with shadcn/ui `Tooltip` explaining trade-off
  - Save button (disabled + error state when validation fails)
  - `useBlocker` (React Router v6) + shadcn/ui `AlertDialog` for unsaved-changes guard
  - Preview toggle → mounts/unmounts `ObjectionHandlingPreview`
- `src/pages/Dashboard.tsx` — wire POST `OBJ00002` (create) and PUT `OBJ00003/{id}` (update)

**Validation rules (hard blocks)**:
- `label` empty → "Label is required"
- `label` duplicate in `categories` array → "A category with this label already exists"
- `triggerPhrases.length === 0` → "At least one trigger phrase is required"
- All four guidance fields empty → "At least one guidance field must be filled"

**Gate**: Create and edit end-to-end; all four validation blocks fire correctly; unsaved changes modal intercepts navigation correctly.

---

### Phase 4 — Preview Mode

**Goal**: Admin can toggle a preview panel showing what the rep guidance card will look like.

**Files**:
- `src/components/objectionHandling/ObjectionHandlingPreview.tsx` — read-only `Card` panel:
  - Category label (heading)
  - Recommended Response, Talk Track, Proof Points, Suggested Follow-Up Questions (each in labeled sections)
  - Sensitivity `Badge`
  - Footer note: "Preview — design subject to change when real-time objection detection launches"
  - Receives current form values as props (live-updates as admin types)

**Gate**: Preview panel renders current (unsaved) form state; updates live on keystroke.

---

### Phase 5 — Version History

**Goal**: Admin can expand a collapsible section at the bottom of the edit view to see the full version history.

**Files**:
- `src/components/objectionHandling/ObjectionHandlingVersionHistory.tsx` — collapsible section (shadcn/ui `Collapsible`):
  - Collapsed by default; header shows "Version History (N versions)"
  - Read-only table: Version # | Editor | Timestamp (local time) | Fields Changed
  - Data from `ObjectionCategory.versionHistory` prop

**Gate**: Section collapses/expands correctly; version records display accurately.

---

### Phase 6 — Polish & E2E Tests

**Goal**: Feature is production-ready.

**Scope**:
- Loading skeleton on list fetch (follow existing skeleton patterns)
- Error toast on API failure (use existing shadcn/ui toast system)
- Success toast on create / edit / deactivate / reactivate
- `trackEvent()` calls: `objection_category_created`, `objection_category_edited`, `objection_category_deactivated`, `objection_category_reactivated`, `objection_preview_opened`
- Playwright E2E tests:
  - Create category (happy path, all fields)
  - Edit category (change label + save)
  - Validation: no trigger phrases blocked
  - Validation: no guidance content blocked
  - Validation: duplicate label blocked
  - Deactivate → Inactive badge appears
  - Reactivate → Active status restored
  - Unsaved changes: navigate away → modal → Leave → changes discarded
  - Preview panel renders form data
  - Version history expands and shows entries

---

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Routing pattern | Dashboard + initialMenu | Matches all existing admin sections |
| Sidebar icon | `ShieldAlert` (Lucide) | Differentiates from `Swords` (Battlecards); satisfies FR-011 |
| Validation | Hard block (no override) | Per clarification Q2 |
| Concurrent edits | Last-write-wins | Per clarification Q1; low concurrency |
| Unsaved changes | Custom AlertDialog + useBlocker | Per clarification Q5 |
| Version history | Collapsible at bottom of edit view | Per clarification Q3 |
| Duplicate labels | Inline error, block save | Per clarification Q4 |
| Preview | Inline panel in edit view, live from form state | Low footprint; spec FR-007 |
| Trigger phrase input | Tag/pill input | UX-appropriate for multi-value string list |

---

## Open Items (Blocked on Backend)

| Item | Owner | Impact |
|------|-------|--------|
| Confirm API endpoint IDs (OBJ00001–OBJ00004) | Backend team | Blocks Phase 2+ |
| Confirm response shape includes `versionHistory` | Backend team | Blocks Phase 5 |
| Confirm list endpoint returns full or summary-only response | Backend team | Affects Phase 2 fetch strategy |
| Rep guidance card design from real-time objection detection feature | Design/Product | Affects Phase 4 preview fidelity |
