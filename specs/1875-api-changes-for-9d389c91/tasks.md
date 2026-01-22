# Tasks: Add company_id Parameter to API 9D389C91

**Feature**: Add company_id Parameter to API 9D389C91  
**Branch**: `1875-api-changes-for-9d389c91`  
**Plan**: [plan.md](./plan.md) | **Spec**: [spec.md](./spec.md)

## Overview

This feature adds `company_id` as a query parameter to all API 9D389C91 calls across three React components. The implementation is straightforward with minimal scope and high parallelization potential.

**Total Tasks**: 6  
**Phases**: 2 (Foundational + User Stories)  
**Estimated Effort**: 2-3 hours  
**MVP Scope**: Complete all tasks (feature is minimal)

## Dependencies & Execution Order

```
Phase 1: Foundational (blocking)
├── T001: Identify company_id source in components
└── T002: Create helper function for API URL building

Phase 2: User Stories (can run in parallel)
├── [US1] T003: Update CompanyInsightsModal API call
├── [US2] T004: Update CompanyInsightsTab API call
└── [US2] T005: Update CompanyTabularView API call

Phase 3: Verification
└── T006: Test all three components with company_id parameter
```

**Parallel Execution**: Tasks T003, T004, T005 can run in parallel (different files, no dependencies)

---

## Phase 1: Foundational Setup

### Goal
Establish the foundation for adding company_id parameter to API calls.

### Independent Test Criteria
- Helper function correctly builds API URLs with company_id parameter
- company_id source is identified in component props/context

---

- [ ] T001 Identify company_id source and availability in CompanyInsightsModal, CompanyInsightsTab, and CompanyTabularView components
  - **File**: `src/components/company/CompanyInsightsModal.tsx`, `src/components/company/CompanyInsightsTab.tsx`, `src/components/company/CompanyTabularView.tsx`
  - **Action**: Determine where company_id comes from (props, context, state, or parent component)
  - **Acceptance**: Document the company_id source for each component

- [ ] T002 Create or identify helper function for building API URLs with company_id parameter
  - **File**: `src/lib/utils.ts` or `src/services/api.ts`
  - **Action**: Create a reusable function that builds the API URL with both linkedin_url and company_id parameters, handling cases where company_id may be undefined
  - **Acceptance**: Function accepts (endpoint, linkedinUrl, companyId) and returns properly formatted URL with query parameters

---

## Phase 2: User Story Implementation

### User Story 1: Pass company_id to Company Insights API (P1)

**Goal**: Update CompanyInsightsModal and CompanyInsightsTab to include company_id in API calls

**Independent Test Criteria**:
- API requests from both components include company_id parameter
- Components still function when company_id is unavailable
- Data is properly displayed after API response

---

- [ ] T003 [P] [US1] Update CompanyInsightsModal API call to include company_id parameter
  - **File**: `src/components/company/CompanyInsightsModal.tsx` (line 197)
  - **Action**: Modify the API URL construction in the useEffect hook to include company_id query parameter
  - **Current**: `${GoLang_Company_Url}/api/v1/9D389C91?x-client=test&linkedin_url=${encodeURIComponent(linkedinUrl)}`
  - **New**: Add `&company_id=${companyId}` to the URL (handle undefined case)
  - **Acceptance**: API call includes company_id when available; request succeeds with or without company_id

- [ ] T004 [P] [US1] Update CompanyInsightsTab API call to include company_id parameter
  - **File**: `src/components/company/CompanyInsightsTab.tsx` (line 213)
  - **Action**: Modify the API URL construction in the useEffect hook to include company_id query parameter
  - **Current**: `${GoLang_Company_Url}/api/v1/9D389C91?x-client=test&linkedin_url=${encodeURIComponent(linkedinUrl)}`
  - **New**: Add `&company_id=${companyId}` to the URL (handle undefined case)
  - **Acceptance**: API call includes company_id when available; request succeeds with or without company_id

---

### User Story 2: Update Workforce Overview API Call (P2)

**Goal**: Update CompanyTabularView to include company_id in workforce overview API call

**Independent Test Criteria**:
- Workforce overview API request includes company_id parameter
- Workforce data is properly displayed
- Component handles missing company_id gracefully

---

- [ ] T005 [P] [US2] Update CompanyTabularView workforce overview API call to include company_id parameter
  - **File**: `src/components/company/CompanyTabularView.tsx` (line 669)
  - **Action**: Modify the API URL construction in the fetchWorkforceOverview function to include company_id query parameter
  - **Current**: `${GoLang_Company_Url}/api/v1/9D389C91?x-client=test&linkedin_url=${encodeURIComponent(linkedinUrl)}`
  - **New**: Add `&company_id=${companyId}` to the URL (handle undefined case)
  - **Acceptance**: API call includes company_id when available; request succeeds with or without company_id

---

## Phase 3: Verification & Testing

### Goal
Verify all changes work correctly and maintain backward compatibility

---

- [ ] T006 Verify all three API calls include company_id parameter and test backward compatibility
  - **Files**: `src/components/company/CompanyInsightsModal.tsx`, `src/components/company/CompanyInsightsTab.tsx`, `src/components/company/CompanyTabularView.tsx`
  - **Action**: 
    1. Test each component with company_id available (verify parameter is included in API request)
    2. Test each component without company_id (verify request still succeeds with linkedin_url alone)
    3. Verify data is correctly displayed in both scenarios
    4. Check browser console for any errors or warnings
  - **Acceptance**: All three components work correctly with and without company_id; no console errors; API responses are properly handled

---

## Implementation Notes

### Backward Compatibility Strategy
- All three components should gracefully handle undefined company_id
- API calls should succeed with linkedin_url alone when company_id is not available
- No breaking changes to existing component APIs or props

### Testing Strategy
- Manual testing in browser with and without company_id
- Verify network requests in browser DevTools
- Check that company insights data loads correctly

### Code Style
- Follow existing patterns in each component
- Maintain consistent error handling
- Use existing utility functions where applicable

---

## Success Criteria

✅ All three API 9D389C91 calls include company_id parameter when available  
✅ API requests succeed with or without company_id parameter  
✅ Company-specific data is returned from the API  
✅ No regression in existing functionality  
✅ All components handle missing company_id gracefully
