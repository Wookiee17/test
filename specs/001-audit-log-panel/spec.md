# Feature Specification: Audit Log Panel

**Feature Branch**: `001-audit-log-panel`
**Created**: 2026-04-08
**Status**: Clarified ✅

---

## Clarifications

### Session 2026-04-08
- Q: Where should the audit log be accessible from? → A: AppHeader icon, visible only to Admin and Customer Admin roles
- Q: What filters should be supported? → A: Entity type, action, user (from user API `9C3189E6`), date range
- Q: How should pagination work? → A: Infinite scroll — auto-load next page when sentinel div is visible
- Q: What color for selected/active states? → A: `#444791` exclusively (brand purple)
- Q: Should the default Sheet close X be shown? → A: No — hide it; use custom X button in the header row
- Q: What does "printer" do? → A: `window.print()` to print the current audit log view

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Role-Gated Access (Priority: P1)

As an Admin or Customer Admin, I want to open the audit log from the app header so I can review all organisational activity.

**Why this priority**: Core entry point — all other stories depend on this.

**Independent Test**: Log in as Admin/Customer Admin → see audit log icon in AppHeader. Log in as non-admin → icon is absent.

**Acceptance Scenarios**:
1. **Given** I am Admin, **When** I view AppHeader, **Then** audit log icon is visible
2. **Given** I am Customer Admin, **When** I view AppHeader, **Then** audit log icon is visible
3. **Given** I am any other role, **When** I view AppHeader, **Then** audit log icon is hidden
4. **Given** I click the icon, **When** panel opens, **Then** recent entries load correctly

---

### User Story 2 — Keyword Search (Priority: P1)

As an Admin, I want to search the audit log by keyword so I can quickly locate specific activity.

**Why this priority**: Primary daily-use workflow for admins.

**Independent Test**: Type in search box → entries filter in real-time without a network call.

**Acceptance Scenarios**:
1. **Given** panel is open, **When** I type "Savitha", **Then** only entries matching in logText/userName/featureName/action are shown
2. **Given** I clear the input, **When** box is empty, **Then** all loaded entries are shown
3. **Given** no entries match, **When** I type a non-matching term, **Then** "No audit log entries found" is displayed

---

### User Story 3 — Server-Side Filters (Priority: P1)

As an Admin, I want to filter by entity type, action, user, and date range so I can narrow down relevant activity.

**Why this priority**: Reduces API payload and improves speed for large orgs.

**Independent Test**: Select "Contact" + "Create" → verify API call includes `?entityType=Contact&action=Create`.

**Acceptance Scenarios**:
1. **Given** I select "Contact" entity type, **When** data loads, **Then** API is called with `?entityType=Contact`
2. **Given** I select "Delete" action, **When** data loads, **Then** only delete entries shown
3. **Given** I select a user, **When** data loads, **Then** only that user's entries shown
4. **Given** I set Apr 1–Apr 7 range, **When** data loads, **Then** only entries in that window shown
5. **Given** filters are active, **When** I view the search area, **Then** chips show each filter with an individual X button
6. **Given** I click "Clear all", **When** filters reset, **Then** entries reload without filters

---

### User Story 4 — Infinite Scroll (Priority: P1)

As an Admin, I want the log to auto-load more entries as I scroll down.

**Why this priority**: UX essential for high-volume orgs.

**Independent Test**: Scroll to bottom → spinner appears → new entries appended.

**Acceptance Scenarios**:
1. **Given** more entries exist, **When** I scroll to the bottom, **Then** next page is fetched and appended
2. **Given** all entries are loaded, **When** I reach the bottom, **Then** "All entries loaded" is shown
3. **Given** next page is loading, **When** I am at the sentinel, **Then** a spinning indicator is visible

---

### User Story 5 — Print (Priority: P2)

As an Admin, I want to print the audit log for compliance or archival.

**Why this priority**: Secondary utility feature.

**Independent Test**: Click printer icon → browser print dialog opens.

**Acceptance Scenarios**:
1. **Given** panel is open, **When** I click the printer icon, **Then** `window.print()` is called
2. **Given** filters are active, **When** I print, **Then** the filtered view is what prints

---

### Edge Cases

- User API fails → user filter dropdown is hidden; other filters still work
- Audit log API returns empty → "No audit log entries found" message shown
- User navigates away while panel is open → panel auto-closes on route change
- Filters return zero results → same empty state message shown
- Next page request fails → `isError` state shown; no crash

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST show the audit log icon only for Admin and Customer Admin roles (via `useCurrentUserRole` hook)
- **FR-002**: System MUST fetch entries from `7A3F2B1C` with `authToken` header
- **FR-003**: System MUST support filters: `entityType`, `action`, `userId`, `startDate`, `endDate` as query params
- **FR-004**: System MUST paginate with `page` and `pageSize` params
- **FR-005**: System MUST implement infinite scroll via `IntersectionObserver` on a sentinel div
- **FR-006**: System MUST provide real-time client-side text search over loaded entries
- **FR-007**: System MUST display active filters as removable chips with individual X buttons
- **FR-008**: System MUST provide "Clear all" to reset all filters
- **FR-009**: System MUST fetch user list from `GetUsers` (`9C3189E6`) for the user dropdown
- **FR-010**: System MUST use `#444791` for all selected/active states
- **FR-011**: System MUST close panel on route change
- **FR-012**: System MUST hide the default SheetContent X and provide a custom close button
- **FR-013**: System MUST provide a printer button calling `window.print()`

### Key Entities

- **AuditLogEntry**: `{ id, userId, orgId, entityType, action, entityId, description, feature, createdDate, userName, featureName, logText }`
- **AuditLogFilters**: `{ entityType?, action?, userId?, startDate?, endDate?, pageSize? }`
- **AuditLogResponse**: `{ data: AuditLogEntry[], page, pageSize, totalCount, totalPages }`
- **AuditLogUser**: `{ id, firstName, lastName }`

---

## Success Criteria *(mandatory)*

- **SC-001**: Audit log icon visible only for Admin/Customer Admin — verified across all roles
- **SC-002**: Server-side filters pass correct query params verified in network tab
- **SC-003**: Infinite scroll fetches next page when sentinel is intersected
- **SC-004**: Client-side search filters visible entries with no extra network call
- **SC-005**: Filter chips reflect active filters and can be individually removed
- **SC-006**: "All entries loaded" appears on final page
- **SC-007**: Panel closes on route navigation
- **SC-008**: Printer button opens browser print dialog
- **SC-009**: No `TypeError` — manual pagination with `useQuery` + state is stable
