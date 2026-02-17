# Implementation Tasks: Test Meeting Summary API

**Feature**: Test Meeting Summary API in Meeting Detail Page  
**Branch**: `001-test-meeting-summary-api`  
**Created**: Feb 4, 2026  
**Status**: Ready for Implementation  

---

## Task Overview

| Task ID | Description | Priority | Status | Est. Time |
|---------|-------------|----------|--------|-----------|
| T001 | Define MeetingSummary TypeScript types | P0 | ⏳ Pending | 30 min |
| T002 | Create meeting summary API service | P0 | ⏳ Pending | 45 min |
| T003 | Create MeetingSummaryCard component | P0 | ⏳ Pending | 2 hours |
| T004 | Integrate with MeetingDetail page | P0 | ⏳ Pending | 1 hour |
| T005 | Add refresh/regenerate functionality | P1 | ⏳ Pending | 45 min |
| T006 | Add copy-to-clipboard feature | P1 | ⏳ Pending | 30 min |
| T007 | Implement caching with IndexedDB | P1 | ⏳ Pending | 1.5 hours |
| T008 | Create error boundary component | P1 | ⏳ Pending | 45 min |
| T009 | Handle empty/pending states | P1 | ⏳ Pending | 45 min |
| T010 | Write unit tests | P2 | ⏳ Pending | 2 hours |
| T011 | Manual testing and validation | P2 | ⏳ Pending | 1 hour |

---

## Phase 1: Foundation & Types (P0)

### T001: Define MeetingSummary TypeScript types
**Priority**: P0 | **Estimated Time**: 30 minutes

**Description**: Create TypeScript interfaces and enums for meeting summary data structures.

**Acceptance Criteria**:
- [ ] `MeetingSummary` interface defined with all required fields
- [ ] `MeetingSummaryResponse` interface for API responses
- [ ] `MeetingSummaryStatus` enum defined (pending, completed, failed)
- [ ] Types exported and ready for use

**Files to Create**:
- `src/types/meetingSummary.ts`

**Implementation Notes**:
```typescript
export type MeetingSummaryStatus = 'pending' | 'completed' | 'failed';

export interface MeetingSummary {
  meetingId: string;
  summary: string;
  keyPoints: string[];
  actionItems: string[];
  generatedAt: string;
  status: MeetingSummaryStatus;
}
```

**Dependencies**: None

---

### T002: Create meeting summary API service
**Priority**: P0 | **Estimated Time**: 45 minutes

**Description**: Create API service functions to fetch meeting summary from the backend.

**Acceptance Criteria**:
- [ ] `fetchMeetingSummary(meetingId: string)` function implemented
- [ ] Proper error handling with user-friendly messages
- [ ] Authentication headers included
- [ ] Request/response logging for debugging
- [ ] Return type is `Promise<MeetingSummary>`

**Files to Create**:
- `src/services/meetingSummaryApi.ts`

**Implementation Notes**:
- Use existing API_BASE_URL constant
- Handle 404 (not found), 401 (unauthorized), 500 (server error) cases
- Transform API errors into consistent error format

**Dependencies**: T001

---

## Phase 2: Core Component (P0)

### T003: Create MeetingSummaryCard component
**Priority**: P0 | **Estimated Time**: 2 hours

**Description**: Create the main component to display meeting summary with loading, error, and success states.

**Acceptance Criteria**:
- [ ] Component accepts `meetingId` and optional `summary` props
- [ ] Loading state shows skeleton or spinner
- [ ] Error state shows message with retry button
- [ ] Success state displays formatted summary content
- [ ] Key points and action items displayed in separate sections
- [ ] Uses Teams design system styling
- [ ] Component is responsive

**Files to Create**:
- `src/components/meetings/MeetingSummaryCard.tsx`

**Implementation Notes**:
- Use existing Card, Button, Spinner components from design system
- Implement state management: 'loading' | 'error' | 'success' | 'empty'
- Format summary text with proper typography

**Dependencies**: T001, T002

---

### T004: Integrate with MeetingDetail page
**Priority**: P0 | **Estimated Time**: 1 hour

**Description**: Add MeetingSummaryCard to the MeetingDetail page and wire up data fetching.

**Acceptance Criteria**:
- [ ] MeetingSummaryCard imported and added to MeetingDetail
- [ ] Summary fetched when meetingId is available
- [ ] Data passed to MeetingSummaryCard as props
- [ ] Component positioned appropriately in page layout
- [ ] No visual regressions or layout breaks
- [ ] Component re-renders when meeting changes

**Files to Modify**:
- `src/components/meetings/MeetingDetail.tsx`

**Implementation Notes**:
- Add state for meetingSummary in MeetingDetail
- Use useEffect to fetch summary when meetingId changes
- Position summary card after meeting info or in a new section

**Dependencies**: T003

---

## Phase 3: Enhanced Features (P1)

### T005: Add refresh/regenerate functionality
**Priority**: P1 | **Estimated Time**: 45 minutes

**Description**: Add a refresh button to re-fetch meeting summary on demand.

**Acceptance Criteria**:
- [ ] Refresh button added to summary card header
- [ ] Button triggers new API call on click
- [ ] Button disabled during refresh (loading state)
- [ ] Summary updates with fresh content after refresh
- [ ] Cache cleared on refresh action

**Files to Modify**:
- `src/components/meetings/MeetingSummaryCard.tsx`
- `src/services/meetingSummaryApi.ts`

**Implementation Notes**:
- Use RefreshCw icon from lucide-react
- Show spinner on button while refreshing
- Clear cache before making new API call

**Dependencies**: T004

---

### T006: Add copy-to-clipboard feature
**Priority**: P1 | **Estimated Time**: 30 minutes

**Description**: Add button to copy summary content to clipboard.

**Acceptance Criteria**:
- [ ] Copy button added to summary card header
- [ ] Click copies formatted summary content
- [ ] Success toast/notification shown after copy
- [ ] Handles clipboard API errors gracefully
- [ ] Content pastes with proper formatting

**Files to Modify**:
- `src/components/meetings/MeetingSummaryCard.tsx`

**Implementation Notes**:
- Use Copy icon from lucide-react
- Format copied content: summary + key points + action items
- Use existing toast notification system
- Feature detection for navigator.clipboard API

**Dependencies**: T004

---

## Phase 4: State Management & Caching (P1)

### T007: Implement caching with IndexedDB
**Priority**: P1 | **Estimated Time**: 1.5 hours

**Description**: Add IndexedDB caching for meeting summary data to improve performance.

**Acceptance Criteria**:
- [ ] Cache functions added to indexedDB utils
- [ ] Cache key format: `meeting_summary_${meetingId}`
- [ ] Cache expiry set to 1 hour
- [ ] Cache-first strategy implemented
- [ ] Background refresh updates stale cache
- [ ] Cache cleared on manual refresh

**Files to Modify**:
- `src/utils/indexedDB.ts`
- `src/services/meetingSummaryApi.ts`

**Implementation Notes**:
- Add `saveMeetingSummaryCache`, `getMeetingSummaryCache`, `clearMeetingSummaryCache` functions
- Check cache before API call
- Update cache after successful fetch
- Use existing IndexedDB store structure

**Dependencies**: T002

---

## Phase 5: Error Handling & Edge Cases (P1)

### T008: Create error boundary component
**Priority**: P1 | **Estimated Time**: 45 minutes

**Description**: Create an error boundary to catch and handle MeetingSummaryCard crashes.

**Acceptance Criteria**:
- [ ] MeetingSummaryErrorBoundary component created
- [ ] Wraps MeetingSummaryCard in MeetingDetail
- [ ] Shows fallback UI on error
- [ ] Includes retry button in error state
- [ ] Logs errors for debugging

**Files to Create**:
- `src/components/meetings/MeetingSummaryErrorBoundary.tsx`

**Files to Modify**:
- `src/components/meetings/MeetingDetail.tsx`

**Implementation Notes**:
- Extend React.Component with componentDidCatch
- Show user-friendly error message
- Include retry functionality that resets error boundary

**Dependencies**: T004

---

### T009: Handle empty/pending states
**Priority**: P1 | **Estimated Time**: 45 minutes

**Description**: Implement proper handling for when summary is not yet generated or pending.

**Acceptance Criteria**:
- [ ] Pending state shows "Summary is being generated" message
- [ ] Failed state shows error with retry option
- [ ] Empty state handled appropriately
- [ ] UI distinguishes between pending, failed, and empty states
- [ ] User understands next steps in each case

**Files to Modify**:
- `src/components/meetings/MeetingSummaryCard.tsx`

**Implementation Notes**:
- Add 'pending' and 'empty' states to component state machine
- Show info icon with message for pending state
- Show warning icon with message for failed state
- Include estimated time if available from API

**Dependencies**: T004

---

## Phase 6: Testing (P2)

### T010: Write unit tests
**Priority**: P2 | **Estimated Time**: 2 hours

**Description**: Create unit tests for components and service functions.

**Acceptance Criteria**:
- [ ] Tests for MeetingSummaryCard component
- [ ] Tests for meetingSummaryApi service
- [ ] Tests for cache utility functions
- [ ] Tests cover loading, error, and success states
- [ ] All tests pass in CI

**Files to Create**:
- `src/components/meetings/__tests__/MeetingSummaryCard.test.tsx`
- `src/services/__tests__/meetingSummaryApi.test.ts`

**Implementation Notes**:
- Use existing testing framework (Jest/React Testing Library)
- Mock API calls and cache functions
- Test user interactions (click refresh, click copy)

**Dependencies**: T003, T007, T008

---

### T011: Manual testing and validation
**Priority**: P2 | **Estimated Time**: 1 hour

**Description**: Perform manual testing to validate all acceptance criteria.

**Acceptance Criteria**:
- [ ] View summary for completed meeting works
- [ ] Refresh functionality works
- [ ] Copy to clipboard works
- [ ] Error handling tested (network failure, 404, 500)
- [ ] Pending state displays correctly
- [ ] All success criteria validated

**Test Scenarios**:
1. Navigate to meeting detail page with completed meeting
2. Verify summary loads and displays
3. Click refresh button, verify new data loads
4. Click copy button, verify clipboard content
5. Test with network disconnected (error state)
6. Test with meeting that has no summary (pending/empty state)

**Dependencies**: All previous tasks

---

## Execution Order

```
Phase 1 (Foundation):
  T001 -> T002

Phase 2 (Core):
  T003 -> T004

Phase 3 (Features - Parallel):
  T005, T006

Phase 4 (Caching):
  T007

Phase 5 (Error Handling - Parallel):
  T008, T009

Phase 6 (Testing):
  T010 -> T011
```

**Total Estimated Time**: ~11 hours

---

## Definition of Done

- [ ] All P0 and P1 tasks completed
- [ ] All acceptance criteria met
- [ ] Code reviewed and approved
- [ ] Unit tests passing (minimum 80% coverage)
- [ ] Manual testing completed
- [ ] No console errors or warnings
- [ ] Follows project coding standards
- [ ] Documentation updated (if applicable)

---

## Notes

- Start with Phase 1 tasks to establish foundation
- Phase 2 is critical path - complete before moving to enhancements
- Phase 3 and 4 can be worked in parallel
- Testing should be ongoing, not just at the end
- Consider creating mock API responses for development
