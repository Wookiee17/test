# Feature Specification: Invalid ID / Not Found State

**Feature Branch**: `001-invalid-id-notfound`
**Created**: 2026-03-31
**Status**: Draft
**Input**: User description: "Invalid ID / Not Found State: When users pass an invalid ID in the URL for contact, company, deal, or meeting pages, display a user-friendly "No data found for [entity-type]" message instead of a blank/loading screen or error. This should gracefully handle 404 responses and bad IDs across all detail views (contact, company, deal, meeting)."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Navigate to Contact with Invalid ID (Priority: P1)

User attempts to access a contact detail page using an invalid or non-existent contact ID in the URL (e.g., `/c/nonexistent-id`). Instead of seeing a blank screen, loading spinner, or generic error, the user should see a clear, friendly message indicating that no contact was found.

**Why this priority**: This is the primary use case and most common entry point. Contact management is core to the application. Users frequently share URLs or bookmark links; invalid IDs are a realistic scenario that directly impacts user experience and support burden.

**Independent Test**: Can be fully tested by navigating to `/c/[invalid-id]` and verifying the not-found state displays correctly without any API errors or console warnings. Delivers value by preventing user confusion and reducing support tickets.

**Acceptance Scenarios**:

1. **Given** user is on the dashboard, **When** they navigate to a contact URL with an invalid ID, **Then** they see a not-found message stating "No data found for Contact" with an option to return to contacts or home.
2. **Given** user has an old bookmark with an invalid contact ID, **When** they click it, **Then** the page displays the not-found state instead of a blank/error screen.
3. **Given** API returns 404 for a contact lookup, **When** page loads, **Then** not-found state displays and no error toast or console error appears.

---

### User Story 2 - Navigate to Company with Invalid ID (Priority: P1)

User attempts to access a company detail page using an invalid or non-existent company ID in the URL (e.g., `/a/nonexistent-id`). Same graceful handling as contacts.

**Why this priority**: Company pages are equally important to contact pages in the CRM workflow. Companies are frequently referenced and linked; this is a standard scenario that should work across all entity types consistently.

**Independent Test**: Can be fully tested by navigating to `/a/[invalid-id]` and verifying the not-found state displays correctly. Delivers value by maintaining consistency across the application.

**Acceptance Scenarios**:

1. **Given** user navigates to an invalid company URL, **When** the page loads, **Then** they see "No data found for Company" with navigation options.
2. **Given** API returns 404 for a company lookup, **When** page renders, **Then** not-found state displays without errors.

---

### User Story 3 - Navigate to Deal with Invalid ID (Priority: P1)

User attempts to access a deal detail page using an invalid or non-existent deal ID in the URL (e.g., `/d/nonexistent-id`). Graceful not-found handling.

**Why this priority**: Deals are critical business objects in a sales CRM. Consistent error handling across all entity types is essential for professional user experience.

**Independent Test**: Can be fully tested by navigating to `/d/[invalid-id]` and verifying the not-found state displays correctly. Delivers value by providing consistent UX across deal management workflows.

**Acceptance Scenarios**:

1. **Given** user navigates to an invalid deal URL, **When** the page loads, **Then** they see "No data found for Deal" with navigation options.
2. **Given** API returns 404 for a deal lookup, **When** page renders, **Then** not-found state displays without errors.

---

### User Story 4 - Navigate to Meeting with Invalid ID (Priority: P1)

User attempts to access a meeting detail page using an invalid or non-existent meeting ID in the URL (e.g., `/m/nonexistent-id`). Graceful not-found handling.

**Why this priority**: Meetings are tracked interactions with contacts and companies. Consistent handling across all entity types ensures a professional, unified experience.

**Independent Test**: Can be fully tested by navigating to `/m/[invalid-id]` and verifying the not-found state displays correctly. Delivers value by maintaining consistency and reducing support burden.

**Acceptance Scenarios**:

1. **Given** user navigates to an invalid meeting URL, **When** the page loads, **Then** they see "No data found for Meeting" with navigation options.
2. **Given** API returns 404 for a meeting lookup, **When** page renders, **Then** not-found state displays without errors.

---

### User Story 5 - Return Navigation from Not-Found State (Priority: P2)

User sees the not-found message and wants to navigate back to the relevant list (contacts, companies, deals, meetings) or return to home.

**Why this priority**: Navigation out of the error state is important for user recovery. Users should have clear paths to get back on track without confusion.

**Independent Test**: Can be fully tested by verifying that all not-found states include clickable navigation links (back to list, home, etc.) and that those links work correctly.

**Acceptance Scenarios**:

1. **Given** user sees a not-found state, **When** they click "View all Contacts", **Then** they are navigated to the contacts page.
2. **Given** user sees a not-found state, **When** they click "Return Home", **Then** they are navigated to the home/dashboard page.

---

### Edge Cases

- What happens when a URL contains a malformed ID (empty string, special characters)?
- How does the system handle rapid navigation between multiple invalid IDs?
- What if an API call times out vs. returns a 404 - should both show the same not-found state?
- What if the API returns a 403 (forbidden) instead of 404 - should this be treated as "not found" or shown as a different error?

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a user-friendly "No data found for [Entity Type]" message when an API returns a 404 response for contact, company, deal, or meeting detail pages.
- **FR-002**: System MUST gracefully handle invalid or malformed IDs in URL parameters without crashing or showing console errors.
- **FR-003**: System MUST prevent the loading spinner or skeleton screen from displaying indefinitely when data cannot be found.
- **FR-004**: System MUST provide clear navigation options on the not-found state (e.g., "View all [Entity Type]", "Return to Home") to help users recover from the invalid ID scenario.
- **FR-005**: Not-found message MUST clearly identify which entity type was not found (Contact, Company, Deal, or Meeting).
- **FR-006**: System MUST handle 404 responses consistently across all four entity types (contact, company, deal, meeting).
- **FR-007**: System MUST NOT display generic error toasts or console errors when a 404 is encountered for invalid IDs.

### Key Entities

- **Contact**: A person record with an ID; when invalid, not-found state displays "No data found for Contact"
- **Company**: An organization record with an ID; when invalid, not-found state displays "No data found for Company"
- **Deal**: A sales opportunity record with an ID; when invalid, not-found state displays "No data found for Deal"
- **Meeting**: An interaction record with an ID; when invalid, not-found state displays "No data found for Meeting"

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users navigating to invalid entity URLs see a not-found message within 2 seconds of page load (no hanging loading states).
- **SC-002**: 100% of 404 responses from the API for contact, company, deal, and meeting lookups result in a graceful not-found UI (no errors in console, no error toasts).
- **SC-003**: All four entity detail pages (contact, company, deal, meeting) display not-found states with consistent styling and messaging.
- **SC-004**: Users can navigate away from the not-found state (via "View all [Entity]" or "Home" links) without issues in under 1 second.
- **SC-005**: Support tickets related to "blank page on invalid ID" and "404 errors" are reduced by 80% after feature is live.

---

## Assumptions

1. **API Consistency**: The API consistently returns 404 status codes for missing entities (contact, company, deal, meeting). If other status codes are used for missing data, those should be handled by the API team before implementation.
2. **URL Structure**: The application uses flat, short route prefixes (`/c/`, `/a/`, `/d/`, `/m/`) as documented in CLAUDE.md. IDs are passed as path parameters.
3. **Entity Type Identification**: The system can easily identify the entity type from the route (e.g., `/c/` = Contact, `/a/` = Company, `/d/` = Deal, `/m/` = Meeting).
4. **Component Reusability**: A single, reusable "Not Found" UI component will be created and used across all four entity detail pages, minimizing code duplication.
5. **No Special Permissions**: Invalid IDs are not treated as permission/403 errors; they are purely data availability issues.
6. **Existing Architecture**: The detail views already have error handling patterns in place (e.g., conditional rendering based on loading/error state). This feature will extend those patterns.

---

## Out of Scope

- Handling 403 (Forbidden) or 401 (Unauthorized) errors - these are auth/permission issues, not data-not-found issues
- Server-side logging or analytics for 404 events (handled separately)
- Creating new entity types or modifying API contracts
- Changing how data is fetched or cached

---

## Dependencies

- Existing API endpoints for contact, company, deal, and meeting detail pages must return 404 for missing entities
- No new backend API endpoints required
- No new database queries required

---

## Notes

- This is a pure frontend feature focused on user experience improvement
- Implementation should follow existing UI patterns from `src/components/ui/` and use the shadcn/ui component library
- Error handling should integrate with existing TanStack Query patterns used in the codebase
