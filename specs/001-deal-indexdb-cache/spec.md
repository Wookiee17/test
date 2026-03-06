# Feature Specification: Deal Page IndexedDB Caching

**Feature Branch**: `001-deal-indexdb-cache`
**Created**: 2026-03-06
**Status**: Draft
**Input**: User description: "Implement local IndexedDB caching for all data on the Deal page with a stale-while-revalidate pattern"

## Clarifications

### Session 2026-03-06

- Q: Should cached deal data expire after a set duration, or always be shown regardless of age? → A: Never expire — always show cached data regardless of age, with background refresh.
- Q: When background refresh returns different data, how should the UI update? → A: Silent in-place update — data swaps seamlessly, toast is the only indicator of fresh data.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Instant Deal Page Load from Cache (Priority: P1)

A sales rep opens a deal they have previously visited. Instead of waiting for all API calls to complete, the system instantly displays the deal using locally cached data. In the background, fresh data is fetched from all endpoints and the local cache is updated. Once the background refresh completes, the user is notified via a toast that the latest data has been loaded.

**Why this priority**: This is the core value proposition — eliminating wait times for returning visits to a deal. Sales reps frequently revisit the same deals throughout the day, and instant display dramatically improves their workflow efficiency.

**Independent Test**: Can be fully tested by visiting a deal page, navigating away, then returning to the same deal. The second visit should show data instantly from cache, followed by a background refresh notification.

**Acceptance Scenarios**:

1. **Given** a user has previously visited Deal #123, **When** they navigate to Deal #123 again, **Then** all cached sections (deal details, people, activities, events, companies) display immediately without skeleton loaders.
2. **Given** cached data is displayed for Deal #123, **When** background API calls complete, **Then** the displayed data is updated in-place with fresh data and the local cache is updated.
3. **Given** background refresh finishes for Deal #123, **When** all API responses have been received and processed, **Then** a toast notification appears informing the user that the latest data has been loaded.
4. **Given** cached data is displayed for Deal #123, **When** background refresh returns data identical to the cache, **Then** no visual change occurs but the cache timestamp is refreshed and the toast still appears.

---

### User Story 2 - First Visit Progressive Loading (Priority: P1)

A sales rep opens a deal they have never visited before (no local cache). The system shows skeleton loaders for all sections and fetches data from all APIs. As each individual API response arrives, that section's skeleton is replaced with the actual data. The user does not wait for all APIs to complete before seeing any content.

**Why this priority**: First-visit experience is equally critical. Progressive loading ensures users see content as fast as possible, even when no cache exists. This prevents the frustration of staring at a fully blank/skeleton page.

**Independent Test**: Can be tested by clearing IndexedDB, then navigating to any deal. Each section should transition from skeleton to data independently as its API call resolves.

**Acceptance Scenarios**:

1. **Given** no cached data exists for Deal #456, **When** the user navigates to Deal #456, **Then** skeleton loaders are shown for all data sections.
2. **Given** skeletons are displayed for Deal #456, **When** the "People You Know" API responds first, **Then** the People You Know section immediately shows data while other sections remain as skeletons.
3. **Given** some sections have loaded and others are still loading, **When** another API response arrives, **Then** only that section's skeleton is replaced with data.
4. **Given** all API responses have been received for Deal #456, **When** data rendering is complete, **Then** no skeleton loaders remain visible and all data is stored in the local cache for future visits.

---

### User Story 3 - Cache with Background Refresh Notification (Priority: P2)

After background refresh completes (for a returning visit), the user sees a non-intrusive toast notification confirming fresh data has been loaded. This gives the user confidence that the data they're viewing is current without requiring any action from them.

**Why this priority**: Transparency about data freshness builds user trust. Without this, users might question whether they're looking at stale data.

**Independent Test**: Can be tested by visiting a cached deal and verifying that a toast appears once all background API calls complete.

**Acceptance Scenarios**:

1. **Given** a user is viewing cached data for Deal #123, **When** all background API calls have completed successfully, **Then** a toast notification appears with a message like "Deal data updated".
2. **Given** a user is viewing cached data for Deal #123, **When** some background API calls fail, **Then** the cached data for those sections remains displayed and the user is not shown error toasts for individual section failures (partial refresh is acceptable).
3. **Given** the user navigates away from the deal page before background refresh completes, **When** they are on a different page, **Then** no toast is shown (toast is only relevant while viewing the deal).

---

### User Story 4 - Cache Invalidation on Deal Data Change (Priority: P2)

When a user makes changes to deal data (e.g., updates deal details, adds a contact), the local cache for that deal is immediately updated to reflect the change. This prevents stale cache from overriding user-initiated changes on the next visit.

**Why this priority**: Without this, users could make a change, navigate away, and return to see old data from cache — a confusing and trust-breaking experience.

**Independent Test**: Can be tested by modifying deal data, navigating away, and returning to verify the modified data appears from cache.

**Acceptance Scenarios**:

1. **Given** a user updates deal details for Deal #123, **When** the update API call succeeds, **Then** the local cache for Deal #123 is updated with the new data.
2. **Given** a user creates a contact from the "People You Should Know" section, **When** the creation succeeds, **Then** the cached "People You Know" data is updated to include the new contact.

---

### Edge Cases

- What happens when IndexedDB is not available or storage quota is exceeded? The system falls back to standard API-only loading (no caching) and degrades gracefully without errors.
- What happens when the user has a very slow network and cached data is significantly outdated? The cached data is shown immediately, and the background refresh will update it when it completes. The toast notification confirms when fresh data arrives.
- What happens when the user navigates between multiple deals quickly? Each deal's cache is independent. Navigating to a new deal cancels/ignores pending background refreshes for the previous deal to avoid race conditions.
- What happens when the user's browser clears IndexedDB (e.g., clearing site data)? The system treats it as a first visit — shows skeletons and fetches fresh data from APIs.
- What happens when one or more API calls fail during background refresh? Successfully fetched sections are updated; failed sections retain their cached data. No error toast is shown for partial failures during background refresh.
- What happens when the deal no longer exists (deleted by another user)? The API returns an error/404, the cached data is cleared, and the user is shown an appropriate error state.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST check the local cache for deal data before making any API calls when a user navigates to a deal page.
- **FR-002**: System MUST display cached data immediately if available, with no skeleton loaders for cached sections.
- **FR-003**: System MUST fetch fresh data from all deal-related API endpoints in the background after displaying cached data.
- **FR-004**: System MUST show skeleton loaders only for sections that have no cached data and are actively loading from APIs.
- **FR-005**: System MUST display data progressively as each individual API response arrives, replacing its skeleton without waiting for other sections.
- **FR-006**: System MUST update the local cache with fresh data after each successful API response.
- **FR-007**: System MUST show a toast notification to the user after all background API calls have completed, confirming that the latest data has been loaded.
- **FR-008**: System MUST cache data per deal (keyed by deal identifier) so different deals have independent caches.
- **FR-009**: System MUST update the local cache when the user modifies deal data (edits, contact creation, etc.) to prevent stale cache on next visit.
- **FR-010**: System MUST gracefully degrade to standard API-only loading if the local cache is unavailable or errors occur during cache operations.
- **FR-011**: System MUST cancel or ignore pending background refresh operations when the user navigates away from the deal page to prevent race conditions and unnecessary updates.
- **FR-012**: System MUST apply caching to all 7 API-backed data sections on the deal page: deal details, people you know, people you should know, suggested people from org, deal activities, deal events, and contact activities. Companies data is derived from the deal details response and is cached as part of the deal_details section.
- **FR-013**: Cached deal data MUST NOT expire based on time. Any cached data, regardless of age, is always displayed immediately with a background refresh triggered to update it.
- **FR-014**: When background refresh returns data that differs from the cached version, the system MUST update the displayed data silently in-place without animations, highlights, or change indicators. The toast notification is the sole indicator that fresh data has been loaded.

### Key Entities

- **Deal Cache Entry**: A locally stored snapshot of API response data for a specific deal, keyed by deal identifier, containing data for each section (details, people, activities, events, companies) with a timestamp for cache freshness.
- **Cache Section**: An individual data segment within a deal cache entry (e.g., "people you know", "activities"), each independently cacheable and loadable.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users see deal data within 500 milliseconds on returning visits (cached data displayed instantly).
- **SC-002**: On first visit, users see the first data section within the time of the fastest API response (no waiting for all APIs).
- **SC-003**: 100% of data sections on the deal page are cached after the first visit.
- **SC-004**: Users receive a data freshness notification (toast) within 2 seconds of all background refreshes completing.
- **SC-005**: Cache operations do not block or slow down the main user interface thread.
- **SC-006**: The system handles cache unavailability gracefully with zero user-facing errors.

## Assumptions

- The existing IndexedDB wrapper supports adding new object stores or can be extended to support deal-specific caching.
- Deal data does not require real-time accuracy (a stale-while-revalidate pattern with seconds-old data is acceptable for the deal page).
- The existing toast system is sufficient for displaying background refresh notifications.
- Cached deal data never expires — any cached data is always shown immediately regardless of age, with background refresh always running to update it (pure stale-while-revalidate, no TTL-based expiry).
- Deal identifiers are unique and stable enough to serve as cache keys.
