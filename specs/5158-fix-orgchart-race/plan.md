# Implementation Plan: Fix "Add to My Org Chart" Race Condition

**Branch**: `5158-fix-orgchart-race` | **Date**: 2026-03-17 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/5158-fix-orgchart-race/spec.md`

## Summary

Fix a race condition in `ContactTabularView.tsx` where the company info API response (`7B2F4C19`) is discarded by the React useEffect cleanup `active` flag when `extractCompanyDomain` callback reference changes due to `contactData` loading. The ref guard (`lastFetchedOrgChartContactRef`) then prevents re-fetching, leaving `fetchedCompanyInfo` as `null` while `isAddToOrgChartDisabled` remains `false` (initial value). This causes the "Add to My Org Chart" button to appear enabled but fail on click with "Add email to fetch company" toast.

The fix will reset the ref guard when the `active` flag causes a response to be discarded, ensuring the next effect re-run makes a fresh API call.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6, TanStack Query v5, shadcn/ui
**Storage**: N/A (bug fix in existing component)
**Testing**: Manual testing (no automated test framework configured for components)
**Target Platform**: Web browser (SPA)
**Project Type**: Web application (React SPA)
**Performance Goals**: Button state reflects correct enabled/disabled within 2 seconds of page load
**Constraints**: Minimal change — fix only the race condition without refactoring surrounding code
**Scale/Scope**: Single file change (`src/components/contact/ContactTabularView.tsx`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a blank template with no project-specific principles defined. No gates to evaluate. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/5158-fix-orgchart-race/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output - root cause analysis
├── data-model.md        # Phase 1 output - state model
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
└── components/
    └── contact/
        ├── ContactTabularView.tsx   # PRIMARY: useEffect race condition fix (lines 306-399)
        └── ContactHeader.tsx        # SECONDARY: button rendering (read-only, no changes needed)
```

**Structure Decision**: This is a single-file bug fix in the existing React SPA. No new files or structural changes needed.

## Complexity Tracking

No constitution violations to justify.
