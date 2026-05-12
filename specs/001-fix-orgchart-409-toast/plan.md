# Implementation Plan: Fix My OrgChart 409 Toast Message

**Branch**: `001-fix-orgchart-409-toast` | **Date**: 2026-05-02 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-orgchart-409-toast/spec.md`

## Summary

Add HTTP 409 status handling to the VisualOrgChart drag-and-drop add handler so that when a duplicate person is added to My Org Chart (endpoint 3F53259B), the user sees a "Person already exists" toast instead of the generic "Failed to add" error. This aligns VisualOrgChart.tsx with the existing 409 pattern already implemented in OrgChart.tsx and ContactTabularView.tsx.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, shadcn/ui toast (`@/hooks/use-toast`)
**Storage**: N/A (no data changes)
**Testing**: Manual QA (drag-and-drop on My Org Chart with duplicate contact)
**Target Platform**: Web (Vite 5 + SWC)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A (toast display, no performance impact)
**Constraints**: Must follow existing 409 pattern in OrgChart.tsx line 1286
**Scale/Scope**: Single file, ~5 lines changed

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains only template placeholders — no project-specific gates defined. **PASS** (no constraints to violate).

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-orgchart-409-toast/
├── plan.md              # This file
├── research.md          # Phase 0 output (minimal — no unknowns)
├── data-model.md        # Phase 1 output (N/A — no data changes)
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/components/company/orgChartComponents/
├── VisualOrgChart.tsx    # TARGET: Add 409 check at ~line 1673
├── OrgChart.tsx          # REFERENCE: Existing 409 pattern at line 1286
└── ...
```

**Structure Decision**: No new files or directories. Single modification to existing VisualOrgChart.tsx within the established component structure.

## Change Details

### File: `src/components/company/orgChartComponents/VisualOrgChart.tsx`

**Location**: Drag-and-drop add handler, ~line 1673

**Current code** (buggy):
```typescript
if (!response.ok) {
  throw new Error(`Failed to add person: ${response.status}`);
}
```

**Target code** (fixed — follows OrgChart.tsx line 1286 pattern):
```typescript
if (response.status === 409) {
  toast({ title: 'Person already exists', description: 'This person has already been added.', variant: 'destructive' });
  setDropConfirm({ isVisible: false, contact: null, targetNode: null, dropX: 0, dropY: 0 });
  return;
}
if (!response.ok) {
  throw new Error(`Failed to add person: ${response.status}`);
}
```

**Key behaviors**:
- 409 check comes BEFORE the generic `!response.ok` check
- Toast uses destructive variant with consistent messaging
- Drop confirm card is dismissed via `setDropConfirm`
- Early `return` prevents the success toast and `onPersonAddedFromDrop` callback
- `setIsAddingFromDrop(false)` is handled by the existing `finally` block

## Complexity Tracking

No constitution violations — table not needed.
