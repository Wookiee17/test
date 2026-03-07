# Feature Specification: Fix Stale Company Card Data on Cross-Page Navigation

**Feature Branch**: `1895-fix-stale-company-card`
**Created**: 2026-03-07
**Status**: Draft
**Input**: User description: "Bug Fix: When navigating from Meeting Page's Associated Companies to a Deal page and clicking Company Information, the company card initially shows stale data from the previously viewed company then data refreshes. Fix should show skeleton loading state instead of stale data when company ID changes."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Stale Company Data Shown on Deal Page After Meeting Navigation (Priority: P1)

A user is on the Meeting page viewing meeting details. They click on a company in the "Associated Companies" section, which loads that company's data into the application state. The user then navigates to a Deal page and opens the "Company Information" card. Instead of seeing a loading skeleton, they briefly see the previous company's data (from the meeting page) before the correct deal company data loads. This creates a confusing and misleading experience where the wrong company information is momentarily displayed.

**Why this priority**: This is the core bug. Displaying incorrect company data, even momentarily, can lead to user confusion and erode trust in the application's data accuracy. Users may mistake stale data for current data and make decisions based on wrong information.

**Independent Test**: Can be fully tested by navigating from a meeting's Associated Companies to a deal's Company Information card and verifying that a skeleton/loading indicator appears instead of stale company data.

**Acceptance Scenarios**:

1. **Given** a user has viewed a company from the Meeting page's Associated Companies section, **When** they navigate to a Deal page and the Company Information card loads, **Then** a skeleton loading state is displayed until the correct company data is fetched and rendered.
2. **Given** a user is on a Deal page with Company Information already loaded, **When** they navigate to a different Deal page, **Then** a skeleton loading state is displayed for the Company Information card until the new deal's company data loads.
3. **Given** a user navigates to a Deal page's Company Information card, **When** the company data is successfully fetched, **Then** the skeleton is replaced with the correct company data for that deal.

---

### User Story 2 - Consistent Loading State Across All Company Navigation Paths (Priority: P2)

When any navigation causes the company context to change (meeting to deal, deal to deal, company tab to deal), the application should consistently show a loading skeleton rather than stale data from the previous context.

**Why this priority**: While the primary bug occurs on the meeting-to-deal path, ensuring all navigation paths handle company state transitions consistently prevents similar bugs from appearing in other flows.

**Independent Test**: Can be tested by navigating between different deals, meetings, and company tabs and verifying that stale company data never appears — only skeletons or correct data.

**Acceptance Scenarios**:

1. **Given** a user has company data loaded from any source (meeting, deal, or company tab), **When** they navigate to a different context that displays company information, **Then** the previous company data is cleared and a skeleton is shown until new data loads.
2. **Given** a user rapidly navigates between multiple deals, **When** each deal's Company Information card renders, **Then** only the correct deal's company data is displayed — never data from a previously viewed deal.

---

### Edge Cases

- What happens when the new company data fetch fails? The skeleton should be replaced with an appropriate error or empty state, not the stale data.
- What happens when the user navigates away before the company data finishes loading? Any in-flight requests should be cancelled to prevent race conditions.
- What happens when a deal has no associated companies? The "No companies associated with this deal" empty state should show without any stale data flash.
- What happens when the user navigates back to a previously viewed deal? The skeleton should show briefly while data is re-fetched or loaded from cache with the correct deal context.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST clear all previously loaded company data from the display when the company context changes (e.g., navigating from one deal to another, or from a meeting to a deal).
- **FR-002**: The system MUST display a skeleton loading indicator in place of company information while new company data is being fetched.
- **FR-003**: The system MUST replace the skeleton with the correct company data once the fetch completes successfully.
- **FR-004**: The system MUST cancel any in-flight company data requests when the user navigates away from the current context before data loads.
- **FR-005**: The system MUST show an appropriate empty state (not stale data) if the new company data fetch fails or returns no companies.
- **FR-006**: The skeleton loading state MUST appear immediately upon context change — there should be no frame where stale data is visible.

### Key Entities

- **Company**: Represents a business entity associated with a deal or meeting. Key attributes: name, domain, logo, ID.
- **Deal**: A sales opportunity that may have one or more associated companies. Contains embedded company data in its detail response.
- **Meeting**: A scheduled event that may have associated companies. Contains embedded company data in its detail response.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users never see stale company data when navigating between different deals or from meetings to deals — a loading skeleton is shown instead, 100% of the time.
- **SC-002**: The correct company data is displayed within the normal data fetch time after navigation — no additional delay introduced by the fix.
- **SC-003**: No visual flash of incorrect company data occurs during any cross-page navigation involving company information.
- **SC-004**: The loading skeleton matches the existing application skeleton patterns for visual consistency.

## Assumptions

- The skeleton component from the UI library is already available and can be used inline within the Company Information card.
- The stale data issue originates from application-level company state not being cleared when navigating between different contexts (meeting to deal).
- The fix should follow existing patterns in the codebase for handling loading states (resetting sections to a loading state on context change).
- Existing caching mechanisms should continue to work — the fix only addresses the visual display of stale data during transitions, not the caching strategy itself.
