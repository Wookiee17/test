# Feature Specification: Fix Deal Page API Calls Always Firing

**Feature Branch**: `001-fix-deal-api-calls`
**Created**: 2026-03-09
**Status**: Draft
**Input**: User description: "On the deal page, sometimes not all APIs are getting called. Even when data is present in IndexedDB cache, the APIs should still be called to fetch fresh data."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - All Deal APIs Always Fire on Page Load (Priority: P1)

A sales rep opens a deal page they have visited before (cached data exists in IndexedDB). The system immediately shows the cached data for instant responsiveness, AND simultaneously calls all 7 deal APIs in the background to fetch fresh data. Once fresh data arrives, the UI updates seamlessly. No API call is ever skipped due to cache presence.

**Why this priority**: This is the core bug — stale or missing data on the deal page directly impacts sales decisions. Every visit must fetch the latest data from the server.

**Independent Test**: Can be tested by opening a previously visited deal, monitoring the browser Network tab, and verifying all 7 API endpoints are called regardless of cached data.

**Acceptance Scenarios**:

1. **Given** a deal page with all 7 sections cached in IndexedDB, **When** the user opens the deal page, **Then** all 7 API calls fire in the background AND cached data is shown immediately while APIs load.
2. **Given** a deal page with NO cached data, **When** the user opens the deal page, **Then** all 7 API calls fire (deal_details and deal_activities immediately; domain-dependent APIs after deal_details resolves).
3. **Given** a deal page is loaded, **When** the deal_details API fails, **Then** the domain-dependent APIs still attempt to fire using cached deal domains if available, rather than setting all sections to empty.

---

### User Story 2 - Domain-Dependent APIs Retry with Fresh Domains (Priority: P2)

A sales rep opens a deal page where the cached deal data has outdated or missing company domains, but the fresh deal_details API response contains updated domains. The system must use the fresh domains to fire the domain-dependent APIs (events, people_you_know, people_you_should_know, suggested_people, contact_activities), even if those APIs already ran with stale cached domains.

**Why this priority**: Company/domain associations on deals can change. Using stale domains means the user sees data for the wrong company or sees empty sections when data actually exists.

**Independent Test**: Can be tested by modifying a deal's company association, then loading the deal page and verifying that the people and events sections show data for the updated company.

**Acceptance Scenarios**:

1. **Given** a cached deal with domain "old-company.com" and the API returns domain "new-company.com", **When** the deal page loads, **Then** domain-dependent APIs fire immediately with "old-company.com" for speed, then re-fire with "new-company.com" and replace the stale results.
2. **Given** a cached deal with NO company domains and the API returns a deal WITH domains, **When** the deal page loads, **Then** domain-dependent APIs fire with the fresh domains instead of returning empty arrays.

---

### User Story 3 - Graceful Handling of Missing Auth Token (Priority: P3)

A user's session expires or their auth token is missing while on the deal page. Instead of silently showing stale cached data with no indication of a problem, the system informs the user that fresh data could not be loaded.

**Why this priority**: Silent failures create confusion — the user thinks data is current when it's actually stale.

**Independent Test**: Can be tested by clearing the auth token from localStorage and loading a deal page with cached data, then verifying a user-visible message appears.

**Acceptance Scenarios**:

1. **Given** no auth token in storage AND cached deal data exists, **When** the user opens the deal page, **Then** cached data is shown AND the user is notified that fresh data could not be loaded.
2. **Given** no auth token in storage AND no cached data exists, **When** the user opens the deal page, **Then** the user sees an appropriate error state (not an empty page with spinners).

---

### Edge Cases

- What happens when the user navigates rapidly between deals (deal ID changes during API calls)?
  - Expected: Previous requests are aborted via AbortController; only the latest deal's APIs complete. No stale data is shown.
- What happens when IndexedDB is unavailable or throws errors during cache read?
  - Expected: Cache read failure is non-critical; all 7 APIs still fire normally.
- What happens when deal has no associated companies/domains?
  - Expected: Domain-dependent APIs set empty results gracefully; deal_details and deal_activities still fire.
- What happens when deal_details API returns a 404 (deal was deleted)?
  - Expected: Cache for that deal is cleared; user sees an appropriate error state.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST call all 7 deal page APIs on every deal page load, regardless of whether cached data exists in IndexedDB.
- **FR-002**: System MUST show cached data immediately upon page load (if available) while API calls execute in the background.
- **FR-003**: When deal_details API fails but cached deal data exists, domain-dependent APIs MUST still fire using the cached deal's domain information rather than defaulting to empty results.
- **FR-004**: When fresh deal_details API returns different company domains than the cached deal, domain-dependent APIs MUST first fire immediately with cached domains (for speed), then RE-FIRE with the fresh domains if they differ (for correctness). The re-fired results replace the stale-domain results in both the UI and cache.
- **FR-005**: System MUST NOT silently skip API calls when auth token is missing; it MUST provide user-visible feedback that data refresh failed.
- **FR-006**: System MUST abort in-flight API calls when the deal ID changes (user navigates to a different deal) to prevent stale data updates.
- **FR-007**: Cache read failures MUST be non-critical — all API calls MUST still proceed normally if IndexedDB is unavailable or throws errors.
- **FR-008**: System MUST update the IndexedDB cache with fresh data after each successful API response.

### Key Entities

- **Deal**: The primary entity; contains company associations (domains) needed by domain-dependent APIs. Key attributes: dealId, companies/domains, contacts.
- **Deal Section Cache**: Cached API response for one of 7 deal sections (deal_details, deal_activities, deal_events, people_you_know, people_you_should_know, suggested_people_from_org, contact_activities). Stored in IndexedDB with dealId + sectionType as the key.

## Assumptions

- The existing cache-then-network pattern is the correct approach — we are fixing cases where the "network" part fails to execute, not changing the overall strategy.
- The 7 API endpoints and their response formats remain unchanged.
- The AbortController pattern for handling deal ID changes during navigation is correct and should be preserved.
- LRU eviction (max 200 entries) and the no-TTL deal cache policy are intentional and should not be changed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of deal page loads result in all 7 API calls being attempted (verifiable via browser Network tab or logging).
- **SC-002**: Users see cached deal data within 200ms of page load on return visits (no regression from fix).
- **SC-003**: When deal_details API fails but cached data exists, domain-dependent sections display cached data (not empty/error state) while indicating a refresh issue.
- **SC-004**: Zero instances of silently missing data — every API failure produces either a fallback to cache or a user-visible notification.

## Clarifications

### Session 2026-03-09

- Q: When cached deal domains exist AND fresh deal returns different domains, what should happen to the 5 domain-dependent API calls? → A: Option B — Fire immediately with cached domains for speed, then re-fire with fresh domains if they differ for correctness. Re-fired results replace stale-domain results in UI and cache.
