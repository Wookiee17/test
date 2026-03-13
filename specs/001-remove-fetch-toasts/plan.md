# Implementation Plan: Remove Data-Fetch Toast Notifications

**Branch**: `001-remove-fetch-toasts` | **Date**: 2026-03-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-remove-fetch-toasts/spec.md`

## Summary

Remove 6 data-fetch toast notifications across 5 files in the Contact, Meeting, Deal, and Dashboard pages. These toasts fire after background cache refreshes complete and provide no actionable information to users. Error and user-action toasts are preserved. No new code is added — this is purely a deletion task.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, shadcn/ui toast system (`useToast` hook)
**Storage**: IndexedDB (custom wrapper — cache triggers the toasts being removed)
**Testing**: Manual verification (no automated test framework in project)
**Target Platform**: Web (Vite 5 + SWC)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A — removal only, no performance impact
**Constraints**: Must not remove error or user-action toasts
**Scale/Scope**: 6 toast calls across 5 files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is an unfilled template — no active principles or gates to enforce. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-remove-fetch-toasts/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 output (minimal — no unknowns)
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (files to modify)

```text
src/
├── components/
│   ├── contact/
│   │   └── ContactTabularView.tsx     # Remove "Refreshing contact data..." toast (line ~993)
│   ├── deal/
│   │   └── hooks/
│   │       └── useDealCache.ts        # Remove "Deal data updated" toast (line ~216)
│   └── meetings/
│       ├── MeetingList.tsx            # Remove "Meetings updated" toast (line ~299)
│       └── hooks/
│           └── useMeetingCache.ts     # Remove "Meeting data updated" toast (line ~351)
└── pages/
    └── Dashboard.tsx                  # Remove "Deals updated" toast (line ~2215)
                                       # Remove "Success stories refreshed" toast (line ~1987)
```

**Structure Decision**: No new files or directories. All changes are deletions within existing files.

## Detailed Changes

### Change 1: `src/components/deal/hooks/useDealCache.ts`
- **Remove**: Toast call at ~line 216-219 (`"Deal data updated"`)
- **Keep**: Toast at ~line 339-343 (`"Session expired"` — error toast)
- **Action**: Delete the `toast({...})` call inside the `trackCompletion` callback

### Change 2: `src/pages/Dashboard.tsx`
- **Remove**: Toast call at ~line 2215-2218 (`"Deals updated"`)
- **Remove**: Toast call at ~line 1987-1989 (`"Success stories refreshed successfully"`)
- **Keep**: Toast at ~line 1781-1784 (`"Failed to load success stories"` — error toast)
- **Keep**: Toast at ~line 1992-1995 (`"Failed to refresh success stories"` — error toast)
- **Action**: Delete both data-fetch toast calls; may also remove unused `toast`/`useToast` imports if no other toasts remain in scope

### Change 3: `src/components/meetings/hooks/useMeetingCache.ts`
- **Remove**: Toast call at ~line 351-354 (`"Meeting data updated"`)
- **Action**: Delete the `toast({...})` call inside the `trackCompletion` callback

### Change 4: `src/components/meetings/MeetingList.tsx`
- **Remove**: Toast call at ~line 299-302 (`"Meetings updated"`)
- **Keep**: Toast at ~line 311-314 (`"Error"` — error toast)
- **Action**: Delete the data-fetch toast call

### Change 5: `src/components/contact/ContactTabularView.tsx`
- **Remove**: Toast call at ~line 993-996 (`"Refreshing contact data..."`)
- **Action**: Delete the toast call inside `handleRefresh()`

### Import Cleanup
After removing toast calls, check each file for unused `useToast` / `toast` imports. Remove the import if no other toast calls remain in the file.

## Complexity Tracking

No constitution violations — no complexity justification needed. This is a pure deletion task with zero new code.
