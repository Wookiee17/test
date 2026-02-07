# Implementation Plan: Contact Enrichment Skeleton Loading

## 1. Overview

**Feature**: Contact Enrichment Skeleton Loading  
**Spec Reference**: `specs/013-contact-enrichment-skeleton-loading/spec.md`  
**Created**: February 7, 2026  
**Status**: Implementation Complete  

---

## 2. Architecture & Design Decisions

### 2.1 State Management Strategy

**Decision**: Use multiple coordinated state variables to track different loading phases

**Rationale**: 
- Single loading state insufficient for complex enrichment flow
- Need to distinguish between: basic loading, enrichment loading, waiting state, and failure state
- Multiple states allow precise control over skeleton visibility

**States**:
| State | Type | Purpose |
|-------|------|---------|
| `isEnrichmentLoading` | boolean | Track if enrichment APIs are actively running |
| `waitForEnrichmentApi` | boolean | Waiting for 74683A13 after B49DF23F failure |
| `apisHaveFailed` | boolean | Both APIs completed without returning enriched data |
| `showOnlyPersonalIntelligence` | prop | G009/G010 error occurred (passed from parent) |

### 2.2 Skeleton Display Logic

**Decision**: Combine multiple conditions with AND/OR logic

**Logic**:
```typescript
shouldShowSkeletons = (
  loading || 
  externalLoading || 
  isEnrichmentLoading || 
  waitForEnrichmentApi
) && 
!isSubmittingEdit && 
contactTabs.length > 0 && 
!apisHaveFailed && 
!showOnlyPersonalIntelligence
```

**Rationale**:
- OR condition ensures skeletons show during any loading phase
- AND conditions prevent showing skeletons in error states
- `showOnlyPersonalIntelligence` acts as emergency brake when errors occur

### 2.3 Error Detection Strategy

**Decision**: Detect API failures indirectly through data absence

**Approach**:
1. Check if `contactData` exists (basic data loaded)
2. Check if no loading states are active
3. Check if enriched data (`personalityInsightsData`, `contactApiResponseKeyPersonnel`) is missing
4. Use 500ms delay to avoid false positives during transitions

**Rationale**:
- Can't directly detect API failures from component
- Data absence + no loading = APIs failed
- Delay prevents premature failure detection

### 2.4 Prop Drilling vs Context

**Decision**: Use prop drilling for `showOnlyPersonalIntelligence`

**Flow**:
```
Dashboard.tsx (state) 
  → TabContent.tsx (prop) 
    → ContactTabularView.tsx (prop)
```

**Rationale**:
- Single prop, short chain
- No need for context complexity
- Clear data flow for debugging

---

## 3. Implementation Steps

### Step 1: Add State Variables ✅
**File**: `ContactTabularView.tsx`  
**Changes**:
- Add `isEnrichmentLoading` state
- Add `waitForEnrichmentApi` state  
- Add `apisHaveFailed` state
- Add useEffect to reset states on contact change

### Step 2: Update Skeleton Logic ✅
**File**: `ContactTabularView.tsx`  
**Changes**:
- Modify `shouldShowSkeletons` to include new states
- Add `!showOnlyPersonalIntelligence` condition

### Step 3: Implement API Failure Detection ✅
**File**: `ContactTabularView.tsx`  
**Changes**:
- Add useEffect to detect when APIs have failed
- Set `apisHaveFailed` when no enriched data and not loading
- Include 500ms delay for stability

### Step 4: Update Enrichment API Function ✅
**File**: `ContactTabularView.tsx`  
**Changes**:
- Reset `apisHaveFailed` when enrichment starts
- Reset `waitForEnrichmentApi` when enrichment starts/completes

### Step 5: Pass Props Through Component Tree ✅
**Files**: 
- `Dashboard.tsx` (4 locations)
- `TabContent.tsx` (type definition + JSX)

**Changes**:
- Add `showOnlyPersonalIntelligence` to all contactData objects
- Add prop type definition in TabContent.tsx
- Pass prop to ContactTabularView

### Step 6: Conditional Email Template Card ✅
**File**: `ContactTabularView.tsx`  
**Changes**:
- Add `personalityInsightsData?.data` condition to EmailPersonalizationCard
- Apply to both `getEmailCards()` and prospecting intelligence tab render

### Step 7: Disable Tab Switching ✅
**File**: `ContactTabularView.tsx`  
**Changes**:
- Update tab button disabled class logic
- Update tab button disabled attribute
- Update `handleTabChange` early return condition

---

## 4. Files Modified

### Primary Files
| File | Lines Changed | Purpose |
|------|---------------|---------|
| `ContactTabularView.tsx` | ~80 lines | Core skeleton loading logic |
| `Dashboard.tsx` | ~12 lines | Pass `showOnlyPersonalIntelligence` prop |
| `TabContent.tsx` | ~6 lines | Type definition and prop passing |

### Key Functions Modified
| Function | Location | Change |
|----------|----------|--------|
| `callEnrichmentAPIs` | ContactTabularView.tsx | Reset states on start/complete |
| `getEmailCards` | ContactTabularView.tsx | Add enrichment data condition |
| `handleTabChange` | ContactTabularView.tsx | Add loading state checks |
| `fetchContactData` | Dashboard.tsx | Set `showOnlyPersonalIntelligence` on G009 error |

---

## 5. Testing Strategy

### Unit Tests
- Test state transitions for each loading state
- Test `shouldShowSkeletons` logic with all combinations
- Test API failure detection with mock data

### Integration Tests
- Test full flow: contact click → skeletons → error toast → skeletons hide
- Test tab switching during loading
- Test rapid contact switching

### Manual Tests
1. Contact with valid data → skeletons → cards appear
2. Contact with invalid LinkedIn → skeletons → toast → skeletons hide
3. Contact with no email → skeletons → limited cards
4. Rapid tab switching during loading
5. Switch contacts while loading

---

## 6. Risks & Mitigations

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Skeletons stuck showing | High | Low | 500ms timeout for `apisHaveFailed` |
| Skeletons hide too early | Medium | Low | Multiple OR conditions in `shouldShowSkeletons` |
| State not resetting | Medium | Low | useEffect on `selectedContactId` change |
| TypeScript errors | Low | Medium | Added prop to all contactData objects |

---

## 7. Rollback Plan

If issues occur:
1. Revert `shouldShowSkeletons` to original logic
2. Remove `showOnlyPersonalIntelligence` prop from all files
3. Revert EmailPersonalizationCard conditions
4. Test with contacts that have valid/invalid LinkedIn URLs

---

## 8. Post-Implementation Review

### What Worked
- Multiple coordinated states provide precise control
- `showOnlyPersonalIntelligence` integration with existing error handling
- 500ms delay prevents false positives

### What Could Be Improved
- State management is complex; consider reducer pattern for future
- Prop drilling could be replaced with context if more features need error state

### Lessons Learned
- Always include error states in loading logic
- Test with real API failures, not just success cases
- Coordinate with existing error handling (toast notifications)
