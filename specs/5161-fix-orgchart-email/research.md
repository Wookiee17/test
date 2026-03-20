# Research: Fix Org Chart Email Field Missing from API

**Date**: 2026-03-20

## Root Cause Analysis

### Decision: Email field omitted from inline PATCH payloads and refresh mapping

**Rationale**: The Default Org Chart uses `useOrgChart.ts` which correctly includes `email` in both `addPerson()` and `updatePerson()` payloads. However, the My Org Chart and Buying Committee views use inline `fetch` calls in `OrgChart.tsx` with hardcoded payloads that were copy-pasted but missed the `email` field.

**Alternatives considered**:
- Refactoring My Org/Buying Committee to reuse `useOrgChart.ts` hooks — rejected as out of scope for this bug fix; would require significant restructuring.
- Adding email to the types only — insufficient since the types already include email; the issue is in payload construction.

### Decision: Fix inline payloads rather than refactor

**Rationale**: Adding the missing `email` field to the 3 affected locations is the minimal, lowest-risk fix. It follows the exact same pattern already working in Default Org Chart.

**Alternatives considered**:
- Extract a shared payload builder function — over-engineering for a bug fix.
- Refactor to use `useOrgChart.ts` everywhere — larger scope change with higher regression risk.

## No Unknowns Remaining

All NEEDS CLARIFICATION items resolved through code analysis:
- API accepts `email` in PATCH: Confirmed by Default Org Chart working correctly
- API response includes `email`: Confirmed by Default Org Chart refresh mapping
- Form collects `email`: Confirmed by `AddPersonModal.tsx` implementation
