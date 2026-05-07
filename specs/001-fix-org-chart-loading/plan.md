# Implementation Plan: Add to My Org Chart — Loading & Disabled State Fix

**Branch**: `001-fix-org-chart-loading` | **Date**: 2026-05-07 | **Spec**: [spec.md](./spec.md)

## Summary

Add an `isOrgChartStatusLoading` state to `ContactTabularView.tsx` that is set to `true` while the initial org chart status check API call is in progress and `false` when it completes. Pass the combined loading state (`isAddingToOrg || isOrgChartStatusLoading`) to all `ContactHeader` instances so the button is disabled with a spinner during both the status check and the add action.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Lucide React (Loader2 icon already imported in ContactHeader)
**Storage**: N/A — state is in-memory React `useState` only
**Testing**: Manual browser testing (no Playwright suite exists for this component)
**Target Platform**: Web (SalesLife contact page)
**Project Type**: React frontend web app
**Performance Goals**: No new API calls — existing calls only
**Constraints**: No new components, no new Context providers, no axios, no new API endpoints
**Scale/Scope**: 2 files modified — `ContactTabularView.tsx` and the state passed to `ContactHeader.tsx`

## Constitution Check

*GATE: Must pass before Phase 0 research.*

- Constitution file is an unfilled template — no project-specific gates defined.
- CLAUDE.md constraints checked:
  - ✅ No new Context providers
  - ✅ Uses existing `useState` pattern
  - ✅ No axios (no fetch changes)
  - ✅ TypeScript strict: false respected
  - ✅ No new UI components
  - ✅ Uses existing `Loader2` from lucide-react

**Result**: All gates pass. Proceed.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-org-chart-loading/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (modified files only)

```text
src/components/contact/
├── ContactTabularView.tsx   ← add isOrgChartStatusLoading state + pass to ContactHeader
└── ContactHeader.tsx        ← no changes needed (already accepts isAddingToOrg)
```

## Phase 0: Research

*No unknowns — all decisions are straightforward. See research.md.*

## Phase 1: Design

### State Change Design

**New state in `ContactTabularView.tsx`**:

```
isOrgChartStatusLoading: boolean  (useState, initial: false)
```

**Modified `checkOrgChartStatus` useEffect** (lines ~1109–1163):

```
useEffect(() => {
  setIsInMyOrgChart(false)
  setIsOrgChartStatusLoading(false)   // ← reset on contact change

  const checkOrgChartStatus = async () => {
    if (!selectedContactId || !fetchedCompanyInfo?.companyDomain) return

    setIsOrgChartStatusLoading(true)  // ← start loading before API call
    try {
      ... existing fetch call ...
      if (result.success && result.data?.exists) {
        setIsInMyOrgChart(true)
      }
    } catch (error) {
      console.error(...)
    } finally {
      setIsOrgChartStatusLoading(false) // ← end loading always
    }
  }

  checkOrgChartStatus()
}, [selectedContactId, fetchedCompanyInfo?.companyDomain])
```

**ContactHeader prop change** (4 real usages, 1 placeholder unchanged):

```
isAddingToOrg={isAddingToOrg || isOrgChartStatusLoading}
```

| Usage location (line) | Change |
|---|---|
| ~2445 | `isAddingToOrg={isAddingToOrg}` → `isAddingToOrg={isAddingToOrg \|\| isOrgChartStatusLoading}` |
| ~2516 | same |
| ~2700 | same |
| ~3113 | same |
| ~2481 (placeholder) | unchanged — hardcoded `isAddingToOrg={false}` |

### No Contract Changes

This fix has no external API changes, no new endpoints, no new components. No `/contracts/` or `quickstart.md` needed.

## Complexity Tracking

No constitution violations. No complexity justification needed.
