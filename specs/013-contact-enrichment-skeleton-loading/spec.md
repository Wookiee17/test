# Feature: Contact Enrichment Skeleton Loading

## Overview

**Feature Name**: Contact Enrichment Skeleton Loading  
**Short Name**: `013-contact-enrichment-skeleton-loading`  
**Created**: February 7, 2026  
**Status**: Implementation Complete  
**Priority**: High  

---

## 1. User Story

As a **sales user** viewing contact details,
I want to **see skeleton loading states while enrichment APIs are fetching data**,
So that **I have a consistent loading experience and don't see broken UI when APIs fail**.

---

## 2. Problem Statement

### Current Pain Points
1. **Inconsistent Loading**: When opening a contact, skeletons disappear as soon as basic contact data loads, but enrichment APIs (B49DF23F, 74683A13) may still be running
2. **Broken UI on API Failure**: When both enrichment APIs fail, users see an incomplete contact view with some cards missing
3. **Email Template Card Shows Without Data**: The email template card was visible even when enrichment APIs failed, showing non-functional UI
4. **No Clear Error State**: When the "Invalid LinkedIn URL or Email" toast appears, skeletons were still showing, confusing users

### User Impact
- Users see a flash between basic data loading and enrichment completion
- Users may attempt to interact with non-functional cards (email template) when APIs fail
- Poor perceived performance due to inconsistent loading states

---

## 3. Goals & Objectives

### Primary Goals
1. **Continuous Skeleton Display**: Show skeleton cards throughout the entire enrichment loading process
2. **Hide Skeletons on Error**: Immediately hide skeletons when the "Invalid LinkedIn URL or Email" error toast appears
3. **Conditional Card Display**: Only show enrichment-dependent cards (email template) when enrichment data is available
4. **Smooth Transitions**: Eliminate UI flash between loading states

### Success Criteria
- Skeletons remain visible until **both** B49DF23F and 74683A13 APIs complete (success or failure)
- When the red "Invalid LinkedIn URL or Email" toast appears, skeletons hide within 500ms
- Email template card only appears when `personalityInsightsData` is available
- Tab switching is disabled during enrichment loading

---

## 4. User Scenarios

### Scenario 1: Normal Contact Loading (Happy Path)
**Given**: User clicks on a contact with valid LinkedIn URL and email  
**When**: Contact page opens  
**Then**: 
1. Skeleton cards display immediately
2. Basic contact info (name, photo) loads
3. Skeletons continue showing while enrichment APIs run
4. When enrichment completes, skeletons fade out and actual cards fade in
5. Email template card appears with enrichment data

**Acceptance Criteria**:
- [ ] Skeletons show continuously during entire loading process
- [ ] No flash or gap between skeletons and real cards
- [ ] All cards appear simultaneously when data is ready

---

### Scenario 2: Enrichment API Failure
**Given**: User clicks on a contact with invalid LinkedIn URL or email  
**When**: Contact page opens  
**Then**:
1. Skeleton cards display immediately
2. Basic contact info loads
3. Enrichment APIs attempt to fetch data
4. APIs fail with G009 error
5. Red "Invalid LinkedIn URL or Email" toast appears
6. **Skeletons immediately hide** (within 500ms)
7. **Email template card does NOT appear**
8. Only Personal Intelligence tab is visible

**Acceptance Criteria**:
- [ ] Skeletons hide when error toast appears
- [ ] Email template card is not visible
- [ ] User sees clear error state, not broken UI

---

### Scenario 3: Partial Data (One API Succeeds)
**Given**: User clicks on a contact where one enrichment API succeeds  
**When**: Contact page opens  
**Then**:
1. Skeleton cards display immediately
2. First enrichment API returns data
3. Skeletons continue showing until second API completes
4. When all APIs complete, skeletons fade out
5. Cards appear based on available data

**Acceptance Criteria**:
- [ ] Skeletons wait for ALL APIs to complete
- [ ] Cards only show when their required data is available

---

### Scenario 4: Tab Switching During Loading
**Given**: User opens a contact and skeletons are showing  
**When**: User attempts to click a different tab  
**Then**: Tab switching is disabled (button appears disabled)

**Acceptance Criteria**:
- [ ] Tab buttons show disabled state during loading
- [ ] Clicking disabled tabs does nothing
- [ ] Tabs become clickable once loading completes

---

## 5. Functional Requirements

### FR1: Skeleton Display Until All APIs Complete
**Priority**: High  
**Description**: Skeleton cards must remain visible until both B49DF23F and 74683A13 enrichment APIs complete (success or failure)  
**Acceptance Criteria**:
- Skeletons show when `loading`, `externalLoading`, `isEnrichmentLoading`, OR `waitForEnrichmentApi` is true
- Skeletons hide when `apisHaveFailed` is true
- Skeletons hide when `showOnlyPersonalIntelligence` is true (error state)

### FR2: Hide Skeletons on Error Toast
**Priority**: High  
**Description**: When the "Invalid LinkedIn URL or Email" toast appears, skeletons must hide immediately  
**Acceptance Criteria**:
- G009 error sets `showOnlyPersonalIntelligence = true`
- `shouldShowSkeletons` logic includes `!showOnlyPersonalIntelligence` condition
- Skeletons hide within 500ms of toast appearing

### FR3: Conditional Email Template Card
**Priority**: High  
**Description**: Email template card only displays when enrichment data (`personalityInsightsData`) is available  
**Acceptance Criteria**:
- EmailPersonalizationCard requires `personalityInsightsData?.data` to render
- Card is hidden when APIs fail
- Card appears when enrichment data is present

### FR4: Disable Tab Switching During Loading
**Priority**: Medium  
**Description**: Tab buttons must appear disabled and not respond to clicks during enrichment loading  
**Acceptance Criteria**:
- Tab buttons have disabled CSS class during loading
- `handleTabChange` returns early if loading states are active
- Disabled state includes: `loading`, `externalLoading`, `isEnrichmentLoading`, `waitForEnrichmentApi`

### FR5: Reset State on Contact Change
**Priority**: Medium  
**Description**: All loading states must reset when user switches to a different contact  
**Acceptance Criteria**:
- `apisHaveFailed` resets when `selectedContactId` changes
- `waitForEnrichmentApi` resets when `selectedContactId` changes
- `isEnrichmentLoading` resets when `selectedContactId` changes

---

## 6. Technical Context

### APIs Involved
| API | Purpose | Error Code |
|-----|---------|------------|
| B49DF23F | Fetch basic contact by ID | 404 (G010) |
| 74683A13 | Enrichment API for personality data | 400 (G009) |

### State Variables
| State | Purpose | Set When |
|-------|---------|----------|
| `isEnrichmentLoading` | Track if enrichment APIs are running | Enrichment starts/completes |
| `waitForEnrichmentApi` | Waiting for 74683A13 after B49DF23F | Have contactData but no enriched data |
| `apisHaveFailed` | Both APIs failed | No enriched data and not loading |
| `showOnlyPersonalIntelligence` | G009/G010 error occurred | Error toast shown |

---

## 7. UI/UX Requirements

### Skeleton Display Logic
```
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

### Tab Disabled State
- Opacity: 50%
- Cursor: not-allowed
- No hover effects
- No click response

### Error State
- Red toast notification appears
- Skeletons fade out (300ms transition)
- Only Personal Intelligence tab visible
- Email template card hidden

---

## 8. Success Metrics

### Performance Metrics
- **Skeleton Hide Time**: < 500ms after error toast appears
- **Loading Continuity**: No gap > 100ms between skeletons and content

### User Experience Metrics
- **Error State Clarity**: 100% of users see clear error when APIs fail
- **No Broken UI**: 0 instances of email template card showing without data

### Technical Metrics
- **State Consistency**: 100% of state resets on contact change
- **Tab Lock**: 100% of tab clicks blocked during loading

---

## 9. Assumptions & Dependencies

### Assumptions
1. Users prefer seeing skeletons longer rather than flash of incomplete UI
2. Email template card requires enrichment data to function properly
3. G009 error (Invalid LinkedIn) is the primary failure case to handle

### Dependencies
- Dashboard.tsx must pass `showOnlyPersonalIntelligence` prop
- TabContent.tsx must pass `showOnlyPersonalIntelligence` prop
- ContactTabularView.tsx must implement all loading state logic
- Toast notifications already implemented in Dashboard.tsx

---

## 10. Out of Scope

1. Changing skeleton designs or animations
2. Adding new skeleton types
3. Modifying API error responses
4. Changing toast notification designs
5. Adding retry mechanisms for failed APIs

---

## 11. Related Features

- **005-contact-show-all-cards**: Related to contact card display logic
- **1876-skeleton-personality-loading**: Related skeleton migration work

---

## 12. Notes & Considerations

### Implementation Notes
- State management is complex due to multiple loading states
- UseEffect dependencies must include all related states to avoid stale closures
- The 500ms delay for `apisHaveFailed` prevents false positives during transitions

### Testing Notes
- Test with contacts that have invalid LinkedIn URLs
- Test with contacts that have no email
- Test rapid contact switching
- Test tab switching during loading
- Verify skeletons hide when error toast appears
