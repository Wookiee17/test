# Feature Specification: Company Page IndexedDB Caching with Progressive Loading

**Feature Branch**: `1894-company-card-cache`
**Created**: 2026-03-05
**Status**: Draft
**Input**: User description: "Cache all company self-fetching card API data in IndexedDB. On revisit, show cached data instantly and refresh in background. Show data progressively per-card. Show skeleton only for cards still loading."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Instant Company Revisit (Priority: P1)

As a sales rep, when I revisit a previously viewed company, I want to see all their data instantly from the local cache so I don't have to wait for API calls every time.

**Why this priority**: This is the core value of the feature. Sales reps frequently switch between companies during deal preparation. Eliminating wait times on revisits directly improves workflow speed and user satisfaction.

**Independent Test**: Can be tested by viewing a company, navigating away, then returning. Cached data should appear instantly without network requests blocking the UI.

**Acceptance Scenarios**:

1. **Given** a company was previously viewed and its card data was cached locally, **When** the user navigates to that company again, **Then** all cached card data (Board Members, Investors, Org Chart, Past Meetings, Emails, Insights, etc.) appears instantly without loading skeletons.
2. **Given** cached data is displayed, **When** the background refresh completes with newer data, **Then** the UI updates silently without flashing or replacing data with skeletons.
3. **Given** cached data is displayed but the background refresh fails, **When** the API returns an error, **Then** the cached data remains visible and no error is shown to the user.

---

### User Story 2 - Progressive Card Loading (Priority: P1)

As a sales rep viewing a new company for the first time, I want to see each card's data as soon as its API responds rather than waiting for all APIs to finish, so I can start reading available information immediately.

**Why this priority**: Equally critical to the caching story. The current behavior blocks some cards behind loading states even when their specific APIs have already responded.

**Independent Test**: Can be tested by opening a company with no cache. Each self-fetching card should independently transition from skeleton to data as its specific API responds.

**Acceptance Scenarios**:

1. **Given** no cached data exists for a company, **When** the user opens the company detail view, **Then** each self-fetching card shows its own loading skeleton independently.
2. **Given** some card APIs respond before others, **When** the Board Members API responds first, **Then** the Board Members card shows data while Investors and Org Chart cards continue showing skeletons.
3. **Given** all card APIs have responded, **When** the last API finishes, **Then** all cards display their data and no skeletons remain.

---

### User Story 3 - Cache Invalidation on Refresh and Company Switch (Priority: P2)

As a sales rep, when I force-refresh company data or switch to a new company, I want the cached data to be cleared so I see fresh data from the server.

**Why this priority**: Stale data after deliberate refresh would erode trust in the system. Important but secondary to the core caching and progressive loading functionality.

**Independent Test**: Can be tested by viewing a company, force-refreshing, and verifying that the next view shows fresh API data rather than stale cache.

**Acceptance Scenarios**:

1. **Given** a company has cached card data, **When** the user force-refreshes the company page, **Then** all cached card data for that company is cleared, and the next view fetches fresh data from APIs.
2. **Given** a company has cached card data, **When** the user navigates to a different company, **Then** the new company's cards show loading skeletons (or their own cache if previously visited) and fetch fresh data.
3. **Given** the user logs out, **When** they log back in, **Then** all locally cached data has been cleared.

---

### User Story 4 - Automatic Cache Expiry (Priority: P3)

As a system administrator, I want cached company data to expire automatically based on data freshness requirements so that users don't see excessively stale data even without manual refresh.

**Why this priority**: Nice-to-have safety net. Most users will trigger cache invalidation through refreshes or company switches. Automatic expiry prevents edge cases of very old data.

**Independent Test**: Can be tested by caching data, advancing system time past the TTL, and verifying that the next visit fetches fresh data.

**Acceptance Scenarios**:

1. **Given** Board Members data was cached 7 hours ago (past the 6-hour TTL), **When** the user opens the company, **Then** the Board Members card shows a loading skeleton and fetches fresh data.
2. **Given** Company Emails data was cached 20 minutes ago (within the 30-minute TTL), **When** the user opens the company, **Then** the Company Emails card shows cached data immediately.

---

### Edge Cases

- What happens when the local storage is full and caching fails? The system should silently fail and continue showing API data without caching.
- What happens when the user rapidly switches between companies? Only the most recently selected company's data should be displayed; stale API responses from previously selected companies must be discarded.
- What happens when a card's API returns an error but cached data exists? The cached data should remain visible.
- What happens when a card's API returns an error and no cached data exists? The card should display an appropriate error state or remain hidden.
- What happens when the user is offline? Cached data should be shown if available; cards without cache should show an appropriate empty/error state.
- What happens with paginated cards (Company Emails, Company Meetings)? The first page of data should be cached for instant display; subsequent pages load from the API on user scroll.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST store each self-fetching company card's API response data in local persistent storage, keyed by company identifier and card type.
- **FR-002**: System MUST check local cache before making API calls when a company is loaded.
- **FR-003**: System MUST display cached data instantly (without loading indicators) when valid cache exists.
- **FR-004**: System MUST fetch fresh data from APIs in the background even when cached data is shown.
- **FR-005**: System MUST update the displayed data silently when background refresh completes, without showing loading skeletons.
- **FR-006**: System MUST show a loading skeleton only for cards that have no cached data and are still waiting for API responses.
- **FR-007**: System MUST display card data progressively — each card transitions from loading to data independently, not waiting for other cards.
- **FR-008**: System MUST clear all cached card data for a company when the user force-refreshes the company page.
- **FR-009**: System MUST clear all locally cached data when the user logs out.
- **FR-010**: System MUST automatically treat cached data as expired based on configurable time-to-live durations per card type.
- **FR-011**: System MUST discard API responses that arrive after the user has navigated to a different company (race condition protection).
- **FR-012**: System MUST gracefully handle cache read/write failures without breaking the user experience.
- **FR-013**: The following company card types MUST be cached: Board Members, Investors, Company Emails (first page), Org Chart, Past Meetings, Company Meetings (first page), Company Insights.
- **FR-014**: System MUST reuse the existing local caching infrastructure established for the contact page, extended with company-specific data freshness configurations.

### Key Entities

- **Company Card Cache Entry**: A locally stored record containing the API response data for a specific card type and company. Includes the card type identifier, company identifier (domain), response data, creation timestamp, and expiry time.
- **Card Type**: A classification of company detail cards (Board Members, Investors, Company Emails, Org Chart, Past Meetings, Company Meetings, Company Insights), each with its own data freshness requirements.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Returning to a previously viewed company displays all self-fetching card data in under 500ms (from local cache), compared to the current multi-second wait for API responses.
- **SC-002**: On first visit to a company, each card's data appears independently within 1 second of its specific API response, rather than all cards waiting for the slowest API.
- **SC-003**: After force-refreshing a company, the next view shows fresh data (no stale cached data persists post-refresh).
- **SC-004**: The application builds and type-checks cleanly with no new errors introduced by this feature.
- **SC-005**: Cache failures (storage full, read errors) do not cause any visible errors or broken UI to the user.
- **SC-006**: All automated tests for both contact page and company page caching pass successfully.

## Assumptions

- The existing contact page caching infrastructure (IndexedDB store, cache-first hook, cache invalidation pattern) has been implemented and is working correctly.
- The same local storage mechanism used for contact cards can be extended for company cards without creating a separate store.
- Cache TTLs are reasonable defaults: Board Members (6 hours), Investors (6 hours), Company Emails (30 min), Org Chart (6 hours), Past Meetings (30 min), Company Meetings (30 min), Company Insights (12 hours).
- The per-card caching applies only to cards that fetch their own data. Cards that receive data from parent components via props (e.g., Company Overview, History, Branding) are not affected.
- The existing skeleton components already handle per-card rendering and do not need visual changes.
- The company identifier used for caching is the company domain string, which uniquely identifies each company.
