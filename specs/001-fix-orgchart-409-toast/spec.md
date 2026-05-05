# Feature Specification: Fix My OrgChart 409 Toast Message

**Feature Branch**: `001-fix-orgchart-409-toast`
**Created**: 2026-05-02
**Status**: Draft
**Input**: User description: "Bug Fix: My OrgChart — 409 error should show 'Person already exists' instead of generic error toast. API: 3F53259B"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Drag-and-Drop Duplicate Person Toast (Priority: P1)

A sales rep drags a contact from the contact list and drops them onto the My Org Chart canvas. The person already exists in the org chart, so the server returns HTTP 409 (Conflict). Instead of seeing a generic "Failed to add" error, the user sees a clear "Person already exists" toast so they understand why the action was not completed.

**Why this priority**: This is the only user story — it is the core bug fix. Users currently receive a confusing generic error when attempting to add a duplicate person, leading to repeated attempts and frustration.

**Independent Test**: Can be fully tested by dragging a contact that already exists in My Org Chart onto the chart canvas and verifying the toast message reads "Person already exists" with the description "This person has already been added."

**Acceptance Scenarios**:

1. **Given** a contact already exists in My Org Chart, **When** the user drags and drops that contact onto the chart, **Then** a destructive toast appears with title "Person already exists" and description "This person has already been added."
2. **Given** a contact already exists in My Org Chart, **When** the user drags and drops that contact onto the chart and sees the 409 toast, **Then** the drop confirmation card is dismissed and the chart state remains unchanged.
3. **Given** a contact does NOT exist in My Org Chart, **When** the user drags and drops that contact onto the chart, **Then** a success toast appears with title "Added to org chart" (existing behavior, unchanged).
4. **Given** a server error other than 409 occurs (e.g. 500), **When** the user drags and drops a contact onto the chart, **Then** the existing generic "Failed to add" error toast is still shown.

---

### Edge Cases

- What happens when the API returns 409 for the default org chart view (endpoint 87B71232)? The fix applies only when using endpoint 3F53259B (My Org Chart view). The default org chart endpoint retains its current error handling behavior.
- What happens if the user rapidly drops the same contact multiple times before the first request completes? Each request that returns 409 should independently show the "Person already exists" toast.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST check for HTTP 409 status before the generic error check in the VisualOrgChart drag-and-drop add handler.
- **FR-002**: When API endpoint 3F53259B returns HTTP 409, system MUST display a destructive toast with title "Person already exists" and description "This person has already been added."
- **FR-003**: When a 409 response is received, system MUST dismiss the drop confirmation card.
- **FR-004**: When a 409 response is received, system MUST NOT trigger the generic error toast.
- **FR-005**: The existing success toast ("Added to org chart") and generic error toast ("Failed to add") MUST remain unchanged for non-409 responses.
- **FR-006**: The 409 handling pattern MUST be consistent with the existing pattern used elsewhere in the OrgChart feature for message content and toast variant.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When a duplicate person is added via drag-and-drop in My Org Chart, 100% of 409 responses display the "Person already exists" toast instead of a generic error.
- **SC-002**: Non-409 error responses continue to display the existing generic error toast with no regressions.
- **SC-003**: Successful additions continue to display the existing success toast with no regressions.
- **SC-004**: The user experience for the 409 scenario in the visual org chart matches the existing 409 handling elsewhere in the OrgChart feature.

## Assumptions

- The server correctly returns HTTP 409 when a duplicate person is added to My Org Chart via endpoint 3F53259B.
- The existing 409 handling pattern in OrgChart.tsx is the approved pattern to follow.
- No changes to the default org chart endpoint (87B71232) error handling are needed.
- The refresh callback should NOT be called on 409 (person was not actually added).
