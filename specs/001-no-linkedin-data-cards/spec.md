# Feature Specification: Show Data Cards When No LinkedIn URL

**Feature Branch**: `001-no-linkedin-data-cards`
**Created**: 2026-02-24
**Status**: Draft
**Input**: User description: "In the contact page, if data is present for interaction history and past meetings, show that in the UI. This UI appears when no LinkedIn URL exists for that contact."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Display interaction history on no-LinkedIn contact view (Priority: P1)

As a seller viewing a contact that has no LinkedIn URL, I want to see the interaction history card (if data exists) on the contact detail page regardless of which tab is active, so I can still gauge outreach recency without needing LinkedIn data.

**Why this priority**: Without this, contacts lacking LinkedIn URLs appear as blank profiles with no actionable data, even though interaction history exists in the system. This is the most impactful visibility gap.

**Independent Test**: Select a contact with no LinkedIn URL but with interaction history data. Verify the Interaction History card renders below the Contact Information card on any tab.

**Acceptance Scenarios**:

1. **Given** a contact with no LinkedIn URL and existing interaction history data, **When** the contact detail view renders on any tab, **Then** the Interaction History card displays with the correct interaction entries.
2. **Given** a contact with no LinkedIn URL and no interaction history data, **When** the contact detail view renders, **Then** no Interaction History card is shown (component returns null as it already does).

---

### User Story 2 - Display past meetings on no-LinkedIn contact view (Priority: P1)

As a seller viewing a contact that has no LinkedIn URL, I want to see the past meetings card (if data exists) on the contact detail page regardless of which tab is active, so I can review meeting history without needing LinkedIn data.

**Why this priority**: Past meetings provide critical context for follow-ups. Hiding them behind a tab-specific condition when there's no LinkedIn URL wastes seller time.

**Independent Test**: Select a contact with no LinkedIn URL and an email address with past meeting data. Verify the Past Meetings card renders below the Contact Information card on any tab.

**Acceptance Scenarios**:

1. **Given** a contact with no LinkedIn URL, a valid email, and past meetings data, **When** the contact detail view renders on any tab, **Then** the Past Meetings card displays with meeting entries.
2. **Given** a contact with no LinkedIn URL and no past meetings, **When** the contact detail view renders, **Then** no Past Meetings card is shown (component returns null as it already does).

---

### Edge Cases

- Contact with no LinkedIn URL, no email, and no interaction history: only the Contact Information card with the "Add a LinkedIn URL" prompt should display.
- Contact with no LinkedIn URL and no email: Past Meetings card should not render (it requires an emailId).
- Contact with no LinkedIn URL but with a contactId: Interaction History card should render if the API returns data.
- Both cards return empty/no data: neither card renders, preserving the existing clean empty-state behavior.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Interaction History card MUST display on the no-LinkedIn contact detail view when a contactId is available and the card is enabled in contactCards configuration, regardless of the active tab.
- **FR-002**: The Past Meetings card MUST display on the no-LinkedIn contact detail view when an email is available and the card is enabled in contactCards configuration, regardless of the active tab.
- **FR-003**: Both cards MUST self-hide when no data is available (existing behavior preserved).
- **FR-004**: The cards MUST appear below the Contact Information card in the Masonry layout.
- **FR-005**: The existing tab-specific rendering of these cards for contacts WITH LinkedIn data MUST remain unchanged.

### Key Entities

- **InteractionHistoryCard**: Displays interaction channels (email, DM, meeting, call, video, voice) with timestamps. Requires contactId.
- **ContactPastMeetingsCard**: Displays past meetings with subject, date, time, attendees. Requires emailId.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sellers viewing a no-LinkedIn contact with existing interaction history can see the Interaction History card without switching tabs.
- **SC-002**: Sellers viewing a no-LinkedIn contact with past meetings can see the Past Meetings card without switching tabs.
- **SC-003**: No visual regression for contacts that DO have LinkedIn URLs - their tab-based card display remains unchanged.
- **SC-004**: Cards that return no data continue to self-hide, maintaining a clean UI.
