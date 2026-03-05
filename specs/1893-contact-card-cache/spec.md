# Feature Specification: Contact Page IndexedDB Caching with Progressive Loading

**Feature Branch**: `1893-contact-card-cache`
**Created**: 2026-03-05
**Status**: Draft
**Input**: User description: "Cache all contact card API data in IndexedDB. On revisit, show cached data instantly and refresh in background. Show data progressively per-card. Show skeleton only for cards still loading."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Instant Contact Revisit (Priority: P1)

As a sales rep, when I revisit a previously viewed contact, I want to see all their data instantly from the local cache so I don't have to wait for API calls every time.

**Why this priority**: This is the core value of the feature. Sales reps frequently switch between contacts during calls and prep. Eliminating wait times on revisits directly improves workflow speed and user satisfaction.

**Independent Test**: Can be tested by viewing a contact, navigating away, then returning. Cached data should appear instantly without network requests blocking the UI.

**Acceptance Scenarios**:

1. **Given** a contact was previously viewed and its card data was cached locally, **When** the user navigates to that contact again, **Then** all cached card data (DMs, Emails, Events, Icebreakers, Past Meetings, etc.) appears instantly without loading skeletons.
2. **Given** cached data is displayed, **When** the background refresh completes with newer data, **Then** the UI updates silently without flashing or replacing data with skeletons.
3. **Given** cached data is displayed but the background refresh fails, **When** the API returns an error, **Then** the cached data remains visible and no error is shown to the user.

---

### User Story 2 - Progressive Card Loading (Priority: P1)

As a sales rep viewing a new contact for the first time, I want to see each card's data as soon as its API responds rather than waiting for all APIs to finish, so I can start reading available information immediately.

**Why this priority**: Equally critical to the caching story. The current behavior blocks all data behind a single loading state, wasting time when some APIs respond faster than others.

**Independent Test**: Can be tested by opening a contact with no cache. Each card should independently transition from skeleton to data as its specific API responds.

**Acceptance Scenarios**:

1. **Given** no cached data exists for a contact, **When** the user opens the contact detail view, **Then** each card shows its own loading skeleton independently.
2. **Given** some card APIs respond before others, **When** the DMs API responds first, **Then** the DMs card shows data while Events and Emails cards continue showing skeletons.
3. **Given** all card APIs have responded, **When** the last API finishes, **Then** all cards display their data and no skeletons remain.

---

### User Story 3 - Cache Invalidation on Edit/Refresh (Priority: P2)

As a sales rep, when I edit a contact's information or click the refresh button, I want the cached data to be cleared so I see fresh data from the server.

**Why this priority**: Stale data after edits would erode trust in the system. Important but secondary to the core caching and progressive loading functionality.

**Independent Test**: Can be tested by editing a contact field, saving, and verifying that the next view shows fresh API data rather than stale cache.

**Acceptance Scenarios**:

1. **Given** a contact has cached card data, **When** the user edits and saves the contact, **Then** all cached card data for that contact is cleared, and the next view fetches fresh data from APIs.
2. **Given** a contact has cached card data, **When** the user clicks the refresh button, **Then** all cached card data for that contact is cleared and APIs are called again.
3. **Given** the user logs out, **When** they log back in, **Then** all locally cached data has been cleared.

---

### User Story 4 - Automatic Cache Expiry (Priority: P3)

As a system administrator, I want cached data to expire automatically based on data freshness requirements so that users don't see excessively stale data even without manual refresh.

**Why this priority**: Nice-to-have safety net. Most users will trigger cache invalidation through edits or refreshes. Automatic expiry prevents edge cases of very old data.

**Independent Test**: Can be tested by caching data, advancing system time past the TTL, and verifying that the next visit fetches fresh data.

**Acceptance Scenarios**:

1. **Given** DMs data was cached 2 hours ago (past the 1-hour TTL), **When** the user opens the contact, **Then** the DMs card shows a loading skeleton and fetches fresh data.
2. **Given** Icebreakers data was cached 3 hours ago (within the 6-hour TTL), **When** the user opens the contact, **Then** the Icebreakers card shows cached data immediately.

---

### Edge Cases

- What happens when the local storage is full and caching fails? The system should silently fail and continue showing API data without caching.
- What happens when the user rapidly switches between contacts? Only the most recently selected contact's data should be displayed; stale API responses from previously selected contacts must be discarded.
- What happens when a card's API returns an error but cached data exists? The cached data should remain visible.
- What happens when a card's API returns an error and no cached data exists? The card should display an appropriate error state or remain hidden.
- What happens when the user is offline? Cached data should be shown if available; cards without cache should show an appropriate empty/error state.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST store each card's API response data in local persistent storage, keyed by contact identifier and card type.
- **FR-002**: System MUST check local cache before making API calls when a contact is loaded.
- **FR-003**: System MUST display cached data instantly (without loading indicators) when valid cache exists.
- **FR-004**: System MUST fetch fresh data from APIs in the background even when cached data is shown.
- **FR-005**: System MUST update the displayed data silently when background refresh completes, without showing loading skeletons.
- **FR-006**: System MUST show a loading skeleton only for cards that have no cached data and are still waiting for API responses.
- **FR-007**: System MUST display card data progressively — each card transitions from loading to data independently, not waiting for other cards.
- **FR-008**: System MUST clear all cached card data for a contact when the user edits that contact's information.
- **FR-009**: System MUST clear all cached card data for a contact when the user clicks the refresh button.
- **FR-010**: System MUST clear all locally cached data when the user logs out.
- **FR-011**: System MUST automatically treat cached data as expired based on configurable time-to-live durations per card type.
- **FR-012**: System MUST discard API responses that arrive after the user has navigated to a different contact (race condition protection).
- **FR-013**: System MUST gracefully handle cache read/write failures without breaking the user experience.
- **FR-014**: The following card types MUST be cached: DMs, Emails, Events, Icebreakers, Conversation Starters, Past Meetings, Email Personalization metadata.

### Key Entities

- **Card Cache Entry**: A locally stored record containing the API response data for a specific card type and contact. Includes the card type identifier, contact identifier, response data, creation timestamp, and expiry time.
- **Card Type**: A classification of contact detail cards (DMs, Emails, Events, Icebreakers, Conversation Starters, Past Meetings, Email Personalization), each with its own data freshness requirements.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Returning to a previously viewed contact displays all card data in under 500ms (from local cache), compared to the current 2-5 second wait for API responses.
- **SC-002**: On first visit to a contact, each card's data appears independently within 1 second of its specific API response, rather than all cards waiting for the slowest API.
- **SC-003**: After editing a contact, the next view shows fresh data (no stale cached data persists post-edit).
- **SC-004**: The application builds and type-checks cleanly with no new errors introduced by this feature.
- **SC-005**: Cache failures (storage full, read errors) do not cause any visible errors or broken UI to the user.

## Assumptions

- The existing main enrichment API caching (contact profile and personality insights via IndexedDB `contact_api_cache` store) remains unchanged and continues to work as-is.
- Cache TTLs are reasonable defaults: DMs (1 hour), Emails (30 min), Events (30 min), Icebreakers/Conversation Starters (6 hours), Past Meetings (30 min), Email Personalization (1 hour).
- The per-card caching applies to the Prospecting Intelligence and Behavioral Intelligence tab cards that fetch their own API data. Cards that receive data from parent props (e.g., Basic Info, Work, Education) are not affected.
- The existing skeleton components already handle per-card rendering and do not need visual changes.
