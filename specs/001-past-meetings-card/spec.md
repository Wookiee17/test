# Feature Specification: Add Past Meetings Card to Meeting Detail Page

**Feature Branch**: `001-past-meetings-card`
**Jira Ticket**: KAN-2705
**Created**: 2026-04-21
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Past Meetings from Meeting Detail (Priority: P1)

A sales rep is reviewing a specific meeting with a company. They want to quickly see other past meetings with the same company without navigating away from the current meeting page.

**Why this priority**: This is the core feature — surfacing historical meeting context directly in the meeting detail view increases situational awareness during meeting prep or follow-up.

**Independent Test**: Open any meeting detail page for a meeting with a company that has a domain. Verify the Past Meetings card appears and shows up to 3 previous meetings for that company's domain.

**Acceptance Scenarios**:

1. **Given** a user is on a meeting detail page, **When** the meeting has an associated company with a domain, **Then** a "Past Meetings" card appears showing up to 3 most recent past meetings for that company domain.
2. **Given** the Past Meetings card is visible, **When** the user clicks on a past meeting item, **Then** a meeting details popup opens showing that meeting's details.
3. **Given** the Past Meetings card is visible and there are more than 3 past meetings, **When** the user clicks "View All Meetings", **Then** the full meetings modal opens.

---

### User Story 2 - No Card When Domain Unavailable (Priority: P2)

A sales rep opens a meeting that has no associated company or a company without a known domain. The meeting page should not show a broken or empty "Past Meetings" card.

**Why this priority**: Prevents a confusing empty card state for meetings that have no company domain association.

**Independent Test**: Open a meeting detail page for a meeting with no associated company or no domain. Verify no Past Meetings card appears.

**Acceptance Scenarios**:

1. **Given** a user is on a meeting detail page, **When** the meeting has no associated companies, **Then** the Past Meetings card does not appear.
2. **Given** a user is on a meeting detail page, **When** the meeting has companies but none have a domain, **Then** the Past Meetings card does not appear.

---

### Edge Cases

- What happens when the company has a domain but has had zero past meetings? (Card handles empty state internally — no visible card rendered)
- What happens when there is more than one company associated with the meeting? (Use the first company's domain)
- What happens when the meeting data is still loading? (Card fetches independently; meeting companies state controls render gate)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The meeting detail page MUST display a "Past Meetings" card when the current meeting has at least one associated company with a non-empty domain.
- **FR-002**: The Past Meetings card MUST use the first associated company's domain to fetch and display past meetings.
- **FR-003**: The Past Meetings card MUST NOT render if no company domain is available for the meeting.
- **FR-004**: The Past Meetings card MUST appear in both panel layouts of the meeting detail page (standard view and alternate panel configuration).
- **FR-005**: Clicking a past meeting item in the card MUST open the meeting details popup for that meeting.
- **FR-006**: The "View All Meetings" button MUST open the full meetings list for the company domain.
- **FR-007**: The Past Meetings card MUST use the existing reusable component without modification to that component.

### Key Entities

- **Meeting**: A calendar event with attendees, subject, and associated companies. Has one or more CompanyModel associations, each with an optional domain.
- **CompanyModel**: A company linked to a meeting, with an optional domain string (e.g., "salesforce.com") used to query past meetings.
- **PastMeetingsCard**: The existing reusable card component that accepts a domain prop and self-manages data fetching, caching, and display.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users viewing a meeting with a known company domain can see past meetings for that company without navigating away from the meeting page.
- **SC-002**: The Past Meetings card appears in under 2 seconds for meetings with a cached company domain.
- **SC-003**: No blank or broken card state appears on any meeting detail page — the card either shows data or is hidden entirely.
- **SC-004**: Zero new type errors introduced by the change.
- **SC-005**: The feature works consistently across both panel/layout modes of the meeting detail page.

## Assumptions

- The first company in the companies array is used when multiple companies are associated with a meeting.
- The PastMeetingsCard component's internal empty-state handling (returning null when no meetings) is relied upon — no additional wrapper guard needed beyond the domain check.
- No new API endpoints are required — the existing domain-based meetings API is used by PastMeetingsCard internally.
- No changes to PastMeetingsCard itself are needed.
