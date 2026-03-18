# Research: Fix "Add to My Org Chart" Race Condition

**Feature**: `5158-fix-orgchart-race`
**Date**: 2026-03-17

## Root Cause Analysis

### The Race Condition

**File**: `src/components/contact/ContactTabularView.tsx` (lines 306-399)

The `useEffect` at line 318 fetches company info via the `7B2F4C19` API. It has two guards:
1. **`active` flag** (line 319): Set to `false` by cleanup when the effect re-runs, causing line 362 (`if (!active) return`) to discard in-flight responses.
2. **Ref guard** (lines 340-345): `lastFetchedOrgChartContactRef` prevents duplicate API calls for the same `contactId` + `domain` combination.

**Sequence of failure:**
1. Effect runs (Render 1): `contactData` not loaded yet, `extractCompanyDomain()` returns `""`. API call starts. Ref set to `{ id: contactId, domain: "" }`.
2. `contactData` loads: `extractCompanyDomain` callback reference changes (depends on `contactData?.data?.current_work`). Effect re-runs → cleanup sets `active = false`.
3. API response arrives: `if (!active) return` → response **discarded**. State never updated.
4. Effect runs (Render 2): Same `contactId` and `domain` (`""`) → ref guard matches → **early return**. No API call, no state update.
5. **Final state**: `fetchedCompanyInfo = null`, `isAddToOrgChartDisabled = false` (both initial values). Button appears enabled but click handler checks `fetchedCompanyInfo` which is null → shows "Add email to fetch company" toast.

### Fix Strategy

**Decision**: Reset the ref guard when the `active` flag causes a response to be discarded.

**Rationale**: The ref guard's purpose is to prevent redundant API calls for the same contact. But when a response is discarded (because the effect was cleaned up and re-invoked), the ref guard incorrectly treats the re-invocation as a duplicate — even though no state was set from the previous call. By resetting the ref when `active` is false at response time, the next effect invocation will make a fresh API call.

**Alternatives considered**:

| Alternative | Description | Rejected Because |
|-------------|-------------|------------------|
| Remove ref guard entirely | Always re-fetch on effect re-run | Could cause unnecessary duplicate API calls on every `contactData` change |
| Track fetch completion in ref | Add a `completed` flag to the ref | More complex; ref would need 3 fields and additional logic |
| Use AbortController | Cancel in-flight requests on cleanup | More invasive change; doesn't solve the ref guard issue and the response may already be in transit |
| Memoize extractCompanyDomain differently | Prevent callback reference changes | Fragile; depends on understanding all upstream state changes |

**Implementation approach**:
- When `if (!active) return` is hit at line 362, also reset `lastFetchedOrgChartContactRef.current = null` so the next effect run can re-fetch.
- This is a 1-line fix that preserves the existing architecture and guard patterns.

## State Model

```
Initial State: fetchedCompanyInfo=null, isAddToOrgChartDisabled=false
  │
  ├─ No selectedContactId → isAddToOrgChartDisabled=true
  │
  ├─ extractCompanyDomain() returns domain → fetchedCompanyInfo={domain}, isAddToOrgChartDisabled=false
  │
  └─ extractCompanyDomain() returns "" → API call to 7B2F4C19
       │
       ├─ API returns hasCompany=true → fetchedCompanyInfo={id,name,domain}, isAddToOrgChartDisabled=false
       │
       ├─ API returns hasCompany=false → fetchedCompanyInfo=null, isAddToOrgChartDisabled=true
       │
       ├─ API returns 400 → fetchedCompanyInfo=null, isAddToOrgChartDisabled=true
       │
       ├─ API error → fetchedCompanyInfo=null, isAddToOrgChartDisabled=true
       │
       └─ active=false (cleanup ran) → DISCARD response, RESET ref guard ← THE FIX
```
