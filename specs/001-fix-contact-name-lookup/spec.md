# Feature Specification: Fix Contact Name-Based Lookup Bug

**Feature Branch**: `001-fix-contact-name-lookup`
**Created**: 2026-03-24
**Status**: Draft
**Input**: User description: "Bug fix: In the contact page list, when multiple contacts share the same name but have different IDs, clicking any contact except the first one automatically switches to the first contact. All subsequent API calls use the first contact's ID instead of the clicked contact's ID."

## Root Cause Analysis

### Confirmed Bug: Name-Based Lookup in Dashboard.tsx

The application stores selected contact state in **two parallel pieces of state**:
- `selectedContact` — a string in the format `"FirstName LastName"` (the full name)
- `selectedContactId` — the unique contact ID string

When a user clicks a contact, **both states are correctly set** using the contact's ID. However, when the contact detail view renders, it resolves the contact object by searching the contacts list using the name string instead of the ID. Because `Array.find()` returns the first match, any contact with a duplicate name always resolves to the first contact in the list.

**Primary location (Dashboard.tsx ~line 9579)**:
```
contacts.find((c) => c.firstName + " " + c.lastName === selectedContact)
```
The fallback using `selectedContactId` is never reached because `find()` always succeeds on the first match.

**Secondary locations with the same pattern**:
- Dashboard.tsx ~line 2074 — details panel open logic
- Dashboard.tsx ~line 6215 — attendee contact lookup
- Dashboard.tsx ~line 7921 — newly added contact lookup
- Dashboard.tsx ~lines 9197, 9231, 9410, 9444, 9678, 9712, 10495 — selected-state checks in table and modal views

**Click handler is correct** (ContactListSimple.tsx ~line 1176): passes `contact.id` (not name) — this is not the source of the bug.

**API calls are correct** (Dashboard.tsx ~line 3403): `fetchContactData` correctly uses `contact.id` — the API data fetching is not the source of the bug.

**The bug is purely in the UI rendering/lookup layer**, where the contact object passed to child components is resolved by name instead of ID.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Click Duplicate-Name Contact Shows Correct Contact (Priority: P1)

A user has two or more contacts in their list with the same first and last name but different IDs (e.g., two people both named "John Smith" at different companies). When the user clicks the second or later "John Smith" in the list, the contact detail view must show that specific contact's data, not the first "John Smith".

**Why this priority**: This is the primary reported bug. Users cannot reliably navigate to any contact that shares a name with an earlier contact in the list. The wrong contact's data is displayed, which can lead to incorrect actions taken on behalf of the wrong person.

**Independent Test**: Can be fully tested by creating (or having) two contacts with identical names but different IDs, clicking the second one in the list, and verifying the correct name, email, phone, and detail data appear in the contact detail view.

**Acceptance Scenarios**:

1. **Given** a contact list with two contacts named "John Smith" (Contact A, Contact B), **When** the user clicks Contact B (second in the list), **Then** the detail view shows Contact B's email, phone, and all associated data — not Contact A's.
2. **Given** a contact list with two contacts named "John Smith", **When** the user clicks Contact A (first in the list), **Then** the detail view correctly shows Contact A's data (existing correct behavior is preserved).
3. **Given** a contact list where Contact B shares a name with Contact A, **When** the user clicks Contact B and then navigates away and back, **Then** the same Contact B detail view is restored.

---

### User Story 2 - All API Calls Use the Correct Contact ID (Priority: P1)

When a user selects any contact — including one that shares a name with another — all data-loading operations (profile, meetings, enrichment, etc.) must fetch data using the selected contact's unique ID, not the first contact's ID.

**Why this priority**: The same root cause that causes the wrong contact to display also causes all subsequent data fetches to silently use the wrong ID, meaning the user sees a mix of incorrect data without any error indication.

**Independent Test**: Can be fully tested by selecting the second of two same-name contacts and confirming that network requests carry the second contact's ID in the URL or payload.

**Acceptance Scenarios**:

1. **Given** two contacts with the same name and different IDs, **When** the user clicks the second contact, **Then** all API calls for profile data, meetings, and enrichment use the second contact's ID.
2. **Given** the second same-name contact is selected, **When** the contact detail cards load, **Then** all data displayed belongs to the second contact, confirmed by matching the contact's unique email or other distinct attribute.

---

### User Story 3 - Selected State Highlighting is Correct in the List (Priority: P2)

When a user clicks a contact in the list, the visual "selected" highlight in the list must appear on the clicked row, not on another row sharing the same name.

**Why this priority**: Even if the data is fixed, if the wrong row is highlighted it confuses users about which contact is active.

**Independent Test**: Can be tested by clicking the second of two same-name contacts and verifying that only the second row is highlighted in the list.

**Acceptance Scenarios**:

1. **Given** two contacts with the same name, **When** the user clicks the second contact, **Then** only the second row in the list shows the selected/active highlight.
2. **Given** the second contact is selected, **When** the list is scrolled or refreshed, **Then** the highlight remains on the second contact's row.

---

### Edge Cases

- What happens when all contacts in the list share the same name? Each must still be individually selectable and show the correct detail data.
- What happens if a contact's name changes after selection? The system must not break the selection state by falling back to a stale name match.
- How does the system handle a contact that exists in the attendee list of a meeting but shares a name with another contact? The correct contact is resolved using the ID embedded in the attendee record. If no embedded ID exists, the attendee is treated as unlinked — no name-string lookup is attempted.
- What happens if `selectedContactId` is set but the contact is not yet loaded in the local contacts list? The system must fall back gracefully using the ID to construct a minimal contact reference or wait for the list to load.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST resolve the selected contact object using the contact's unique ID, not by matching the full name string, in all contact detail rendering paths.
- **FR-002**: The contact detail view MUST display data belonging to the contact whose ID matches `selectedContactId`, regardless of whether other contacts share the same display name.
- **FR-003**: The selected-state highlight in the contact list MUST be determined by matching the contact's unique ID against `selectedContactId`, not by matching the name string.
- **FR-004**: All API calls triggered after selecting a contact MUST use the unique ID of the selected contact, not the ID of any other contact sharing the same name.
- **FR-005**: The attendee-to-contact resolution logic MUST use the attendee's embedded contact ID. If an attendee record has no embedded contact ID, the attendee MUST be treated as an unlinked external person — no name-string fallback lookup is performed.
- **FR-006**: The newly-added-contact resolution logic MUST use the contact's unique ID rather than matching by name string.
- **FR-007**: The fix MUST not break existing behavior for contacts with unique names.
- **FR-008**: The fix MUST not alter the click-handling logic in the contact list, which already correctly passes the contact ID.

### Key Entities

- **Contact**: A CRM entity with a unique ID, firstName, lastName, email, phone, and other attributes. Two contacts may share identical firstName + lastName values but will always have different IDs.
- **selectedContact**: Application state — a full name string. Used historically for display purposes. Should not be used as a lookup key.
- **selectedContactId**: Application state — the unique contact ID. This is the authoritative identifier and must be used for all lookups and API calls.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of contacts in a list with duplicate names are independently selectable — clicking any of them shows only that contact's data in the detail view.
- **SC-002**: Zero instances remain in the codebase where a contact is resolved from the contacts array by matching `firstName + " " + lastName` instead of by unique ID (in selection/rendering paths).
- **SC-003**: All network requests triggered by selecting a contact carry the correct contact ID in the request URL or body — verified by selecting the second of two same-name contacts and inspecting the requests.
- **SC-004**: The selected-row highlight in the contact list matches the clicked contact row in 100% of test cases, including duplicate-name scenarios.
- **SC-005**: No regression in behavior for contacts with unique names — all existing flows continue to work correctly.

---

## Clarifications

### Session 2026-03-24

- Q: When an attendee record has no embedded contact ID and can only be matched by name, what should the system do? → A: Skip the lookup — treat the attendee as an unlinked external person with no contact record resolved. No name-string fallback is used.

---

## Assumptions

- The `selectedContactId` state variable is always populated when a contact is selected (confirmed by code inspection: it is set alongside `selectedContact` in `handleMenuItemClick`).
- The contacts list array always contains objects with a unique `id` property that is stable for the lifetime of the session.
- There is no requirement to remove the `selectedContact` (name string) state variable, as it may still be used for display purposes (e.g., showing the contact's name in headers). Only its use as a lookup key must be eliminated.
- The fix scope is limited to Dashboard.tsx and does not require changes to API services, IndexedDB caching, or routing logic.
