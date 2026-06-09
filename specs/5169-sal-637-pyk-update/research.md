# Research: SAL-637 — People You Know Tile API Update

**Branch**: `5169-sal-637-pyk-update` | **Date**: 2026-06-09

## Current State

### Fetch Location
`src/pages/Dashboard.tsx` lines 4806–4838

A single `fetch` call to `${GoLang_API_BASE_URL}/43EDAF7F?domain=${domain}&x-client=saleslife` sets the `companyApiResponsePeopleYouKnow` React state.

### Prop Chain (Company Page)
```
Dashboard.tsx
  └─ companyApiResponsePeopleYouKnow (state) ─┐
       ├─ passed via companyData object to CompanyTabWrapper
       │    └─ CompanyTabWrapper → TabManager → TabContent → CompanyTabularView
       └─ passed as direct prop to CompanyTabularView (line 9759)
```

### Consumer: CompanyTabularView
`src/components/company/CompanyTabularView.tsx`

Line 692: `const peopleYouKnowData = companyApiResponsePeopleYouKnow?.data`

Four usages of `peopleYouKnowData.contacts`:
1. **My Contacts card** (line 1157): `.filter((c) => c.is_contact)` — needs to stay on old endpoint
2. **People You Know card** (line 1169): `.filter((c) => !c.is_contact)` — switches to new endpoint
3. **CustomPeopleYouKnowCard** (line 1547): unfiltered, shown in card/list view — stays on old endpoint
4. **CustomPeopleYouKnowCard** (line 1885): unfiltered, shown in dialog view — stays on old endpoint

### Error & Loading State
- `companyApiErrors.peopleYouKnow` boolean tracks fetch failure (declared in Dashboard.tsx line 363)
- Both tiles use `isLoading={isNewCompanyLoading && !companyApiResponsePeopleYouKnow}`
- Both tiles use `error={companyApiErrors?.peopleYouKnow ? "Could not load contacts" : null}`

### Non-Company Pages
`DealTabWrapper`, `ContactTabWrapper`, `MeetingTabWrapper` all carry `companyApiResponsePeopleYouKnow` (old endpoint). **No changes needed** — scope is Company Page only.

---

## Decision: Architecture for Separate Fetches

**Decision**: Add a second independent state `companyApiResponsePYK` fed by the new endpoint `B2D1F9A3`. Thread it through the same prop chain as `companyApiResponsePeopleYouKnow`.

**Rationale**: The clarification (Q1 → B) established that My Contacts keeps its own fetch. The cleanest way to achieve this is a dedicated state variable for the new endpoint, passed alongside the existing one. This avoids:
- Merging/splitting data from different endpoints on the client
- Any risk of cross-contaminating My Contacts data with the new endpoint's filtered result
- Breaking the four other `peopleYouKnowData.contacts` usages (CustomPeopleYouKnowCard × 2, My Contacts card) which all stay on the old endpoint

**Alternatives considered**:
- Merge responses client-side → rejected (creates ambiguity when is_contact flags overlap)
- Replace old endpoint globally → rejected (breaks Deal/Meeting/My Contacts behavior — violates FR-007, FR-004 of the clarified spec)

---

## New Endpoint Details

| Property | Value |
|----------|-------|
| Endpoint ID | `B2D1F9A3` |
| Base URL | `GoLang_API_BASE_URL` (same as old endpoint) |
| Method | GET |
| Query params | `domain=<company-domain>&x-client=saleslife` |
| Auth header | `authToken: localStorage.getItem("authToken")` |
| Response shape | Same as `PeopleYouKnowResponse` — confirmed by backend (clarification Q2) |
| Filter enforced | Backend only returns contacts with a completed meeting |

---

## Files to Change

| File | Change |
|------|--------|
| `src/pages/Dashboard.tsx` | Add `companyApiResponsePYK` state + new fetch; thread prop at all call sites |
| `src/components/company/CompanyTabWrapper.tsx` | Add `companyApiResponsePYK` to `companyData` interface |
| `src/components/tabs/TabContent.tsx` | Add `companyApiResponsePYK` to `companyData` type and pass it through |
| `src/components/company/CompanyTabularView.tsx` | Add `companyApiResponsePYK` prop; use it for People You Know card (line 1169) |

**Files NOT changing** (confirmed in scope):
- `src/components/cards/PeopleYouKnowCard.tsx` — display component unchanged
- `src/types/index.ts` — `PeopleYouKnowResponse` and `Personnel` types unchanged
- `DealTabWrapper`, `ContactTabWrapper`, `MeetingTabWrapper` — old endpoint unchanged
- `CustomPeopleYouKnowCard` — stays on old endpoint data

---

## Risks

| Risk | Mitigation |
|------|------------|
| New endpoint unavailable in dev/staging | Use localhost curl for dev testing; E2E gate requires SAL-630 deployed |
| companyApiResponsePYK is null before fetch completes | Same loading pattern as existing: `isLoading={isNewCompanyLoading && !companyApiResponsePYK}` |
| Dashboard.tsx call sites missed | Grep for all `companyApiResponsePeopleYouKnow` usages as prop before shipping |
