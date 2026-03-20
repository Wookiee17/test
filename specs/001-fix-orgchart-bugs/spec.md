# Feature Specification: Fix OrgChart & Contact Page Bugs

**Feature Branch**: `001-fix-orgchart-bugs`
**Created**: 2026-03-20
**Status**: Draft
**Input**: User description: "Fix 6 bugs across Company/OrgChart/Contact pages: #2355, #2356, #2344, #2357, #2305"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Board/Investor Nodes Should Not Be Editable (Bug #2355) (Priority: P1)

When a user views the org chart, board members and investors appear in the top ribbon above the CEO. Currently, clicking on these nodes opens the details modal with an edit option. Since these nodes represent external stakeholders (not employees), the edit option should be hidden for them.

**Why this priority**: Editing board/investor nodes can corrupt org chart data. These nodes are structurally different (connected via `reportsTo` on the CEO) and should be read-only.

**Independent Test**: Can be tested by clicking any board/investor node in the top ribbon and verifying no edit pencil icon appears in the details modal.

**Acceptance Scenarios**:

1. **Given** a company org chart with board members/investors in the top ribbon, **When** a user clicks on a board/investor node, **Then** the details modal opens WITHOUT an edit button (pencil icon).
2. **Given** a company org chart with regular employees below the CEO, **When** a user clicks on a regular employee node, **Then** the details modal opens WITH the edit button available.
3. **Given** a board/investor node in the top ribbon, **When** a user views their details modal, **Then** role assignment, persona identification, and alumni options remain available (only edit is hidden).

---

### User Story 2 - Email Must Be Sent When Adding to My Org Chart (Bug #2356) (Priority: P1)

When a user adds a contact to "My Org Chart" from the default org chart view, the person's email address is not included in the API request. This means the contact is created in My Org Chart without an email, losing important contact information.

**Why this priority**: Missing email data means users cannot reach contacts added to their personal org chart, directly impacting sales workflows.

**Independent Test**: Can be tested by adding a person (who has an email) to My Org Chart and verifying the email appears on the newly added entry.

**Acceptance Scenarios**:

1. **Given** a person in the default org chart with an email address, **When** the user clicks "Add to My Org Chart", **Then** the API request payload includes the `email` field with the person's email.
2. **Given** a person in the default org chart without an email address, **When** the user clicks "Add to My Org Chart", **Then** the API request payload includes `email` as an empty string (graceful fallback).
3. **Given** a new person being created directly in My Org Chart view via the Add Person modal, **When** the user submits the form, **Then** the API request includes the `email` field from the form.

---

### User Story 3 - Group Filter Must Reset Per Company (Bug #2344) (Priority: P2)

When a user selects specific group filters (e.g., "Engineering", "Sales") on one company's org chart and then navigates to a different company, the group filter selection from the previous company persists. Each company should start with the user's saved default groups (from the API) or all groups selected.

**Why this priority**: Stale filters cause confusion — users may not realize they're viewing a filtered org chart for a new company and miss important contacts.

**Independent Test**: Can be tested by selecting a group filter on Company A, navigating to Company B, and verifying the filter resets to defaults.

**Acceptance Scenarios**:

1. **Given** a user viewing Company A's org chart with "Engineering" group selected, **When** the user navigates to Company B's org chart, **Then** the group filter resets to all groups (or the user's saved default).
2. **Given** a user who has saved default groups via the "Save as default" button, **When** the user navigates to any new company, **Then** those saved defaults are applied (not the previous company's selection).
3. **Given** a user viewing Company A's org chart, **When** the user changes groups and then switches org views (default/my) within the same company, **Then** the group selection persists within that company session.

---

### User Story 4 - LinkedIn Posts Must Not Show Stale Data From Previous Contact (Bug #2357) (Priority: P2)

When viewing a contact's profile, if the LinkedIn posts API fails or returns null, the UI continues to show LinkedIn posts from the previously viewed contact. The state should be cleared when switching contacts so that stale data is never displayed.

**Why this priority**: Showing another person's LinkedIn posts on the wrong contact is misleading and damages trust in the platform's data accuracy.

**Independent Test**: Can be tested by viewing Contact A (who has LinkedIn posts), then switching to Contact B (whose LinkedIn API fails), and verifying no posts are shown for Contact B.

**Acceptance Scenarios**:

1. **Given** a user viewing Contact A with LinkedIn posts displayed, **When** the user navigates to Contact B whose LinkedIn API returns an error, **Then** the LinkedIn posts section shows empty (no posts from Contact A).
2. **Given** a user viewing Contact A with LinkedIn posts displayed, **When** the user navigates to Contact B whose LinkedIn API returns null/empty, **Then** the LinkedIn posts section shows empty or a "no posts" message.
3. **Given** a user navigating to a contact, **When** the LinkedIn posts API is still loading, **Then** the previous contact's posts are not visible (loading state shown instead).

---

### User Story 5 - Title Must Be Included When Adding to My Org Chart (Bug #2305) (Priority: P2)

When adding a person to "My Org Chart", the job title is not being carried over to the newly created org chart entry. The title field must be reliably included in all code paths that add to My Org Chart.

**Why this priority**: Missing titles make org chart entries less useful for understanding organizational hierarchy and roles.

**Independent Test**: Can be tested by adding a person with a known title to My Org Chart and verifying the title appears on the new entry.

**Acceptance Scenarios**:

1. **Given** a person in the default org chart with title "VP of Engineering", **When** the user adds them to My Org Chart, **Then** the new My Org Chart entry shows "VP of Engineering" as the title.
2. **Given** a new person being added directly to My Org Chart via the Add Person modal with title "Director of Sales", **When** the form is submitted, **Then** the API payload contains the title and the new entry displays it.
3. **Given** a person added to My Org Chart from the Contact page, **When** the add operation completes, **Then** the title from the contact record is included in the API payload and displayed in the org chart.

---

### Edge Cases

- What happens when a board/investor node has no `nodeType` set? Fall back to checking if the person ID is in the `topConnections` array.
- What happens when the email field is undefined vs empty string? Always default to empty string `''` to avoid sending `undefined`.
- What happens when a user has no saved default groups and switches companies? Fall back to "All Groups" selected.
- What happens when IndexedDB is unavailable or full? LinkedIn posts should still clear on contact switch via React state reset.
- What happens when the `title` field is an empty string on the source person? Send empty string; the API should accept it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST hide the edit option (pencil icon) in the PersonDetailsModal when the selected person is a board member or investor (part of the top connections ribbon).
- **FR-002**: System MUST include the `email` field in the API payload when adding a person to My Org Chart via the "Add to My Org Chart" action (endpoint `3F53259B`).
- **FR-003**: System MUST include the `email` field in the API payload when creating a new person in My Org Chart view (endpoint `3F53259B`).
- **FR-004**: System MUST reset the group filter selection when the user navigates to a different company's org chart.
- **FR-005**: System MUST apply the user's saved default groups (from the API) when loading a new company's org chart for the first time in a session.
- **FR-006**: System MUST clear LinkedIn posts state immediately when the user switches to a different contact, before any new API call begins.
- **FR-007**: System MUST NOT display cached LinkedIn posts from a previous contact when the current contact's LinkedIn API fails or returns null.
- **FR-008**: System MUST include the `title` field with the correct value in all API payloads when adding a person to My Org Chart — from default org chart, from My Org Chart add modal, and from the Contact page.

### Key Entities

- **OrgChartPosition**: Represents a person in the org chart. Key attributes: `id`, `fullName`, `title`, `email`, `managerId`, `nodeType`, `reportsTo[]`. Board/investor nodes are identified by being in the `topConnections` array.
- **GroupFilter**: Represents a department/function filter. Key attributes: `name`, `specificTitles[]`, `genericKeywords[]`. Persisted via localStorage and user-saved defaults via API.
- **ContactApiCache**: IndexedDB cache entry per contact. Contains: `contactApiData`, `personalityApiData`, `keyPersonnelData`, `linkedInPostsData`, `timestamp`, `expiryDate`.

## Assumptions

- Board/investor nodes can be reliably identified by checking membership in the `topConnections` array (computed from the CEO's `reportsTo` field). No `nodeType` distinction is required.
- The `3F53259B` API endpoint accepts an `email` field in the request body. No backend changes are needed.
- Group filter defaults should come from the user's saved defaults (API endpoint `281085C8`), with fallback to "All Groups" if no defaults are saved.
- LinkedIn posts state should be cleared at the React state level when switching contacts, independent of IndexedDB cache behavior.
- Bug #2305 (title not added): The frontend code currently sends the `title` field in the payload. Investigation should verify whether the value is populated correctly at call time or if the issue is in a different code path (e.g., Contact page add flow).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Board/investor nodes in the top ribbon never show an edit button — verified across all org chart views (default, my, buying).
- **SC-002**: Every "Add to My Org Chart" operation includes the email field in the API request — verified via network inspection.
- **SC-003**: Navigating between two different companies always resets the group filter to defaults — no filter carryover between companies.
- **SC-004**: Switching contacts never displays LinkedIn posts from a previously viewed contact — verified by switching between contacts with and without posts.
- **SC-005**: Every "Add to My Org Chart" operation includes the correct title in the API request — verified via network inspection and UI display.
