# Feature Specification: IndexedDB Listing Page Cache (All Pages)

**Feature Branch**: `001-deal-indexdb-cache`
**Created**: 2026-03-06
**Updated**: 2026-03-06
**Status**: Draft
**Input**: User description: "Implement IndexedDB local caching for all listing pages (Deal, Meeting, Contact, Company, and Sidebar) with stale-while-revalidate pattern, progressive loading, and toast notifications"

## Clarifications

### Session 2026-03-06

- Q: Should cached deal data expire after a set duration, or always be shown regardless of age? → A: Never expire — always show cached data regardless of age, with background refresh.
- Q: When background refresh returns different data, how should the UI update? → A: Silent in-place update — data swaps seamlessly, toast is the only indicator of fresh data.
- Q: What cache eviction strategy should be used to prevent unbounded IndexedDB growth? → A: LRU eviction — keep the most recent N entries per store (e.g., last 50 list pages, last 20 deals); evict oldest on overflow.
- Q: How should sidebar data be cached, given the sidebar component receives menu items as props from a parent? → A: Cache the parent API response that provides menu/module data — sidebar renders from cached response via props as usual.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Instant Listing Load from Cache (Priority: P1)

A user opens any listing page (Deals, Meetings, Contacts, or Companies) that they have previously visited. Instead of waiting for API calls to complete, the system instantly displays the listing using locally cached data from IndexedDB. In the background, fresh data is fetched from the API and the local cache is updated. Once the background refresh completes, the UI is silently updated and the user is notified via a toast.

**Why this priority**: This is the core value proposition — eliminating wait times for frequently visited listing pages. Sales reps cycle through deals, contacts, meetings, and companies dozens of times per day. Instant display dramatically improves workflow efficiency.

**Independent Test**: Visit any listing page, navigate away, then return. The second visit should show data instantly from cache, followed by a background refresh and toast notification.

**Acceptance Scenarios**:

1. **Given** a user has previously visited the Deals listing page, **When** they navigate to the Deals listing page again, **Then** all cached deal list data displays immediately without skeleton loaders.
2. **Given** a user has previously visited the Meetings listing page, **When** they navigate to the Meetings listing page again, **Then** all cached meeting groups (now, today, tomorrow, past) display immediately.
3. **Given** a user has previously visited the Contacts listing page, **When** they navigate to the Contacts listing page again, **Then** the cached contact list displays immediately.
4. **Given** a user has previously visited the Companies listing page, **When** they navigate to the Companies listing page again, **Then** the cached company list displays immediately.
5. **Given** cached data is displayed for any listing page, **When** background API calls complete, **Then** the displayed data is updated in-place with fresh data and the local cache is updated.
6. **Given** background refresh finishes for any listing page, **When** all API responses have been received and processed, **Then** a toast notification appears informing the user that the data has been updated.

---

### User Story 2 - First Visit Progressive Loading (Priority: P1)

A user opens a listing page they have never visited before (no local cache). The system shows skeleton loaders and fetches data from all relevant APIs. As each individual API response arrives, that section's skeleton is replaced with actual data. The user does not wait for all APIs to complete before seeing content.

**Why this priority**: First-visit experience is equally critical. Progressive loading ensures users see content as fast as possible, even when no cache exists.

**Independent Test**: Clear IndexedDB, then navigate to any listing page. Each data section should transition from skeleton to data independently as its API call resolves.

**Acceptance Scenarios**:

1. **Given** no cached data exists for the Deals listing page, **When** the user navigates to the Deals page, **Then** skeleton loaders are shown while the deal list API loads.
2. **Given** no cached data exists for the Meetings listing page, **When** the user navigates to the Meetings page, **Then** skeleton loaders are shown for all meeting groups.
3. **Given** no cached data exists for the Contacts listing page, **When** the user navigates to the Contacts page, **Then** skeleton loaders are shown while the contact list loads.
4. **Given** no cached data exists for the Companies listing page, **When** the user navigates to the Companies page, **Then** skeleton loaders are shown while the company list loads.
5. **Given** skeletons are displayed on a listing page, **When** an API response arrives, **Then** that section immediately shows data while other pending sections remain as skeletons.
6. **Given** all API responses have been received for any listing page, **When** data rendering is complete, **Then** no skeleton loaders remain visible and all data is stored in the local cache for future visits.

---

### User Story 3 - Sidebar Listing Cache (Priority: P1)

The sidebar displays navigation items based on user module access. When the sidebar data has been loaded once, it should be cached locally so that on subsequent page loads or navigation, the sidebar renders instantly from cache with a background refresh to pick up any module access changes.

**Why this priority**: The sidebar is visible on every page. Instant rendering prevents layout shift and provides a consistent, responsive feel across the entire application.

**Independent Test**: Load the app, observe sidebar renders. Refresh the page — sidebar should render instantly from cache before API data arrives.

**Acceptance Scenarios**:

1. **Given** a user has previously loaded the application, **When** they reload or navigate within the app, **Then** the sidebar menu items display instantly from cache.
2. **Given** cached sidebar data is displayed, **When** the background refresh completes with updated module access, **Then** the sidebar updates silently to reflect any changes.
3. **Given** no cached sidebar data exists (first ever load), **When** the application loads, **Then** the sidebar shows a loading state until the API responds.

---

### User Story 4 - Cache with Background Refresh Notification (Priority: P2)

After background refresh completes (for a returning visit), the user sees a non-intrusive toast notification confirming fresh data has been loaded. This gives the user confidence that the data they're viewing is current without requiring any action from them.

**Why this priority**: Transparency about data freshness builds user trust. Without this, users might question whether they're looking at stale data.

**Independent Test**: Visit a cached listing page and verify that a toast appears once all background API calls complete.

**Acceptance Scenarios**:

1. **Given** a user is viewing cached data for any listing page, **When** all background API calls have completed successfully, **Then** a toast notification appears with a message like "[Page] data updated" (e.g., "Deals updated", "Contacts updated").
2. **Given** a user is viewing cached data, **When** some background API calls fail, **Then** the cached data remains displayed. No error toast is shown for partial failures during background refresh.
3. **Given** the user navigates away from a listing page before background refresh completes, **When** they are on a different page, **Then** no toast is shown for the previous page's refresh.

---

### User Story 5 - Deal Detail View Cache (Priority: P1)

A sales rep opens a specific deal they have previously visited. All deal detail sections (deal details, people you know, people you should know, suggested people from org, deal activities, deal events, contact activities) display instantly from cache. Background refresh updates all sections and notifies via toast.

**Why this priority**: The deal detail view is the most data-heavy page with 7 independent API calls. Caching here provides the biggest perceived performance improvement.

**Independent Test**: Visit a deal detail page, navigate away, then return. All sections should show instantly from cache.

**Acceptance Scenarios**:

1. **Given** a user has previously visited Deal #123, **When** they navigate to Deal #123 again, **Then** all cached sections display immediately without skeleton loaders.
2. **Given** cached data is displayed for Deal #123, **When** background API calls complete, **Then** the displayed data is updated in-place with fresh data.
3. **Given** background refresh finishes for Deal #123, **When** all API responses have been received, **Then** a toast notification appears informing the user that "Deal data updated".
4. **Given** no cached data exists for Deal #456, **When** the user navigates to Deal #456, **Then** skeleton loaders are shown for all data sections and each section loads progressively.

---

### Edge Cases

- What happens when IndexedDB is not available or storage quota is exceeded? The system falls back to standard API-only loading (no caching) and degrades gracefully without errors. LRU eviction proactively prevents quota issues by capping entries per store.
- What happens when the user has a very slow network and cached data is significantly outdated? Cached data is shown immediately; background refresh updates it when complete. The toast confirms when fresh data arrives.
- What happens when the user navigates between listing pages quickly? Each page's cache is independent. Navigating away cancels/ignores pending background refreshes for the previous page to avoid race conditions.
- What happens when the user's browser clears IndexedDB? The system treats it as a first visit — shows skeletons and fetches fresh data.
- What happens when one or more API calls fail during background refresh? Successfully fetched data is updated; failed sections retain cached data. No error toast for partial failures.
- What happens when a listing page's data changes in the backend between visits? The cached (stale) data is shown immediately, and the background refresh picks up the changes and silently updates the UI.
- What happens when the user applies search/filter/sort on a listing page? Each unique combination of search/filter/sort parameters is treated as a separate cache key. Cached results for that combination are shown if available.
- What happens when pagination changes on a listing page? Each page number (with its filter/sort combination) is cached independently.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST check IndexedDB for cached listing data before making any API calls when a user navigates to a listing page (Deals, Meetings, Contacts, Companies).
- **FR-002**: System MUST display cached listing data immediately if available, with no skeleton loaders for cached content.
- **FR-003**: System MUST fetch fresh data from all relevant API endpoints in the background after displaying cached data.
- **FR-004**: System MUST show skeleton loaders only for sections that have no cached data and are actively loading from APIs.
- **FR-005**: System MUST display data progressively as each individual API response arrives, replacing its skeleton without waiting for other sections.
- **FR-006**: System MUST update the IndexedDB cache with fresh data after each successful API response.
- **FR-007**: System MUST show a toast notification after all background API calls for a listing page have completed, confirming that the latest data has been loaded.
- **FR-008**: System MUST cache listing data with keys that include page number, search query, filter, and sort parameters so different views have independent caches.
- **FR-009**: System MUST gracefully degrade to standard API-only loading if IndexedDB is unavailable or errors occur during cache operations.
- **FR-010**: System MUST cancel or ignore pending background refresh operations when the user navigates away from the listing page to prevent race conditions.
- **FR-011**: System MUST cache the parent API response that provides sidebar navigation data (menu items and module access) so the sidebar renders instantly from cached props on subsequent loads.
- **FR-012**: System MUST apply caching to the Deal detail view covering all 7 API-backed sections: deal details, people you know, people you should know, suggested people from org, deal activities, deal events, and contact activities.
- **FR-013**: Cached listing data MUST NOT expire based on time. Any cached data, regardless of age, is always displayed immediately with a background refresh triggered.
- **FR-014**: When background refresh returns different data, the system MUST update the displayed data silently in-place. The toast notification is the sole indicator that fresh data has been loaded.
- **FR-015**: System MUST apply caching to the Meeting listing page covering all meeting groups: now, today, tomorrow, reminder, and past meetings.
- **FR-016**: System MUST apply caching to the Contact listing page with support for paginated, searched, filtered, and sorted results.
- **FR-017**: System MUST apply caching to the Company listing page with support for paginated, searched, filtered, and sorted results.
- **FR-018**: System MUST enforce LRU (Least Recently Used) eviction per cache store, keeping the most recent N entries (e.g., last 50 list pages, last 20 deals) and evicting the oldest entries when the limit is exceeded.

### Key Entities

- **Listing Cache Entry**: A locally stored snapshot of API response data for a listing page, keyed by page identifier and query parameters (page number, search, filters, sort), containing the list data and a timestamp.
- **Deal Cache Entry**: A locally stored snapshot of API response data for a specific deal, keyed by deal identifier, containing data for each section (details, people, activities, events, companies).
- **Meeting Cache Entry**: A locally stored snapshot of meeting list data, keyed by date group (now, today, tomorrow, past), containing the meeting list data.
- **Sidebar Cache Entry**: A locally stored snapshot of sidebar menu groups and items, keyed by user identifier.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users see listing data within 500 milliseconds on returning visits (cached data displayed instantly) for all 4 listing pages and sidebar.
- **SC-002**: On first visit, users see the first data section within the time of the fastest API response (no waiting for all APIs).
- **SC-003**: 100% of listing page data is cached in IndexedDB after the first visit for all 5 areas (Deals, Meetings, Contacts, Companies, Sidebar).
- **SC-004**: Users receive a data freshness notification (toast) within 2 seconds of all background refreshes completing.
- **SC-005**: Cache operations do not block or slow down the main user interface thread.
- **SC-006**: The system handles cache unavailability gracefully with zero user-facing errors.
- **SC-007**: Progressive loading shows individual sections as they arrive — no waiting for all APIs before rendering any content.

## Assumptions

- The existing IndexedDB wrapper (`src/utils/indexedDB.ts`) supports adding new object stores and can be extended for listing-specific caching.
- Listing data does not require real-time accuracy — a stale-while-revalidate pattern with seconds-old data is acceptable.
- The existing shadcn/ui toast system is sufficient for displaying background refresh notifications.
- Cached data never expires — any cached data is always shown immediately regardless of age, with background refresh always running.
- The existing `deal_cache` and `meeting_cache` stores in IndexedDB can be reused and extended.
- Contact and Company listing pages already have `contact_list_cache` and `company_list_cache` stores that can be leveraged.
- Sidebar menu data is passed via props from a parent component that fetches it from an API — caching targets that parent API response, and the sidebar continues to render from props as usual.
- Deal identifiers, meeting group keys, and pagination parameters are stable enough to serve as cache keys.
