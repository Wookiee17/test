# Implementation Plan: Test Meeting Summary API

**Feature**: Test Meeting Summary API in Meeting Detail Page  
**Branch**: `001-test-meeting-summary-api`  
**Created**: Feb 4, 2026  
**Status**: Draft  

---

## Plan Summary

This plan outlines the implementation approach for integrating the meeting summary API into the Meeting Detail page. The feature will enable users to view AI-generated meeting summaries with support for loading states, error handling, refresh functionality, and copy-to-clipboard features.

---

## Constitution Check

Before proceeding, verify this plan adheres to project principles:

- [ ] **I. Minimalism**: Each component/function does one thing well; no premature abstraction
- [ ] **II. Locality**: Related code is colocated; clear module boundaries
- [ ] **III. Explicitness**: Clear naming, minimal implicit state, explicit data flow
- [ ] **IV. Testability**: Pure functions where possible; clear seams for testing
- [ ] **V. Immutability**: State changes are explicit and predictable
- [ ] **VI. Types**: TypeScript used for domain modeling; types reflect business logic
- [ ] **VII. Documentation**: Why over what; context for decisions preserved

---

## Phase 1: Foundation & Types (Priority: P0)

### 1.1 Define MeetingSummary Types
**Task**: Create TypeScript interfaces for meeting summary data structures.

**Design Decisions**:
- Define `MeetingSummary` interface with required fields: meetingId, summary, keyPoints, actionItems, generatedAt, status
- Define `MeetingSummaryResponse` for API response structure
- Define `MeetingSummaryStatus` enum for status values (pending, completed, failed)

**Acceptance Criteria**:
- Types are defined in a dedicated types file
- Types align with expected API response structure
- All fields have appropriate TypeScript types

**Files to Create/Modify**:
- `src/types/meetingSummary.ts` (new file)

---

### 1.2 API Service Layer
**Task**: Create API service functions for meeting summary endpoints.

**Design Decisions**:
- Create a `meetingSummaryApi` service with `fetchMeetingSummary(meetingId: string)` function
- Include proper error handling and response parsing
- Add request/response logging for debugging

**Acceptance Criteria**:
- Service function returns typed Promise<MeetingSummary>
- Errors are caught and transformed into user-friendly messages
- Authentication headers are properly included

**Files to Create/Modify**:
- `src/services/meetingSummaryApi.ts` (new file)

---

## Phase 2: Core Component (Priority: P0)

### 2.1 MeetingSummaryCard Component
**Task**: Create the main component to display meeting summary content.

**Design Decisions**:
- Component accepts `meetingId` and `summary` props
- Implements loading, error, and success states
- Uses existing Teams design system components and styling
- Includes formatted display for key points and action items

**Acceptance Criteria**:
- Component displays summary content with proper formatting
- Loading state shows skeleton or spinner
- Error state shows user-friendly message with retry option
- Component is responsive and follows design system

**Files to Create/Modify**:
- `src/components/meetings/MeetingSummaryCard.tsx` (new file)

---

### 2.2 Integration with MeetingDetail Page
**Task**: Integrate MeetingSummaryCard into the existing MeetingDetail component.

**Design Decisions**:
- Add MeetingSummaryCard to the MeetingDetail page layout
- Fetch summary data when meeting loads
- Cache summary data to avoid redundant API calls
- Position summary section appropriately in the page flow

**Acceptance Criteria**:
- Summary card appears on Meeting Detail page
- Data is fetched when meeting ID is available
- Component re-renders when meeting changes
- No layout breaks or visual regressions

**Files to Modify**:
- `src/components/meetings/MeetingDetail.tsx` (modify)

---

## Phase 3: Enhanced Features (Priority: P1)

### 3.1 Refresh/Regenerate Functionality
**Task**: Add refresh button to re-fetch meeting summary.

**Design Decisions**:
- Add refresh button in the summary card header
- Implement loading state during refresh
- Clear cache and force new API call on refresh
- Disable button while refresh is in progress

**Acceptance Criteria**:
- Refresh button triggers new API call
- Loading state prevents duplicate requests
- Summary updates with fresh content after refresh
- Button is disabled during refresh operation

**Files to Modify**:
- `src/components/meetings/MeetingSummaryCard.tsx` (modify)
- `src/services/meetingSummaryApi.ts` (modify to add cache clearing)

---

### 3.2 Copy-to-Clipboard Feature
**Task**: Add button to copy summary content to clipboard.

**Design Decisions**:
- Add copy button in summary card header
- Copy formatted text including key points and action items
- Show success toast/notification after copy
- Handle clipboard API errors gracefully

**Acceptance Criteria**:
- Copy button copies all summary content
- Success notification appears after copy
- Content pastes with proper formatting
- Error handling for clipboard failures

**Files to Modify**:
- `src/components/meetings/MeetingSummaryCard.tsx` (modify)

---

## Phase 4: State Management & Caching (Priority: P1)

### 4.1 Local Cache Implementation
**Task**: Implement caching mechanism for meeting summary data.

**Design Decisions**:
- Use existing IndexedDB utilities for caching
- Cache key: `meeting_summary_${meetingId}`
- Set cache expiry (e.g., 1 hour)
- Implement cache-first strategy with background refresh

**Acceptance Criteria**:
- Summary data is cached after first fetch
- Cached data is used for subsequent visits
- Cache respects expiry time
- Background refresh updates stale cache

**Files to Modify**:
- `src/utils/indexedDB.ts` (add meeting summary cache functions)
- `src/services/meetingSummaryApi.ts` (integrate caching)

---

## Phase 5: Error Handling & Edge Cases (Priority: P1)

### 5.1 Error Boundary Implementation
**Task**: Add error boundary around MeetingSummaryCard component.

**Design Decisions**:
- Wrap MeetingSummaryCard in error boundary
- Display fallback UI on component crash
- Include retry option in error state
- Log errors for debugging

**Acceptance Criteria**:
- Component crashes don't break entire page
- Error boundary shows user-friendly message
- Retry functionality works after error
- Errors are logged to console/monitoring

**Files to Create/Modify**:
- `src/components/meetings/MeetingSummaryErrorBoundary.tsx` (new file)
- `src/components/meetings/MeetingDetail.tsx` (modify to wrap component)

---

### 5.2 Empty/Pending State Handling
**Task**: Handle cases where summary is not yet generated.

**Design Decisions**:
- Show informative message when summary is pending
- Include estimated wait time if available
- Provide option to refresh/check status
- Differentiate between "not yet generated" and "generation failed"

**Acceptance Criteria**:
- Pending state shows appropriate message
- Failed generation shows error with retry option
- UI distinguishes between pending and failed states
- User understands next steps in each case

**Files to Modify**:
- `src/components/meetings/MeetingSummaryCard.tsx` (modify)

---

## Technical Architecture

### Component Hierarchy
```
MeetingDetail
└── MeetingSummaryErrorBoundary
    └── MeetingSummaryCard
        ├── SummaryHeader (title, refresh, copy buttons)
        ├── SummaryContent (main summary text)
        ├── KeyPointsList (key discussion points)
        └── ActionItemsList (actionable tasks)
```

### Data Flow
```
1. MeetingDetail mounts with meetingId
2. Fetch meeting summary from API (with cache check)
3. Store in local state
4. Pass to MeetingSummaryCard as props
5. User actions (refresh, copy) trigger service calls
6. Cache updates on successful fetch
```

### API Integration
```typescript
// Endpoint: GET /api/meetings/{meetingId}/summary
// Response: MeetingSummaryResponse
{
  meetingId: string;
  summary: string;
  keyPoints: string[];
  actionItems: string[];
  generatedAt: string;
  status: 'pending' | 'completed' | 'failed';
}
```

---

## Testing Strategy

### Unit Tests
- MeetingSummaryCard rendering with different states
- API service function error handling
- Copy-to-clipboard functionality
- Cache utility functions

### Integration Tests
- End-to-end flow from MeetingDetail to summary display
- Refresh functionality
- Error boundary behavior
- Cache hit/miss scenarios

### Manual Testing Scenarios
- View summary for completed meeting
- Refresh summary content
- Copy summary to clipboard
- Handle API errors (network failure, 404, 500)
- View pending summary state

---

## Dependencies & Risks

### External Dependencies
- Meeting summary API endpoint availability
- Authentication token management
- Clipboard API browser support

### Risks & Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| API not available | High | Implement mock service for development |
| Slow API response | Medium | Add caching and loading states |
| Browser compatibility | Low | Feature detection for clipboard API |
| Cache invalidation | Low | Clear cache on refresh action |

---

## Success Criteria Validation

| Criteria | How to Validate |
|----------|-----------------|
| SC-001: Load time < 3s cached, < 5s fresh | Performance testing with network throttling |
| SC-002: 95% successful API calls | Monitor API success rate in testing |
| SC-003: Refresh < 10 seconds | Timer-based testing |
| SC-004: Zero full-page crashes | Error boundary testing |
| SC-005: Copy with 100% fidelity | Clipboard content verification |

---

## Rollout Plan

1. **Development**: Implement all phases in feature branch
2. **Code Review**: Peer review with focus on error handling
3. **Testing**: Unit, integration, and manual testing
4. **Staging Deployment**: Deploy to staging environment
5. **UAT**: User acceptance testing with real meeting data
6. **Production Deployment**: Merge to develop, then main

---

## Notes

- This is a testing-focused feature to validate API integration
- Future enhancements may include: summary templates, export to PDF, sharing via email
- Consider adding analytics tracking for summary views and refresh actions
- Monitor API performance and adjust caching strategy as needed
