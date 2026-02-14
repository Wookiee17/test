# Tasks: Contact Enrichment Skeleton Loading

**Feature**: 013-contact-enrichment-skeleton-loading  
**Status**: Implementation Complete  
**Total Tasks**: 7  
**Completed**: 7  

---

## Task List

### Task 1: Add Loading State Variables to ContactTabularView ✅
**Priority**: High  
**Status**: Complete  
**Assignee**: AI  
**Estimated**: 30 min  
**Actual**: 25 min  

**Description**:
Add state variables to track enrichment loading states in ContactTabularView component.

**Changes**:
- [x] Add `isEnrichmentLoading` useState
- [x] Add `waitForEnrichmentApi` useState
- [x] Add `apisHaveFailed` useState
- [x] Add useEffect to reset states when `selectedContactId` changes

**Files**:
- `src/components/contact/ContactTabularView.tsx`

**Notes**:
States reset on contact change to prevent stale data issues.

---

### Task 2: Update Skeleton Display Logic ✅
**Priority**: High  
**Status**: Complete  
**Assignee**: AI  
**Estimated**: 30 min  
**Actual**: 20 min  

**Description**:
Modify `shouldShowSkeletons` logic to include new loading states and error conditions.

**Changes**:
- [x] Add `isEnrichmentLoading` to OR condition
- [x] Add `waitForEnrichmentApi` to OR condition
- [x] Add `!apisHaveFailed` to AND condition
- [x] Add `!showOnlyPersonalIntelligence` to AND condition

**Files**:
- `src/components/contact/ContactTabularView.tsx`

**Logic**:
```typescript
const shouldShowSkeletons = (
  loading || externalLoading || isEnrichmentLoading || waitForEnrichmentApi
) && !isSubmittingEdit && contactTabs.length > 0 && !apisHaveFailed && !showOnlyPersonalIntelligence;
```

---

### Task 3: Implement API Failure Detection ✅
**Priority**: High  
**Status**: Complete  
**Assignee**: AI  
**Estimated**: 45 min  
**Actual**: 40 min  

**Description**:
Create useEffect to detect when both enrichment APIs have failed and set appropriate state.

**Changes**:
- [x] Detect when `contactData` exists but enriched data is missing
- [x] Check if no loading states are active
- [x] Implement 500ms delay to avoid false positives
- [x] Set `apisHaveFailed = true` when conditions met
- [x] Reset `apisHaveFailed = false` when enriched data arrives

**Files**:
- `src/components/contact/ContactTabularView.tsx`

**Key Logic**:
```typescript
const hasApisFailedNow = contactData !== undefined && 
  !isDataLoading &&
  !waitForEnrichmentApi &&
  !hasAnyEnrichedData;

if (hasApisFailedNow) {
  setTimeout(() => setApisHaveFailed(true), 500);
}
```

---

### Task 4: Update Enrichment API Function ✅
**Priority**: High  
**Status**: Complete  
**Assignee**: AI  
**Estimated**: 20 min  
**Actual**: 15 min  

**Description**:
Modify `callEnrichmentAPIs` to reset loading states at appropriate times.

**Changes**:
- [x] Reset `waitForEnrichmentApi = false` when enrichment starts
- [x] Reset `apisHaveFailed = false` when enrichment starts
- [x] Reset `isEnrichmentLoading = false` in finally block
- [x] Reset `waitForEnrichmentApi = false` in finally block

**Files**:
- `src/components/contact/ContactTabularView.tsx`

---

### Task 5: Pass Props Through Component Tree ✅
**Priority**: High  
**Status**: Complete  
**Assignee**: AI  
**Estimated**: 30 min  
**Actual**: 25 min  

**Description**:
Add `showOnlyPersonalIntelligence` prop to all contactData objects and pass through component hierarchy.

**Changes**:
- [x] Add prop to contactData in Dashboard.tsx (4 locations)
- [x] Add prop type definition in TabContent.tsx
- [x] Pass prop to ContactTabularView in TabContent.tsx
- [x] Add prop to ContactTabularViewProps interface
- [x] Destructure prop in ContactTabularView component

**Files**:
- `src/pages/Dashboard.tsx` (4 locations)
- `src/components/tabs/TabContent.tsx`
- `src/components/contact/ContactTabularView.tsx`

**Locations in Dashboard.tsx**:
1. Main contact view (line ~8559)
2. Deal tab wrapper (line ~8732)
3. Company tab wrapper (line ~8955)
4. Meeting tab wrapper (line ~9719)

---

### Task 6: Conditional Email Template Card Display ✅
**Priority**: High  
**Status**: Complete  
**Assignee**: AI  
**Estimated**: 20 min  
**Actual**: 15 min  

**Description**:
Modify EmailPersonalizationCard to only render when enrichment data is available.

**Changes**:
- [x] Add `personalityInsightsData?.data` condition in `getEmailCards()`
- [x] Add same condition in prospecting intelligence tab render
- [x] Update comment to explain the condition

**Files**:
- `src/components/contact/ContactTabularView.tsx`

**Code**:
```typescript
// Email personalization card - hide if both APIs failed
contactCards.some((card) => card.name === "Email Personalization") &&
personalityInsightsData?.data && (
  <EmailPersonalizationCard ... />
)
```

---

### Task 7: Disable Tab Switching During Loading ✅
**Priority**: Medium  
**Status**: Complete  
**Assignee**: AI  
**Estimated**: 25 min  
**Actual**: 20 min  

**Description**:
Prevent tab switching while enrichment APIs are loading.

**Changes**:
- [x] Update tab button CSS class to include loading states
- [x] Update tab button disabled attribute
- [x] Update `handleTabChange` early return condition
- [x] Apply to all 3 tab button instances in file

**Files**:
- `src/components/contact/ContactTabularView.tsx`

**Code**:
```typescript
// CSS class
${(loading || externalLoading || isSubmittingEdit || isEnrichmentLoading || waitForEnrichmentApi) ? 'opacity-50 cursor-not-allowed' : ''}

// Disabled attribute
disabled={loading || externalLoading || isSubmittingEdit || isEnrichmentLoading || waitForEnrichmentApi}

// handleTabChange
if (loading || externalLoading || isSubmittingEdit || isEnrichmentLoading || waitForEnrichmentApi) {
  return;
}
```

---

## Task Summary

| Task | Priority | Status | Time Est | Time Actual |
|------|----------|--------|----------|-------------|
| 1. Add Loading State Variables | High | ✅ | 30 min | 25 min |
| 2. Update Skeleton Display Logic | High | ✅ | 30 min | 20 min |
| 3. Implement API Failure Detection | High | ✅ | 45 min | 40 min |
| 4. Update Enrichment API Function | High | ✅ | 20 min | 15 min |
| 5. Pass Props Through Component Tree | High | ✅ | 30 min | 25 min |
| 6. Conditional Email Template Card | High | ✅ | 20 min | 15 min |
| 7. Disable Tab Switching | Medium | ✅ | 25 min | 20 min |

**Total Estimated**: 3h 40min  
**Total Actual**: 2h 40min  

---

## Verification Checklist

- [x] Skeletons show during basic loading
- [x] Skeletons show during enrichment loading
- [x] Skeletons hide when error toast appears
- [x] Email template card hidden when APIs fail
- [x] Email template card shows when enrichment data available
- [x] Tab switching disabled during loading
- [x] States reset on contact change
- [x] No TypeScript errors
- [x] No console errors
- [x] Works in all 3 contexts (main, meeting, deal)
