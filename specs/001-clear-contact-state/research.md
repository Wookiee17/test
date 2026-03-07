# Research: Clear Contact Page State on Direct Navigation

**Date**: 2026-03-07
**Feature**: 001-clear-contact-state

## Research Summary

No unknowns or NEEDS CLARIFICATION items existed in the technical context. The fix follows an established, working pattern in the same file.

## Decision: Follow isMainCompanyRoute Pattern

- **Decision**: Mirror the existing `isMainCompanyRoute` state-clearing pattern for contact routes.
- **Rationale**: The company route (`/a`) already solves this exact problem. Lines 846 + 878-900 in `Dashboard.tsx` demonstrate a working, tested approach. Following the same pattern ensures consistency, reduces risk, and minimizes the change surface.
- **Alternatives considered**:
  1. **Clear state in TabManager instead of Dashboard**: Rejected — the state variables (`selectedContactId`, etc.) live in Dashboard, not TabManager. Clearing in TabManager would require prop threading or context changes.
  2. **Use React Router's `useEffect` with pathname dependency**: Already in place (line 834). The issue is missing logic within that effect, not a missing effect.
  3. **Reset state via a dedicated `useRouteReset` hook**: Over-engineering for a single missing conditional check. Would add unnecessary abstraction.

## Root Cause Analysis

| Aspect | Finding |
|--------|---------|
| **Bug location** | `Dashboard.tsx`, `handleRouteParams` useEffect (line 834) |
| **Working analogue** | `isMainCompanyRoute` check at line 846, state clear at lines 878-900 |
| **Missing code** | No `isMainContactRoute` equivalent for `/c` base route |
| **Affected state** | `selectedContactId`, `selectedContact`, `selectedContactEmail`, `selectedContactPhone`, `selectedSecondaryItem` |
| **Why state persists** | When navigating to `/c`, `contactId` URL param is `undefined` and `isNewContactRoute` is `false`, so the `else if` at line 1009 is skipped — but previously set state is never cleared |
