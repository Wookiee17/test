# Implementation Plan: Org Chart — Filter Alumni from "Reports To"

**Branch**: `001-fix-orgchart-search-dnd` (continuation) | **Date**: 2026-03-24 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-orgchart-reportsto-alumni/spec.md`

## Summary

Filter alumni contacts from the "Reports To" dropdown in the org chart AddPersonModal (both add and edit modes) and from drag-and-drop target resolution. Alumni (`isAlumni === true`) should not be selectable as managers. Three changes in two files — all client-side, no API changes.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React (useMemo, useEffect), existing OrgChart component suite
**Storage**: N/A — client-side filtering on existing API data
**Testing**: Manual browser testing (no automated tests requested)
**Target Platform**: Web (React SPA)
**Project Type**: Web application — feature enhancement
**Performance Goals**: N/A — trivial filter on small arrays (<500 people)
**Constraints**: Must not break existing subordinate/descendant filtering
**Scale/Scope**: 2 files, ~15 lines of changes total

## Constitution Check

Constitution is a template with no active gates. No violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-orgchart-reportsto-alumni/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Research decisions
├── data-model.md        # Entity documentation
├── quickstart.md        # Manual test scenarios
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (files to modify)

```text
src/components/company/orgChartComponents/
├── AddPersonModal.tsx   # US1: Filter alumni from potentialManagers + reset alumni manager on edit
└── VisualOrgChart.tsx   # US2: Filter alumni from DnD target resolution
```

## Implementation Details

### Change 1: Filter alumni from `potentialManagers` (AddPersonModal.tsx)

**Location**: `potentialManagers` useMemo computation (~line 99-146)

The `useMemo` creates a flat list of all people, then filters based on mode. Add `isAlumni !== true` to the filter that builds the `all` array. This ensures alumni are excluded from the dropdown in both add and edit modes.

**Approach**: Add filter condition `&& p.isAlumni !== true` where the people array is mapped/filtered to create the potential managers list.

### Change 2: Reset alumni manager on modal open (AddPersonModal.tsx)

**Location**: `useEffect` that runs when modal opens in edit mode (~line 55-70)

When `personToEdit` has a `managerId` that points to an alumni person, the form should reset the managerId to empty string (top-level) rather than pre-selecting the alumni.

**Approach**: After resolving `managerId` from `personToEdit`, check if that manager exists in the `people` array and has `isAlumni === true`. If so, set `managerId` to `''`.

### Change 3: Filter alumni from DnD target (VisualOrgChart.tsx)

**Location**: `onDrop` handler (~line 1737-1752)

After resolving `targetNode` from `layout.nodes` / `topRibbonPositions`, check if `targetNode?.isAlumni === true`. If so, set `targetNode` to `null` (same as empty space drop).

**Approach**: Add a single line after target resolution: `if (targetNode?.isAlumni) targetNode = null;` (or equivalent using `const` reassignment).
