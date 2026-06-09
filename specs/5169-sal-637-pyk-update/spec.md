# Feature Specification: Company Page — People You Know Tile API Update

**Feature Branch**: `5169-sal-637-pyk-update`  
**Jira**: SAL-637 (subtask of SAL-622)  
**Created**: 2026-06-09  
**Status**: Draft  
**Priority**: P1 | **Size**: Small

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Accurate Relationship Contacts Displayed (Priority: P1)

A sales rep visits a company page and sees the "People You Know" tile. After the backend update (SAL-630), the tile should only show contacts from that company's email domain with whom the rep has had a **completed meeting** — not simply any domain-matched contact. The UI must reflect this tighter definition.

**Why this priority**: Showing contacts without a completed meeting creates noise and erodes trust in the tile. This is the core business requirement.

**Independent Test**: Navigate to any company page. Verify the "People You Know" tile shows only contacts who appear in the rep's completed meetings for that domain.

**Acceptance Scenarios**:

1. **Given** a company page for `apple.com`, **When** the page loads, **Then** the "People You Know" tile fetches from the updated endpoint and displays only contacts with a matching domain AND a completed meeting with the rep.
2. **Given** the rep has no completed meetings with any `apple.com` contact, **When** the company page loads, **Then** the "People You Know" tile displays an appropriate empty state.
3. **Given** the two sub-tiles use separate fetches, **When** the company page loads, **Then** "My Contacts" renders using the existing endpoint and "People You Know" renders using the new endpoint — independently and without interference.

---

### User Story 2 — Graceful Loading and Error States (Priority: P2)

While the tile fetches data from the updated endpoint, the user should see a loading indicator. If the request fails, an error state must be shown without crashing the page.

**Why this priority**: Edge states protect the user experience and prevent regressions from broken API calls.

**Independent Test**: Simulate a slow network or failed request; confirm the tile shows a loading skeleton and then an error message without breaking other tiles on the Company Page.

**Acceptance Scenarios**:

1. **Given** the company page is loading, **When** the tile data fetch is in-flight, **Then** the tile renders a loading skeleton.
2. **Given** the API returns an error, **When** the tile data fetch fails, **Then** the tile shows an error state and the rest of the company page remains functional.
3. **Given** the API returns an empty contacts array, **When** the tile renders, **Then** a "no contacts" empty state is shown with appropriate messaging.

---

### Edge Cases

- What if the domain is missing or malformed on the company record? The tile should handle a graceful empty/error state rather than crash.
- What if the updated endpoint returns a different response shape than expected? The UI should degrade gracefully, not throw a runtime error.
- What if the rep has completed meetings but the API returns an empty array (backend edge case)? The tile must show the empty state — the frontend must not second-guess the backend result.
- The previous endpoint must continue to be used on Deal pages, Meeting pages, and the My Contacts sub-tile — only the People You Know sub-tile on the Company Page changes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Company Page "People You Know" sub-tile MUST fetch contact data exclusively from the updated endpoint using the company's email domain as a query parameter.
- **FR-002**: The "My Contacts" sub-tile MUST continue to fetch from the existing endpoint, unchanged — the two sub-tiles now use two separate fetches on the Company Page.
- **FR-003**: The "People You Know" sub-tile MUST display contacts as returned by the updated endpoint (no client-side filtering); the backend enforces the completed-meeting constraint.
- **FR-004**: The "My Contacts" sub-tile MUST display contacts as returned by the existing endpoint (is_contact = true), with no change to its current behavior.
- **FR-005**: Both sub-tiles MUST render independent loading skeletons while their respective fetches are in-flight.
- **FR-006**: Both sub-tiles MUST render independent error states if their respective fetches fail, without disrupting the other sub-tile or any other tile on the page.
- **FR-007**: Both sub-tiles MUST render independent empty states when their respective endpoint returns zero contacts.
- **FR-008**: The change MUST be scoped to the Company Page only — Deal and Meeting page fetches continue to use the previous endpoint unchanged.
- **FR-009**: The response shape from the updated endpoint MUST remain compatible with the existing tile display component, requiring no changes to the card display component itself.

### Key Entities

- **Personnel**: A person contact record with name, email, job title, profile photo, and flags for whether they are a CRM contact (`is_contact`), along with optional role and persona badges.
- **PeopleYouKnow Response**: API response containing a list of Personnel records, success status, and message.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The "People You Know" tile on any company page loads and displays only contacts who have had a completed meeting with the rep — verified by QA against known test data.
- **SC-002**: The tile's loading, empty, and error states all display correctly across the three scenarios (slow load, empty result, API failure) — zero unhandled exceptions in browser console.
- **SC-003**: No regression on Deal pages or Meeting pages — those tiles continue to display the same contacts as before the change.
- **SC-004**: The "My Contacts" sub-tile (is_contact = true split) remains unaffected and displays correctly alongside the updated "People You Know" sub-tile.
- **SC-005**: QA confirms the tile output matches the backend's updated logic (SAL-630) — contacts with completed meetings appear; contacts without do not.

## Assumptions

- The updated endpoint is confirmed to return the same response shape as the current endpoint — same Personnel fields (name, email, title, profile photo, is_contact, role, persona). Only the filtered result set differs.
- The `is_contact` boolean is present in the new endpoint's response, same as before.
- The backend (SAL-630) is deployed and accessible before this frontend change is tested end-to-end.
- No UI/design changes are required — only the data source changes.
- The tile display card component requires no changes.

## Clarifications

### Session 2026-06-09

- Q: Should the My Contacts sub-tile also reflect the completed-meeting filter from the new endpoint, or should My Contacts maintain its current behavior? → A: Only the People You Know sub-tile switches to the new endpoint; My Contacts continues fetching from the old endpoint separately.
- Q: Has the backend team confirmed the new endpoint returns the same response shape as the current one? → A: Same response shape confirmed — only the filtered result set differs, not the fields.

## Dependencies

- **SAL-630**: Backend "People You Know" logic update (must be deployed for E2E validation).
- **SAL-622**: Parent story.
