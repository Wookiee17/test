# Feature Specification: Meeting UI Fixes & Improvements

**Feature Branch**: `001-meeting-ui-fixes`
**Created**: 2026-04-23
**Status**: Draft

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Fix Stale Meeting Selection on Navigation (Priority: P1)

A sales rep opens a meeting from the Meetings tab, navigates away to the Homepage or a Company page, then returns to the Meetings tab. Currently, the previously selected meeting is still shown open. After this fix, returning to Meetings should show an unselected state — no meeting pre-selected.

**Why this priority**: Causes the most disorienting UX of all six issues — user sees stale content from a meeting they no longer intend to view.

**Independent Test**: Navigate to Meetings → click any meeting → navigate to Home → return to Meetings → confirm no meeting is selected and the detail pane is empty/default.

**Acceptance Scenarios**:

1. **Given** a user has selected a meeting and is viewing its detail, **When** they navigate to any non-meeting route (Homepage, Company, Contact, Deal, etc.), **Then** the meeting selection is cleared from application state.
2. **Given** a user returns to the Meetings tab after navigating away, **When** the page renders, **Then** no meeting is pre-selected and the detail pane shows its empty/default state.
3. **Given** a user navigates between two non-meeting pages and then to Meetings, **When** the Meetings page loads, **Then** the detail pane is empty — no stale meeting from a previous visit.

---

### User Story 2 — Replace Join Meeting Card with Inline Action Buttons (Priority: P2)

A sales rep views an upcoming meeting. Currently the "Join Meeting" section is rendered as a standalone card-like container with two stacked buttons. The user wants the card container removed and replaced with two clean inline buttons: "Listen" (primary style) and "Join" (secondary style).

**Why this priority**: Directly impacts the core meeting action flow; the card is visually heavy and the button labels do not match intended terminology.

**Independent Test**: Open an upcoming meeting with a join URL → confirm no card wrapper exists → confirm "Listen" (primary) and "Join" (secondary) buttons appear inline.

**Acceptance Scenarios**:

1. **Given** an upcoming meeting has a valid join URL, **When** the user views the meeting detail, **Then** two buttons — "Listen" (primary) and "Join" (secondary) — are displayed without a surrounding card container.
2. **Given** the "Listen" button is clicked, **When** the action fires, **Then** it performs the same behavior as the previous "Join Meeting and Start Listening" action (opens meeting URL and triggers the listening/recording flow).
3. **Given** the "Join" button is clicked, **When** the action fires, **Then** it performs the same behavior as the previous "Join Meeting" action (opens meeting URL only, no recording).
4. **Given** a past meeting (start time in the past) or a meeting with no join URL, **When** the detail view renders, **Then** neither button is shown.
5. **Given** the join button is outside the 15-minute pre-meeting window (SAL-102 logic), **When** rendered, **Then** the disabled state and tooltip are preserved on both buttons.

---

### User Story 3 — Display End Time Alongside Start Time (Priority: P3)

A sales rep views the meeting list or meeting detail and currently sees only the start time. After this fix, both start and end time are displayed (e.g., "2:00 PM – 3:00 PM") so they can gauge meeting duration at a glance.

**Why this priority**: Informational improvement affecting all meetings — low risk, high value.

**Independent Test**: Open the Meetings list and any meeting detail → confirm time displays read "[start] – [end]" in both places.

**Acceptance Scenarios**:

1. **Given** a meeting with both start and end times, **When** displayed in the meeting list row, **Then** the time shows "[start time] – [end time]" (e.g., "2:00 PM – 3:00 PM").
2. **Given** the meeting detail view, **When** the time section renders, **Then** both start and end time are shown in the time row.
3. **Given** a past meeting card (inline within the detail view), **When** rendered, **Then** both start and end time appear in the time row.
4. **Given** a meeting where `endtime` is null or missing, **When** displayed, **Then** only the start time is shown with no dash or empty placeholder.

---

### User Story 4 — Consistent Background Color for Past Meeting Cards (Priority: P4)

The past meeting cards shown within the meeting detail view currently use a gray (`muted`) background, visually inconsistent with other cards on the page that use the standard card background. After this fix, all cards match.

**Why this priority**: Visual polish; no functional impact.

**Independent Test**: Open a meeting with past meetings listed → compare past meeting card background to other cards on the page → they should match.

**Acceptance Scenarios**:

1. **Given** the meeting detail view renders past meeting cards, **When** displayed, **Then** the card background matches the standard card background used by other cards on the page.
2. **Given** both past meeting cards and standard detail cards are visible, **When** compared visually, **Then** their background colors are identical in both light and dark themes.

---

### User Story 5 — Update Meeting Skeleton to Reflect New UI Structure (Priority: P5)

After the above UI changes (Join Meeting card removed, replaced by inline buttons), the loading skeleton for the meeting detail should reflect the updated layout so there is no jarring mismatch between the skeleton and the loaded content.

**Why this priority**: Polish; depends on P2 being done first.

**Independent Test**: Load a meeting detail on a throttled/slow connection → confirm the skeleton does not include a card block where the inline buttons now appear.

**Acceptance Scenarios**:

1. **Given** a meeting detail is loading, **When** the skeleton is displayed, **Then** it does not include a skeleton block for the removed Join Meeting card container.
2. **Given** the skeleton transitions to loaded state for an upcoming meeting, **When** content renders, **Then** there is no visible layout shift between the skeleton and the two inline action buttons.

---

### User Story 6 — Verify Success Stories & Sound Bites Are API-Driven (Priority: P6)

Confirm that Success Stories and Sound Bites sections in the meeting detail view source all data from the API with proper empty states — no hardcoded or mock data.

**Why this priority**: Data integrity verification; exploration has already confirmed both fetch from API, so risk is low.

**Independent Test**: Open meeting detail → observe Success Stories and Sound Bites sections → confirm content varies per meeting/company context and is not static.

**Acceptance Scenarios**:

1. **Given** the meeting detail loads for a meeting with associated company data, **When** Success Stories and Sound Bites sections render, **Then** the content comes from the API response and is not hardcoded.
2. **Given** the API returns an empty list for Success Stories or Sound Bites, **When** rendered, **Then** the section shows an appropriate empty state — not placeholder mock data.

---

### Edge Cases

- What happens when `endtime` is null or undefined? Only start time is shown — no dash, no broken display.
- What if a meeting has identical start and end times (zero-duration)? Both are shown as-is (e.g., "2:00 PM – 2:00 PM").
- What if the user navigates within meeting sub-sections (e.g., clicks an attendee within a meeting)? Selection persists — it only clears when leaving to a non-meeting route.
- What if the join URL is absent for an upcoming meeting? Neither "Listen" nor "Join" button appears (existing behavior preserved).
- What if Success Stories or Sound Bites API fails? Existing error handling is preserved; no mock data shown as fallback.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The meeting list row MUST display both start and end time in the format "[start] – [end]" (e.g., "6:30 PM – 7:30 PM") appended to the clock icon element when `endtime` is available. The date element is unchanged.
- **FR-002**: The meeting detail header clock row MUST display both start and end time (e.g., "6:30 PM – 7:30 PM") when `endtime` is available. The date row is unchanged.
- **FR-003**: The inline past meeting card time display (within MeetingDetail) MUST show both start and end time when available.
- **FR-004**: When `endtime` is null or missing, the system MUST display only the start time with no dash or placeholder.
- **FR-005**: The past meeting card background MUST use the standard card background color, consistent with other cards on the same page.
- **FR-006**: The single "Join Meeting" button in the meeting header section MUST be replaced with two side-by-side buttons.
- **FR-007**: Two action buttons — "Listen" (primary) and "Join" (secondary) — MUST appear in the meeting header section (alongside date/time) for upcoming meetings with a valid join URL.
- **FR-008**: The "Listen" button MUST trigger the same behavior as the previous "Join Meeting and Start Listening" action.
- **FR-009**: The "Join" button MUST trigger the same behavior as the previous "Join Meeting" (URL-only) action.
- **FR-010**: For past meetings or meetings without a join URL, neither action button MUST be shown.
- **FR-011**: The SAL-102 disabled-state and tooltip logic for the join window MUST be preserved on both new buttons.
- **FR-012**: When the user navigates away from any meeting route to a non-meeting route, the selected meeting state MUST be reset to null.
- **FR-013**: On return to the Meetings tab after navigating away, the meeting detail pane MUST render its empty/default state.
- **FR-014**: The meeting detail loading skeleton MUST NOT include a skeleton block for the removed Join Meeting card container.
- **FR-015**: Success Stories and Sound Bites sections MUST source all content from API responses — no hardcoded or mock data.
- **FR-016**: When the API returns an empty list for Success Stories or Sound Bites, an appropriate empty state MUST be displayed.

### Key Entities

- **MeetingModel**: Core meeting record — contains `starttime` and `endtime` (both already present in the type; `endtime` is currently unused in display).
- **selectedManageMeeting**: Top-level React state in Dashboard.tsx (`MeetingModel | null`) — this feature ensures it is cleared to `null` when the user leaves the meetings route.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All meeting time displays (list rows, detail header, past meeting cards) show start and end time where `endtime` is available — 100% coverage.
- **SC-002**: Past meeting card backgrounds are visually identical to other cards on the same page, verified in both light and dark themes.
- **SC-003**: The single "Join Meeting" button is replaced by two side-by-side buttons — "Listen" (primary) and "Join" (secondary) — in the meeting header section for valid upcoming meetings.
- **SC-004**: Navigating away from Meetings to any other route and returning results in an empty detail pane 100% of the time — no stale selection.
- **SC-005**: Success Stories and Sound Bites sections contain zero hardcoded data; all content is API-sourced or displays a proper empty state.
- **SC-006**: Meeting loading skeleton layout matches the post-change UI with no layout shift on content load.

---

## Clarifications

### Session 2026-04-23

- Q: Where should the Listen/Join buttons be placed in the meeting detail view? → A: In the meeting header section (same position as the current "Join Meeting" button alongside date/time), replacing the single button with two buttons side-by-side.
- Q: How should end time be formatted in the meeting list and detail time row? → A: Append end time to the existing clock icon row — e.g., `⏰ 6:30 PM – 7:30 PM`. Date row is unchanged.

---

## Assumptions

- `endtime` is already present in `MeetingModel` and returned by the existing meetings API — no backend changes required.
- The stale selection fix will target the `selectedManageMeeting` state in `Dashboard.tsx`, cleared via a `useEffect` watching `location.pathname` for transitions away from `/m/*` routes.
- Both `SuccessStoriesCard.tsx` and `SoundBitesCard.tsx` already fetch from the API — story 6 is primarily verification plus empty-state hardening if any gaps are found.
- "Standard card background" refers to the `bg-card` Tailwind utility; past meeting cards currently use `bg-muted`.
- The SAL-102 disable-outside-15-min-window behavior applies to both new "Listen" and "Join" buttons identically.
