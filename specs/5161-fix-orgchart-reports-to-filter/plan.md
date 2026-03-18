# Implementation Plan: Fix Org Chart Reports To Dropdown — Hide Ancestors

**Branch**: `001-fix-orgchart-hang` | **Date**: 2026-03-18 | **Spec**: [spec.md](spec.md)

## Summary

In `AddPersonModal.tsx`, the `potentialManagers` useMemo currently only excludes the person being edited (self-reference). It does not exclude ancestors (manager, grandmanager, etc.). The fix: when in edit mode, traverse the `managerId` chain upward from `personToEdit` through the `people` array (with a cycle guard), collect all ancestor IDs into a Set, then exclude them from the dropdown options.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18 (useMemo)
**Storage**: N/A — client-side computation only
**Testing**: Manual browser verification
**Target Platform**: Web browser
**Project Type**: React SPA
**Performance Goals**: Ancestor traversal is O(depth) — negligible for any realistic org chart
**Constraints**: Single file change; no new dependencies; no API changes; cycle guard required (reuse visited-Set pattern from hierarchyUtils.ts fix)
**Scale/Scope**: Org charts up to 1000+ people; ancestor chain typically 5-15 levels deep

## Constitution Check

All gates pass — single file edit, no new dependencies, no API changes, TypeScript-safe.

## Project Structure

### Documentation (this feature)

```text
specs/5161-fix-orgchart-reports-to-filter/
├── plan.md         # This file
├── research.md     # Phase 0
├── data-model.md   # Phase 1
├── quickstart.md   # Phase 1
└── tasks.md        # Phase 2
```

### Source Code (files changed)

```text
src/components/company/orgChartComponents/
└── AddPersonModal.tsx    # ONLY FILE CHANGED — potentialManagers useMemo
```

## Phase 1 — Ancestor Filter in potentialManagers useMemo

**File**: `src/components/company/orgChartComponents/AddPersonModal.tsx`

**Location**: `potentialManagers` useMemo (lines 81-114)

**Change**: After the existing self-exclusion filter (`allPeople.filter(p => p.id !== personToEdit.id)`), add an ancestor-exclusion step:

1. Build a `Map<id, person>` from the `people` prop for O(1) lookup
2. Starting from `personToEdit.managerId`, walk upward collecting each ancestor ID into a `Set<string>`
3. Use a `visited` Set to break on cycles (same pattern as hierarchyUtils.ts fix)
4. Filter `allPeople` to exclude any ID in the ancestor Set

The existing self-exclusion and the new ancestor exclusion can be combined into a single `.filter()` call.

**Result**: The dropdown shows only people who are not the person themselves and not any of their existing ancestors.
