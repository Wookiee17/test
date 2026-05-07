# Feature Specification: Add to My Org Chart — Loading & Disabled State Fix

**Feature Branch**: `001-fix-org-chart-loading`  
**Created**: 2026-05-07  
**Status**: Draft  
**Jira**: SAL-271 (High Priority Bug)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Button Disabled During Initial Status Check (Priority: P1)

When a user opens a contact page, the app silently checks whether that contact is already in the user's org chart via an API call. During this check the "Add to My Org Chart" button must not be interactive — it must show a spinner and be disabled so the user cannot trigger duplicate add requests.

**Why this priority**: This is the root cause of the reported bug. Without this fix a user can click the button multiple times before the status check completes, resulting in duplicate additions and confusing UI state.

**Independent Test**: Open any contact with a valid company domain — before the status check resolves the button must show a spinner and be non-clickable.

**Acceptance Scenarios**:

1. **Given** a contact page is loading and the org chart status check has not yet returned, **When** the user sees the "Add to My Org Chart" button, **Then** the button is disabled and displays a loading spinner.
2. **Given** the status check completes and the contact is NOT in the org chart, **When** the check finishes, **Then** the button becomes enabled and shows "Add to My Org Chart" with the people icon.
3. **Given** the status check completes and the contact IS in the org chart, **When** the check finishes, **Then** the button area shows the "Added to My Org Chart" badge (no spinner, no interactive button).
4. **Given** the status check fails with a network error, **When** the error occurs, **Then** the button becomes enabled in the default "Add to My Org Chart" state (fail-open so the user can still attempt to add).

---

### User Story 2 - Button Disabled During Add Action (Priority: P2)

When a user clicks "Add to My Org Chart", the button must remain disabled with a spinner until the add API call completes, preventing duplicate submissions.

**Why this priority**: This behavior partially existed but is captured here to ensure it remains intact alongside the new initial-load loading state.

**Independent Test**: Click "Add to My Org Chart" on a contact — the button must immediately become disabled with a spinner and stay that way until the API responds.

**Acceptance Scenarios**:

1. **Given** the button is in the enabled "Add to My Org Chart" state, **When** the user clicks it, **Then** the button immediately shows a spinner, displays "Adding..." text, and is non-clickable.
2. **Given** the add API call is in progress, **When** the user attempts to click the button again, **Then** no additional API call is made.
3. **Given** the add API call succeeds, **When** it completes, **Then** the button area transitions to the "Added to My Org Chart" badge state.
4. **Given** the add API call fails, **When** it completes, **Then** the button returns to the enabled "Add to My Org Chart" state and an error message is shown.

---

### Edge Cases

- What happens when the contact has no company domain (email not set)? → Button remains in its existing disabled state; no status check is initiated and no spinner is shown.
- What happens when the user switches contacts rapidly? → Each contact switch resets all loading and status state; stale API responses from the previous contact do not update state.
- What happens when the status check fires before the add action completes from a prior contact? → State reset on contact change prevents cross-contact state contamination.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The "Add to My Org Chart" button MUST be disabled and show a loading indicator while the initial org chart status check is in progress.
- **FR-002**: The "Add to My Org Chart" button MUST be disabled and show a loading indicator while the add-to-org-chart action is in progress.
- **FR-003**: The loading state MUST reset to its initial value when the user switches to a different contact.
- **FR-004**: If the status check fails, the button MUST fall back to the enabled "Add to My Org Chart" state (fail-open behavior).
- **FR-005**: The loading indicator MUST use the same spinner already used for the add action to maintain visual consistency.
- **FR-006**: The button MUST NOT be interactive during any loading state — clicks must be prevented.
- **FR-007**: When no company domain is available, the button MUST remain in its existing disabled state without showing a spinner.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero duplicate "add to org chart" submissions result from a user clicking the button once — the button is non-interactive from the moment the contact loads until the status check completes.
- **SC-002**: Users never see the button in an enabled, clickable state while any API call (status check or add action) is in progress.
- **SC-003**: The button correctly reflects the final org chart status within one second of the status check completing.
- **SC-004**: Reports of contacts appearing "added multiple times" or failing to show "Added" state on first click are eliminated.

## Assumptions

- The existing spinner and "Adding..." text pattern in the button is sufficient for both the status-check loading state and the add-action loading state — no new visual design is needed.
- The fix requires only state management changes; no new components, APIs, or context providers are needed.
- If the status check API errors, the user can still manually add the contact — fail-open is the correct behavior.
- Contacts without a company domain are already handled by the existing disabled flag — no change needed for that path.
