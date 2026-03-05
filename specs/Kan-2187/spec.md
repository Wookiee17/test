# Feature Specification: Progressive Contact Data Loading

**Feature Branch**: `Kan-2187`
**Created**: 2026-03-05
**Status**: Draft
**Input**: User description: "In the ContactTabular page, when opening any contact, two APIs are called sequentially (74683A13 then 391ECA2F). Currently the UI remains in loading state until both APIs complete. The first API (74683A13) data should display immediately upon receipt, with skeleton loading shown only for sections dependent on the second API (391ECA2F)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Immediate Display of Profile Data (Priority: P1)

As a sales representative, when I open a contact's detail view, I want to see the contact's basic profile information (name, bio, work history, education, location) as soon as it becomes available from the first API call, without waiting for personality insights to load.

**Why this priority**: This is the core user-facing improvement. Currently users stare at a full loading skeleton for the entire duration of both API calls, even though the first API returns profile data much faster. Showing data progressively reduces perceived wait time and improves user productivity.

**Independent Test**: Can be tested by opening any contact and verifying that profile cards (basic info, work, education, locations, icebreakers) appear as soon as the first API (74683A13) responds, while personality-related cards show skeleton loaders.

**Acceptance Scenarios**:

1. **Given** a user opens a contact in the ContactTabular view, **When** the first API (74683A13) returns successfully, **Then** the profile cards (basic info, work history, education, locations, icebreakers) render immediately with the returned data.
2. **Given** a user opens a contact and the first API (74683A13) has returned, **When** the second API (391ECA2F) is still loading, **Then** the personality, communication, what-to-say, what-not-to-say, interests, and follow-up cards display skeleton loaders.
3. **Given** a user opens a contact, **When** both APIs have returned successfully, **Then** all cards display their respective data with no skeleton loaders visible.

---

### User Story 2 - Skeleton Loading for Personality Insights (Priority: P1)

As a sales representative, while waiting for personality insights to load, I want to see clearly recognizable skeleton placeholders for those specific cards so I understand more data is coming.

**Why this priority**: Tied to Story 1 - the skeleton loaders provide visual feedback that additional content is loading, preventing confusion about incomplete data.

**Independent Test**: Can be tested by throttling the second API (391ECA2F) in dev tools and verifying skeleton placeholders appear for personality-related cards while profile cards show data.

**Acceptance Scenarios**:

1. **Given** the first API has returned and the second API is still pending, **When** the user views the contact detail, **Then** skeleton loaders are visible for personality trait card, communication advice card, what-to-say card, what-not-to-say card, inside-nine-to-five card, and follow-up actions card.
2. **Given** the second API returns successfully, **When** the personality data is available, **Then** all skeleton loaders are replaced with actual data cards.
3. **Given** the second API fails, **When** the user views the contact detail, **Then** personality cards show an appropriate empty/error state rather than infinite skeleton loading.

---

### User Story 3 - Cached Data Handling (Priority: P2)

As a returning user, when I open a contact I've previously viewed, I want cached data to display instantly where available, with only stale or missing data triggering API calls and skeleton loaders.

**Why this priority**: Optimizes the experience for repeat views of the same contact, which is a common workflow for sales representatives preparing for follow-up calls.

**Independent Test**: Can be tested by opening a contact, navigating away, then reopening the same contact and verifying cached data displays instantly.

**Acceptance Scenarios**:

1. **Given** cached data exists for both APIs, **When** the user opens the contact, **Then** all cards render immediately from cache without showing any skeleton loaders.
2. **Given** only the first API data is cached, **When** the user opens the contact, **Then** profile cards render from cache and personality cards show skeleton loaders until the second API responds.

---

### Edge Cases

- What happens when the first API (74683A13) fails but the second API (391ECA2F) succeeds? The UI should show the appropriate error state for profile cards while still displaying personality data if available.
- What happens when the first API returns a G009 error (invalid LinkedIn/email)? The UI should show the error toast and appropriate fallback state without blocking on the second API.
- What happens when the first API returns a G010 error (contact not found)? The UI should show the "Personal Intelligence only" tab without waiting for the second API.
- What happens when both APIs fail? The UI should show cached data if available, or an appropriate empty state.
- What happens when the user navigates away before APIs complete? Loading states should be cleaned up and no stale data rendered.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST render contact profile cards (basic info, work history, education, locations, icebreakers) as soon as the first API (74683A13) responds, independent of the second API's status.
- **FR-002**: System MUST display skeleton loaders only for personality-related cards (personality traits, communication advice, what-to-say, what-not-to-say, interests, follow-up actions) while the second API (391ECA2F) is loading.
- **FR-003**: System MUST NOT block the entire contact detail UI behind a single combined loading state that waits for both APIs.
- **FR-004**: System MUST replace skeleton loaders with actual data when the second API responds successfully.
- **FR-005**: System MUST handle the second API failure gracefully by removing skeleton loaders and showing an appropriate empty or error state for personality cards.
- **FR-006**: System MUST continue to cache both API responses with existing TTL-based caching strategy.
- **FR-007**: System MUST show cached data immediately when available, only showing skeleton loaders for data that requires fresh API calls.

### Key Entities

- **Contact Profile Data**: Biographical information, work history, education, locations, icebreakers - sourced from API 74683A13
- **Personality Insights Data**: Personality traits, communication advice, talking points, interests, follow-up actions - sourced from API 391ECA2F
- **Loading State**: Independent loading indicators per data source rather than a single combined loading flag

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Contact profile data (name, bio, work history, education) becomes visible within 1 second of the first API returning, regardless of the second API's response time.
- **SC-002**: Users perceive the contact detail view as loading 40-60% faster due to progressive data display (measured by time-to-first-meaningful-content).
- **SC-003**: Zero instances of infinite skeleton loading - all skeleton loaders resolve within 30 seconds or transition to an error/empty state.
- **SC-004**: No regression in data accuracy - all contact and personality data continues to display correctly when both APIs succeed.

## Assumptions

- The first API (74683A13) typically responds faster than the second API (391ECA2F), making progressive loading beneficial.
- The second API (391ECA2F) depends on a person ID returned by the first API, so they are inherently sequential.
- Existing caching in IndexedDB will continue to work as-is; no cache schema changes are needed.
- The current skeleton component library already supports individual card-level skeletons.
