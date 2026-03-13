# Feature Specification: Remove Data-Fetch Toast Notifications

**Feature Branch**: `001-remove-fetch-toasts`
**Created**: 2026-03-13
**Status**: Draft
**Input**: User description: "Remove all toast notifications that appear when data is fetched from the API in the list views and detail/right-panel views for Contact, Company, Meeting, and Deal pages. These toasts are unnecessary UX noise — data loading should be silent. No branch creation needed."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Silent Data Loading on Deal Pages (Priority: P1)

When a user navigates to a deal detail view or the deals list on the dashboard, data loads silently in the background without any toast notification appearing. Previously, toasts like "Deal data updated" and "Deals updated" appeared after cached data was refreshed — these are removed.

**Why this priority**: Deals are the most-visited entity in SalesLife. Removing noisy toasts here has the highest UX impact across the user base.

**Independent Test**: Navigate to any deal detail view with cached data. Verify no "Deal data updated" or "Latest deal information has been loaded" toast appears after background refresh completes. Repeat for the dashboard deals list.

**Acceptance Scenarios**:

1. **Given** a user has previously visited a deal (cached), **When** they navigate to the deal detail view, **Then** data loads silently with no toast notification
2. **Given** a user visits the dashboard deals list with cached data, **When** background data refresh completes, **Then** no "Deals updated" toast appears
3. **Given** a deal data fetch fails due to authentication, **When** the error occurs, **Then** the existing "Session expired" error toast still displays correctly

---

### User Story 2 - Silent Data Loading on Meeting Pages (Priority: P1)

When a user navigates to the meeting list or a meeting detail view, data loads silently. Previously, toasts like "Meeting data updated" and "Meetings updated" appeared after cached data was refreshed — these are removed.

**Why this priority**: Meeting pages are equally high-traffic. Cache refresh toasts disrupt meeting preparation workflows.

**Independent Test**: Navigate to the meeting list and any meeting detail. Verify no "Meeting data updated" or "Meetings updated" toast appears. Confirm error toasts (e.g., "Unexpected error occurred") still work.

**Acceptance Scenarios**:

1. **Given** a user opens the meetings list with cached data, **When** background refresh completes, **Then** no "Meetings updated" toast appears
2. **Given** a user opens a meeting detail with cached data, **When** all 6 background section fetches complete, **Then** no "Meeting data updated" toast appears
3. **Given** a meeting fetch fails, **When** an error occurs, **Then** the existing error toast still displays correctly

---

### User Story 3 - Silent Data Loading on Contact Pages (Priority: P1)

When a user refreshes contact data from the contact list, the refresh happens silently without a "Refreshing contact data..." toast. Error and action toasts (like LinkedIn profile validation) remain unaffected.

**Why this priority**: Contact list refresh is a frequent action and the progress toast is unnecessary given the existing loading skeletons.

**Independent Test**: Use the refresh action on the contact list. Verify no "Refreshing contact data..." toast appears. Confirm action toasts like "LinkedIn Profile Required" still work.

**Acceptance Scenarios**:

1. **Given** a user is on the contact tabular view, **When** they trigger a data refresh, **Then** no "Refreshing contact data..." toast appears
2. **Given** a user tries to send DMs without LinkedIn URL, **When** they click send, **Then** the "LinkedIn Profile Required" error toast still appears

---

### User Story 4 - Silent Success Stories Refresh on Dashboard (Priority: P2)

When success stories are refreshed on the dashboard, no "Success stories refreshed successfully" toast appears. Error toasts for failed refreshes remain.

**Why this priority**: Lower priority since success stories are a secondary feature, but the toast is still unnecessary noise.

**Independent Test**: Trigger a success stories refresh on the dashboard. Verify no success toast appears. Confirm failure toasts still display.

**Acceptance Scenarios**:

1. **Given** a user refreshes success stories on the dashboard, **When** refresh completes, **Then** no "Success stories refreshed successfully" toast appears
2. **Given** a success stories refresh fails, **When** the error occurs, **Then** the "Failed to refresh success stories" error toast still appears

---

### Edge Cases

- What happens when a user has slow internet and data takes long to load? No change — loading skeletons handle this; no toast needed.
- What happens when multiple data refreshes complete simultaneously? No change — since toasts are removed, no visual noise regardless.
- What if error toasts are accidentally removed? Only data-fetch success/info toasts are removed; all error and user-action toasts are preserved.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST NOT display toast notifications when deal data is fetched or refreshed from cache
- **FR-002**: System MUST NOT display toast notifications when meeting data is fetched or refreshed from cache
- **FR-003**: System MUST NOT display toast notifications when contact list data is refreshed
- **FR-004**: System MUST NOT display toast notifications when success stories data is refreshed on the dashboard
- **FR-005**: System MUST continue to display error toasts (e.g., "Session expired", "Unexpected error", "Failed to refresh") when API calls fail
- **FR-006**: System MUST continue to display user-action toasts (e.g., "Saved", "Download successful", "LinkedIn Profile Required") for explicit user actions
- **FR-007**: Company pages have no data-fetch toasts — no changes needed for company pages

### Key Entities

- **Toast Notification**: A temporary UI message displayed to the user via the shadcn/ui toast system. Categorized as either data-fetch (informational, to be removed) or action/error (to be preserved).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero data-fetch toast notifications appear when navigating to or refreshing deal, meeting, contact, or dashboard pages
- **SC-002**: 100% of error and user-action toasts remain functional after the change
- **SC-003**: All existing loading indicators (skeletons, spinners) continue to provide visual feedback during data loading

## Assumptions

- Loading skeletons and existing loading states provide sufficient visual feedback for data loading; toasts are redundant.
- Company pages do not have data-fetch toasts, so no changes are needed for company pages.
- The 6 identified toast calls are the complete set of data-fetch toasts across these pages.
