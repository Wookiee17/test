# Tasks: Add Skeleton Loader for Personality Data in Behavior Intelligence Tab

**Feature**: Add Skeleton Loader for Personality Data in Behavior Intelligence Tab  
**Branch**: `1876-skeleton-personality-loading`  
**Plan**: [plan.md](./plan.md) | **Spec**: [spec.md](./spec.md)

## Overview

This feature adds a skeleton loader to the behavior intelligence tab that displays while personality data is being fetched. The skeleton matches the layout of actual personality cards to prevent layout shift and provide visual feedback.

**Total Tasks**: 5  
**Phases**: 2 (Foundational + User Stories)  
**Estimated Effort**: 2-3 hours  
**MVP Scope**: Complete all tasks (feature is minimal)

## Dependencies & Execution Order

```
Phase 1: Foundational (blocking)
├── T001: Identify BehaviorIntelligenceTab component and loading states
└── T002: Create skeleton loader layout matching actual cards

Phase 2: User Stories (can run in parallel)
├── [US1] T003: Implement skeleton display logic during data loading
├── [US2] T004: Ensure skeleton matches card dimensions
└── [US3] T005: Handle multiple skeleton loaders

Phase 3: Verification
└── T006: Test skeleton loader appearance and transitions
```

**Parallel Execution**: Tasks T003, T004, T005 can run in parallel (different aspects of same component)

---

## Phase 1: Foundational Setup

### Goal
Establish the foundation for adding skeleton loader to behavior intelligence tab.

### Independent Test Criteria
- BehaviorIntelligenceTab component identified with loading state management
- Skeleton loader layout matches actual personality card dimensions

---

- [ ] T001 Identify BehaviorIntelligenceTab component and its loading states
  - **File**: `src/components/contact/BehaviorIntelligenceTab.tsx` (or similar path)
  - **Action**: Locate the component, identify loading state variables, and understand when personality data is being fetched
  - **Acceptance**: Document component location, loading state variables, and data fetch triggers

- [ ] T002 Create skeleton loader layout that matches actual personality cards
  - **File**: `src/components/contact/BehaviorIntelligenceTab.tsx`
  - **Action**: Design skeleton loader using existing Skeleton component from UI library to match the dimensions and layout of actual personality cards
  - **Acceptance**: Skeleton loader has same width, height, and spacing as actual cards; no layout shift when transitioning

---

## Phase 2: User Story Implementation

### User Story 1: Display Skeleton Loader While Personality Data Loads (P1)

**Goal**: Show skeleton loader when personality data is loading

**Independent Test Criteria**:
- Skeleton loader appears when tab is active and data is loading
- Skeleton loader disappears when data finishes loading
- No console errors during transition

---

- [ ] T003 [P] [US1] Implement skeleton display logic during data loading
  - **File**: `src/components/contact/BehaviorIntelligenceTab.tsx`
  - **Action**: Add conditional rendering to show skeleton loader when loading state is true and hide when data loads
  - **Current**: Render actual cards directly
  - **New**: Render skeleton loader when `isLoading === true`, render cards when `isLoading === false`
  - **Acceptance**: Skeleton appears immediately on tab navigation, disappears when data loads

---

### User Story 2: Skeleton Loader Matches Card Layout (P2)

**Goal**: Ensure skeleton dimensions match actual cards

**Independent Test Criteria**:
- No layout shift when skeleton transitions to actual cards
- Skeleton and cards occupy same space

---

- [ ] T004 [P] [US2] Ensure skeleton loader dimensions match actual personality cards
  - **File**: `src/components/contact/BehaviorIntelligenceTab.tsx`
  - **Action**: Verify skeleton loader has exact same width, height, padding, and margins as actual personality cards
  - **Acceptance**: Visual comparison shows no layout shift when skeleton transitions to cards; CLS metric is zero

---

### User Story 3: Handle Multiple Skeleton Loaders (P3)

**Goal**: Display correct number of skeleton loaders

**Independent Test Criteria**:
- Number of skeleton loaders matches expected card count
- All skeletons render and transition correctly

---

- [ ] T005 [P] [US3] Handle multiple skeleton loaders for expected card count
  - **File**: `src/components/contact/BehaviorIntelligenceTab.tsx`
  - **Action**: Render appropriate number of skeleton loaders based on expected personality card count (typically 3-5 cards)
  - **Acceptance**: Correct number of skeleton loaders appear; all transition smoothly to actual cards

---

## Phase 3: Verification & Testing

### Goal
Verify skeleton loader works correctly and transitions smoothly

---

- [ ] T006 Test skeleton loader appearance and transitions
  - **Files**: `src/components/contact/BehaviorIntelligenceTab.tsx`
  - **Action**: 
    1. Navigate to contact page and open behavior intelligence tab
    2. Verify skeleton loader appears immediately
    3. Verify skeleton loader is visible for at least 200ms (no flashing)
    4. Verify skeleton loader disappears when data loads
    5. Verify no layout shift occurs during transition
    6. Check browser DevTools for any console errors
    7. Verify correct number of skeleton loaders appear
  - **Acceptance**: Skeleton loader appears/disappears correctly; no layout shift; no console errors; smooth visual transition

---

## Implementation Notes

### Skeleton Loader Strategy
- Use existing Skeleton component from UI library (`@/components/ui/skeleton`)
- Create skeleton layout that mirrors actual personality card structure
- Ensure skeleton has same dimensions as actual cards

### Loading State Management
- Identify existing loading state variable in BehaviorIntelligenceTab
- Use conditional rendering to show skeleton when loading, cards when loaded
- Handle error states appropriately

### Performance Considerations
- Skeleton should appear within 100ms of tab navigation
- Skeleton should be visible for minimum 200ms to avoid flashing
- Smooth CSS transitions for skeleton-to-card transition

### Testing Strategy
- Manual testing in browser with network throttling to see skeleton
- Verify no layout shift using browser DevTools
- Test on different screen sizes to ensure responsive skeleton

---

## Success Criteria

✅ Skeleton loader appears immediately when behavior intelligence tab is active and data is loading  
✅ Skeleton loader is replaced with actual cards when data finishes loading  
✅ No cumulative layout shift (CLS) occurs during transition  
✅ Skeleton loader is visible for minimum 200ms to avoid flashing  
✅ Correct number of skeleton loaders appear based on expected card count  
✅ No console errors during skeleton display or transition
