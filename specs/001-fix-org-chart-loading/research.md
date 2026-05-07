# Research: Add to My Org Chart — Loading & Disabled State Fix

**Feature**: 001-fix-org-chart-loading  
**Date**: 2026-05-07

## Decision Log

### Decision 1: Use a separate `isOrgChartStatusLoading` state

- **Decision**: Add a new `isOrgChartStatusLoading: boolean` state alongside the existing `isAddingToOrg` state.
- **Rationale**: The two loading states are semantically distinct (status check vs. add action). Keeping them separate allows independent control and accurate state resets. They are combined only at the prop boundary: `isAddingToOrg || isOrgChartStatusLoading`.
- **Alternatives considered**: Reusing `isAddingToOrg` for both purposes — rejected because it would prevent `isAddingToOrg` from being reset correctly when contact changes.

### Decision 2: `finally` block for `isOrgChartStatusLoading`

- **Decision**: Use a `try/finally` pattern inside `checkOrgChartStatus` to guarantee `isOrgChartStatusLoading` is always set to `false`, even on network error.
- **Rationale**: Matches FR-004 (fail-open on error). Prevents the button from being permanently stuck in a loading state if the check API is unavailable.
- **Alternatives considered**: Setting `false` only in the success/error branches — rejected because a thrown exception outside the try block would leave the state stuck.

### Decision 3: Reset state at top of useEffect, not inside `checkOrgChartStatus`

- **Decision**: Call `setIsOrgChartStatusLoading(false)` and `setIsInMyOrgChart(false)` synchronously at the top of the useEffect, before calling the async function.
- **Rationale**: Ensures immediate visual reset when `selectedContactId` changes (rapid contact switching), before any async work begins. Matches FR-003.
- **Alternatives considered**: Resetting inside the async function — rejected because there would be a tick where the old contact's state is still visible.

### Decision 4: Do not modify `ContactHeader.tsx`

- **Decision**: `ContactHeader.tsx` already accepts `isAddingToOrg` and handles the spinner + disabled state correctly. No changes to the component interface are needed.
- **Rationale**: The combined state `isAddingToOrg || isOrgChartStatusLoading` is passed as the existing `isAddingToOrg` prop from the parent. This avoids adding a new prop and keeps the change minimal.
- **Alternatives considered**: Adding `isCheckingOrgChart` prop to ContactHeader — rejected as unnecessary complexity; the UX outcome is identical.

## No Unknowns Remaining

All clarifications resolved. Proceed to tasks.
