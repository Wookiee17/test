# Feature Specification: Ask Vivi Home Page Redesign

**Feature Branch**: `001-vivi-home-redesign`
**Created**: 2026-03-19
**Status**: Draft

## Clarifications

### Session 2026-03-19

- Q: What data populates the Accounts, People & Deals panels? → A: Recently viewed records, fetched from a dedicated "recently viewed" REST API endpoint, split by record type.
- Q: What happens when a user clicks a CRM card? → A: The input bar is pre-filled with the record name so the user can type their question.
- Q: What happens when a user clicks a meeting card (not the Join button)? → A: Navigates to the meeting detail page in the app.
- Q: Where does "recently viewed" CRM data come from? → A: A dedicated "recently viewed" REST API endpoint.
- Q: What is explicitly out of scope? → A: Creating/editing meetings, searching all CRM records, and notification management are out of scope.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Launch Vivi and Start a Conversation (Priority: P1)

A salesperson opens Vivi with no active chat session. Instead of a blank or minimal screen, they see a welcoming home page with their identity (avatar), a prominent search/input bar, and quick-access panels for their Accounts, People, Deals, and today's Meetings. They type a question into the input bar and submit it to start a new chat session.

**Why this priority**: The primary entry point to Vivi — if the home experience is broken or confusing, nothing else matters. This is the core MVP.

**Independent Test**: Open the Vivi route with no active session. Verify the home page renders with avatar, input bar, CRM panels, and can submit a question to initiate a new conversation.

**Acceptance Scenarios**:

1. **Given** a user opens Vivi with no active session, **When** the home page loads, **Then** the user sees their avatar, an input bar, the recent CRM cards row, and 4 content panels (Accounts, People, Deals, Meetings).
2. **Given** the home page is displayed, **When** the user types a question and clicks the send button (or presses Enter), **Then** a new chat session starts and transitions away from the home page.
3. **Given** the home page is displayed, **When** an active chat session is created or selected, **Then** the home page is replaced by the active chat view.

---

### User Story 2 - View Today's Meetings (Priority: P2)

A salesperson on the home page glances at the Meetings panel to see what calls and meetings they have today. Each meeting shows the title, time, and a join link if available. Clicking a meeting card navigates to the meeting detail page for preparation. The "Join" button opens the online meeting link directly.

**Why this priority**: Meetings context is a high-value, time-sensitive piece of information that directly enables pre-meeting preparation using Vivi. Integrating it on the home page reduces friction.

**Independent Test**: With a valid user session, open the Vivi home page and verify the Meetings panel shows today's meetings from the agenda API with correct titles, times, join links, and that clicking a card navigates to the meeting detail page.

**Acceptance Scenarios**:

1. **Given** the home page loads, **When** the Meetings panel fetches today's agenda, **Then** each meeting shows its subject, formatted start and end time, and a "Join" button if an online meeting link is available.
2. **Given** the agenda API returns no meetings for today, **When** the Meetings panel loads, **Then** it shows an empty state message (e.g., "No meetings today").
3. **Given** the agenda API fails or is unavailable, **When** the Meetings panel loads, **Then** it shows a friendly error state without crashing the rest of the home page.
4. **Given** the home page is open, **When** the user clicks a "Join" button on a meeting card, **Then** the meeting's online link opens in a new browser tab.
5. **Given** the home page is open, **When** the user clicks the meeting card itself (not the Join button), **Then** the app navigates to the meeting detail page for that meeting.

---

### User Story 3 - Browse Recent CRM Records (Priority: P3)

A salesperson sees a scrollable row of recently accessed CRM records (contacts and companies) just below the input bar. They can scroll left/right through the cards. Clicking a card pre-fills the input bar with the record name so they can immediately type their question about that record.

**Why this priority**: Surfaces the most relevant CRM context without forcing the user to search first. A strong secondary use case that accelerates daily workflows.

**Independent Test**: Open the Vivi home page and verify the CRM cards row renders, scrolls horizontally with arrow controls, each card shows an avatar and name, and clicking a card pre-fills the input bar with the record name.

**Acceptance Scenarios**:

1. **Given** the home page loads and the user has recent CRM activity, **When** the CRM cards row renders, **Then** it shows up to 10 recent contacts and companies as avatar cards with their names, fetched from the recently viewed API.
2. **Given** more CRM cards exist than fit in the visible row, **When** the user clicks the right arrow, **Then** the row scrolls to reveal more cards; the left arrow scrolls back.
3. **Given** the user clicks a CRM card, **When** the card is clicked, **Then** the input bar is pre-filled with the record's name so the user can type their question.
4. **Given** no recent CRM records exist, **When** the row renders, **Then** it is hidden or shows a helpful empty state.

---

### User Story 4 - View Accounts, People, and Deals Panels (Priority: P4)

A salesperson sees summary panels for Accounts, People, and Deals on the home page. Each panel shows a list of the user's recently viewed records of that type, giving an at-a-glance view of their most active CRM items.

**Why this priority**: Provides broader CRM awareness at a glance. Useful, but content and data requirements are secondary to the layout and core interaction patterns established by P1–P3.

**Independent Test**: Open the home page and verify all four panels render with appropriate labels and recently viewed records loaded from the API without errors.

**Acceptance Scenarios**:

1. **Given** the home page loads, **When** the four panels render, **Then** Accounts, People, Deals, and Meetings are each displayed as a distinct, equal-width content panel.
2. **Given** the panels load data, **When** recently viewed records are available, **Then** each panel shows a list of recently viewed items of that type with names/titles.
3. **Given** no recently viewed records exist for a panel type, **When** the panel renders, **Then** an appropriate empty state is shown.

---

### Out of Scope

The following are explicitly excluded from this feature:

- Creating or editing meetings
- Searching all CRM records (global search)
- Notification management

### Edge Cases

- What happens when the agenda API is slow (>3s)? The Meetings panel must show a loading skeleton rather than blocking the rest of the home page.
- What happens when the recently viewed API is slow or fails? The CRM cards row and Accounts/People/Deals panels each show independent loading/error states; other panels are unaffected.
- What happens when the user's authToken is missing or expired? The home page must redirect to the login flow rather than showing broken panels.
- What happens when a meeting has no online link? The join button must be hidden; the meeting card still shows subject and time and remains clickable to navigate to the detail page.
- What happens when a CRM card has no avatar image? A fallback initial-based avatar must be shown.
- What happens if the home page loads on a small screen? All panels must remain accessible via scroll, not truncated or overflowed.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page MUST be displayed when a user navigates to Vivi with no active chat session.
- **FR-002**: The home page MUST display the current user's avatar prominently at the top center.
- **FR-003**: The home page MUST include a full-width text input bar with a visible send/submit action.
- **FR-004**: Submitting a question from the input bar MUST create a new chat session and transition to the active chat view.
- **FR-005**: The home page MUST display a horizontally scrollable row of recent CRM records (contacts and companies) with left and right navigation controls, populated from the recently viewed REST API endpoint.
- **FR-006**: Each CRM card in the row MUST show an avatar (image or initials fallback) and the record name.
- **FR-007**: Clicking a CRM card MUST pre-fill the input bar with the record's name.
- **FR-008**: The home page MUST display four content panels: Accounts, People, Deals, and Meetings.
- **FR-009**: The Accounts, People, and Deals panels MUST each show the user's recently viewed records of that type, fetched from the recently viewed REST API endpoint.
- **FR-010**: The Meetings panel MUST fetch today's meeting agenda using the authenticated user's ID and today's date.
- **FR-011**: Each meeting card MUST display the meeting subject and formatted local start and end time.
- **FR-012**: Meeting cards with an online join link MUST display a "Join" button that opens the link in a new tab.
- **FR-013**: Clicking a meeting card (not the Join button) MUST navigate to the meeting detail page for that meeting.
- **FR-014**: All API calls MUST be authenticated using the user's stored auth token.
- **FR-015**: The home page MUST support both light and dark display modes, consistent with the rest of the application.
- **FR-016**: All panels MUST show appropriate loading states while data is being fetched.
- **FR-017**: All panels MUST show graceful error or empty states when data is unavailable.
- **FR-018**: The home page visual style MUST use the application's existing color palette (indigo/purple theme) and Fluent UI component patterns.

### Key Entities

- **Meeting**: Represents a calendar event for today. Key attributes: subject, start time, end time, location, join link (optional), organizer flag, meeting ID.
- **CRM Card**: Represents a recently viewed contact or company. Key attributes: name, avatar/photo, record type (contact vs company), record ID. Sourced from the recently viewed REST API endpoint.
- **Home Panel**: One of four summary sections (Accounts, People, Deals, Meetings). Attributes: label, list of records or meetings, loading/error/empty state. Accounts/People/Deals sourced from recently viewed API split by type.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view today's meetings and start a Vivi conversation in under 10 seconds from opening the Vivi home page.
- **SC-002**: The home page renders all four panels and the CRM cards row without errors in 100% of sessions where the user is authenticated.
- **SC-003**: Today's meetings appear in the Meetings panel within 2 seconds of the home page loading under normal network conditions.
- **SC-004**: Users can navigate the full CRM cards row using arrow controls without any cards being inaccessible.
- **SC-005**: The home page displays correctly in both light and dark modes with no visual regressions on desktop screen sizes.
- **SC-006**: When any panel's API call fails, the remaining panels continue to load and function independently (no full-page crash).
- **SC-007**: Clicking a CRM card pre-fills the input bar within 100ms with no page reload.

## Assumptions

- The user's ID is available from the stored session/auth context (same pattern as existing Vivi API calls).
- A "recently viewed" REST API endpoint exists (or will be created) that returns recently accessed contacts, companies, accounts, people, and deals for the current user, filterable by record type.
- The agenda API base URL is environment-configured (not hardcoded), consistent with existing env config patterns.
- "Today" is determined by the user's local date at the time the home page loads.
