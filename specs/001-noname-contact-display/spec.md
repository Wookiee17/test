# Feature Specification: No-Name Contact Display Handling

**Feature Branch**: `001-noname-contact-display`
**Created**: 2026-05-04
**Status**: Draft
**Input**: User description: "In meeting page if People You Know, People You Should Know card if a contact has no name show 'No Name' and highlight with grey color. Same in home page for People card."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - No-Name Contact in Meeting People Cards (Priority: P1)

A sales rep opens a meeting detail page and sees the "People You Know" and "People You Should Know" sections. Some contacts have no name in the system (name is empty, null, or whitespace-only). Instead of showing a blank space, the contact displays "No Name" in a muted grey style so the rep immediately knows the name is missing and can still identify the contact by email or title.

**Why this priority**: Meeting pages are the primary context where sales reps review attendees. Blank names cause confusion and make the contact list look broken.

**Independent Test**: Navigate to a meeting detail where at least one attendee has no name. Verify "No Name" appears in grey text instead of a blank space, and all other contact details (email, title, avatar, activity counts) remain visible.

**Acceptance Scenarios**:

1. **Given** a meeting with an attendee whose name is null, **When** the meeting detail loads, **Then** "No Name" is displayed in grey/muted text in the "People You Know" section
2. **Given** a meeting with an attendee whose name is an empty string, **When** the meeting detail loads, **Then** "No Name" is displayed in grey/muted text
3. **Given** a meeting with an attendee whose name is only whitespace, **When** the meeting detail loads, **Then** "No Name" is displayed in grey/muted text
4. **Given** a meeting with an attendee whose name is null, **When** viewing the "People You Should Know" section, **Then** "No Name" is displayed in grey/muted text
5. **Given** a contact with no name, **When** the avatar is rendered, **Then** a fallback indicator (e.g., "?" initial or generic icon) is shown instead of blank initials

---

### User Story 2 - No-Name Contact in Home Page People Card (Priority: P1)

A sales rep visits the home/dashboard page and sees the People column in the CRM panel. Some contacts have no name. Instead of a blank entry, the contact shows "No Name" in grey so the rep knows the record is incomplete.

**Why this priority**: The home page is the first screen reps see. Blank names in the People list look like a bug and erode trust in the data.

**Independent Test**: Navigate to the home page where at least one person record has no name. Verify "No Name" appears in grey in the People column and the contact email/avatar still renders.

**Acceptance Scenarios**:

1. **Given** a person record with a null name on the home dashboard, **When** the People column renders, **Then** "No Name" is displayed in grey/muted text
2. **Given** a person record with an empty or whitespace-only name, **When** the People column renders, **Then** "No Name" is displayed in grey/muted text
3. **Given** a person with no name, **When** their avatar is rendered, **Then** a fallback icon or "?" initial is shown

---

### Edge Cases

- What happens when a contact has no name AND no email? The contact still renders with "No Name" in grey and a generic fallback avatar.
- What happens when a contact name is just spaces or special characters? Whitespace-only is treated as "no name"; special characters are treated as valid names.
- What happens when the name field exists but is `undefined`? Treated the same as null — show "No Name" in grey.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display "No Name" as placeholder text when a contact's name is null, undefined, empty, or whitespace-only
- **FR-002**: System MUST render the "No Name" text in a grey/muted color to visually distinguish it from real contact names
- **FR-003**: The "No Name" text MUST use a normal font weight (not bold) to further differentiate it from actual names
- **FR-004**: System MUST apply this behavior in the meeting page "People You Know" section
- **FR-005**: System MUST apply this behavior in the meeting page "People You Should Know" section
- **FR-006**: System MUST apply this behavior in the home page People column (CRM panel)
- **FR-007**: Avatar/initials MUST show a fallback indicator ("?" or generic icon) when the contact has no name
- **FR-008**: All existing contact details (email, title, activity counts, profile picture) MUST continue to display correctly alongside "No Name"
- **FR-009**: This is a frontend-only change — no API modifications are required

### Key Entities

- **Contact/Person**: A record representing a person in the CRM. Key attributes: name, email, title, profile picture, activity counts. Name may be null/empty for incomplete records.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of contacts with missing names display "No Name" in grey text across all three affected views (meeting People You Know, meeting People You Should Know, home People column)
- **SC-002**: Zero blank/empty name entries visible in any of the three affected card views
- **SC-003**: Existing contacts with valid names are completely unaffected by the change — no visual or functional regressions
- **SC-004**: The grey "No Name" text is visually distinct from regular contact names at a glance

## Assumptions

- The existing ContactCard component in the deal view already implements this exact pattern (grey muted text with "No name" fallback). The same visual style will be reused for consistency.
- The getInitials utility already returns "?" for empty names, which can be reused where initials-based avatars are used.
- The meeting page "People You Know" and "People You Should Know" cards are currently rendered and visible to users (based on screenshots provided).
- No new shared components need to be created — the fix is applied inline in each affected component.
