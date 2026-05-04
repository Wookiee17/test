# Implementation Plan: PYK/ELT/PYSK Card UI Fixes

**Branch**: `001-pyk-ui-fixes` | **Date**: 2026-05-01 | **Spec**: [spec.md](./spec.md)

## Summary

Four targeted UI-only fixes in `src/components/deal/DealView.tsx`:
1. Remove owner pill badge from PYK cards
2. Disable activity badge click (no modal)
3. Fix missing activity badges for some PYK contacts (likely `person.id` undefined causing lookup miss)
4. Add "No name" grey fallback in 6 name-display locations across PYK/ELT/PYSK inline lists and modals

No new files, no new routes, no API changes.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui Badge, Lucide React icons, TanStack Query (via `useDealCache`)
**Storage**: N/A — no data persistence changes
**Testing**: Manual + Playwright E2E
**Target Platform**: Web (Vite 5 + SWC)
**Project Type**: Web application (single-page)
**Performance Goals**: No impact — render-only changes
**Constraints**: All changes in `src/components/deal/DealView.tsx` only
**Scale/Scope**: 4 functional requirements, ~10 line-level edits

## Constitution Check

No project constitution defined (template only). No gates to evaluate.

## Project Structure

### Documentation (this feature)

```text
specs/001-pyk-ui-fixes/
├── plan.md              ← This file
├── research.md          ← Phase 0 output
├── spec.md              ← Feature spec
├── tasks.md             ← Phase 2 output (/speckit.tasks)
└── checklists/
    └── requirements.md
```

### Source Code (only file touched)

```text
src/components/deal/
└── DealView.tsx         ← All 4 changes here
```

---

## Phase 0: Research

### FR-001: Owner pill removal

**Finding**: Lines 702–706 in DealView.tsx render the owner pill:
```tsx
{person.owner_name && person.owner_user_id !== localStorage.getItem("userId") && (
  <Badge className="...bg-blue-100 text-blue-700...">
    {person.owner_name}
  </Badge>
)}
```
**Fix**: Delete this block entirely. No other owner pill exists in PYK.

---

### FR-002: Activity badge click — no modal

**Finding**: Lines 738–777. Each activity badge calls `openFiltered(e, type)` which internally sets `setShowPastActivitiesModal(true)`. The `openFiltered` function is defined inside the `peopleYouKnow.map()` loop for each person.

**Fix**: Remove the `onClick` handlers from all 4 badge `<div>` elements. Remove the `openFiltered` function (it will be unused). Remove `cursor-pointer hover:opacity-80 transition-opacity` classes from each badge div — replace with just `cursor-default`.

---

### FR-003: Missing activity badge counter

**Root cause investigation**:

```tsx
// Line 729
const stats = contactActivities[person.id] || {};
```

`contactActivities` is keyed by contact ID (string). The `person.id` field on `PeopleYouKnowPerson` is typed `id?: string` (optional). When `person.id` is `undefined`, `contactActivities[undefined]` returns `undefined` → stats becomes `{}` → all counts are 0.

However, the badges always render (even with 0), so "not showing" more likely means:
- **The loading skeleton never resolves** for contacts without an ID — `isContactActivitiesLoading` stays `true` for those contacts since they can't be fetched, showing a skeleton indefinitely.
- OR the entire contacts loading state blocks badge display.

**Fix**: Guard the stats lookup — if `person.id` is falsy, use empty stats and skip the loading skeleton check (no ID = no data to load):
```tsx
const stats = person.id ? (contactActivities[person.id] || {}) : {};
// Show badges regardless — they'll be 0 for contacts without IDs
```

Additionally, only show the loading skeleton if `isContactActivitiesLoading && person.id`:
```tsx
if (isContactActivitiesLoading && person.id) {
  return <div className="mt-2 flex gap-4"><Skeleton className="h-3 w-32" /></div>;
}
```

---

### FR-004: "No name" fallback

**Finding** — 6 locations in DealView.tsx:

| Location | Line | Current | Fix needed |
|---|---|---|---|
| PYK inline list | ~690 | `{person.name}` | Add fallback |
| ELT inline list | ~964 | `{person.name \|\| "Unknown"}` | Change "Unknown" → "No name" + grey |
| PYSK inline list | ~1086 | `{person.name \|\| "Unknown"}` | Change "Unknown" → "No name" + grey |
| PYK modal | ~1203 | `{person.name}` | Add fallback |
| ELT modal | ~1258 | `{person.name}` | Add fallback |
| PYSK modal | ~1297 | `{person.name}` | Add fallback |

**Pattern** — replace all 6 with:
```tsx
{person.name?.trim() ? (
  person.name
) : (
  <span className="text-gray-400">No name</span>
)}
```

---

## Phase 1: Design

### Data Model

No data model changes. All changes are display-only — no new types, no new fields, no API contract changes.

### Contracts

No external interface changes.

### Implementation Phases

#### Phase A — Remove owner pill (FR-001)
- **File**: `DealView.tsx`
- **Action**: Delete lines 702–706 (the `{person.owner_name && ... <Badge>}` block)
- **Risk**: None — purely additive removal

#### Phase B — Disable activity badge click (FR-002)
- **File**: `DealView.tsx`
- **Actions**:
  1. Remove `const openFiltered = ...` function (~lines 738–742)
  2. Remove `onClick` from all 4 badge divs
  3. Replace `cursor-pointer hover:opacity-80 transition-opacity` with `cursor-default` on each badge div

#### Phase C — Fix missing activity badges (FR-003)
- **File**: `DealView.tsx`
- **Actions**:
  1. Update loading guard: `if (isContactActivitiesLoading && person.id)`
  2. Update stats lookup: `const stats = person.id ? (contactActivities[person.id] || {}) : {};`

#### Phase D — "No name" fallback (FR-004)
- **File**: `DealView.tsx`
- **Actions**: Update all 6 name-display locations with the `person.name?.trim()` conditional pattern

### Execution Order

A → B → C → D (each is independent; order chosen for review clarity)
