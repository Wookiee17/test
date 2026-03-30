# Research: Fix Home Page Account Navigation Loading

**Date**: 2026-03-30

## Finding: Root Cause

**File**: `src/pages/Dashboard.tsx` — `handleRouteParams` inside the large `useEffect` (lines 870–1471)

**Trigger**: When `CrmPanel` calls `navigate('/a/{id}')`, `location.pathname` changes, firing the useEffect. The handler detects `isNewCompanyRoute = true` and enters the company-loading branch.

**Bug**: After calling `await fetchCompanies(1, true)`, the code reads `companiesList` (React state) which is still stale inside the async closure. The return value `fetchedCompanies` is ignored. So `company` is `undefined`, `fetchCompanyData()` is never called, loading state is never set, and the page stays blank.

## Decision: Use fetchCompanies Return Value

- **Decision**: Replace `company = companiesList.find(...)` with `company = (fetchedCompanies ?? companiesList).find(...)`
- **Rationale**: `fetchCompanies` already returns the fetched data — using it directly avoids the async state closure problem with zero side effects
- **Alternatives considered**:
  - Navigation state (pass company via `navigate` state) — rejected: `CrmPanel` doesn't have `website`/`domain` field needed by `fetchCompanyData`
  - Refactor `fetchCompanies` to await state update — rejected: more invasive, higher regression risk

## Finding: fetchCompanies Return Type

Need to verify `fetchCompanies` return type in Dashboard.tsx to confirm it returns the array (not void). The fix uses `fetchedCompanies ?? companiesList` as a safe fallback regardless.

## Finding: No CrmPanel Changes Needed

`CrmPanel.tsx` correctly navigates to `/a/{id}`. The bug is entirely in how Dashboard handles that navigation. No changes to `CrmPanel` are required.
