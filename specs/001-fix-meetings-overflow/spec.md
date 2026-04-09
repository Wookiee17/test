# Feature Specification: Fix Meetings Panel Overflow on Dashboard Home

**Feature Branch**: `001-fix-meetings-overflow`
**Created**: 2026-04-09
**Status**: Draft
**Input**: User description: "Fix bug: On the Dashboard home page, the Meetings section cards are overflowing outside their container box. The meeting cards should be constrained within the Meetings panel boundaries with proper overflow handling."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Meetings Cards Stay Inside Panel (Priority: P1)

A user visits the Dashboard home page ("Hello from Vivi" screen). When their calendar has meetings for today, the meeting cards in the Meetings panel on the right must all appear inside the panel's rounded box boundary. No card content should render outside the visible panel boundary, and the panel must scroll internally if there are more meetings than can fit.

**Why this priority**: The overflow is immediately visible to all users on the main entry page and makes the app look broken. It must be fixed before any other work.

**Independent Test**: Navigate to the Dashboard home page with an account that has 4 or more meetings today. Verify that all meeting cards are visually contained within the Meetings panel box and do not overlap other panels or the page background.

**Acceptance Scenarios**:

1. **Given** the Dashboard home page is loaded with 4+ meetings today, **When** the Meetings panel renders, **Then** all meeting cards are visually clipped within the rounded panel boundary and do not bleed outside it.
2. **Given** the Meetings panel has more cards than it can display without scrolling, **When** the user scrolls within the Meetings panel, **Then** the cards scroll inside the panel and the panel border stays fixed.
3. **Given** the Meetings panel has 0 meetings, **When** the panel renders, **Then** the "No meetings today" empty state appears inside the panel boundary with no overflow.

---

### Edge Cases

- What happens when there is only 1 meeting? Panel should display it correctly without any layout issues.
- What happens on a narrow viewport (mobile/small screen where the grid collapses to 2 columns)? The Meetings panel must still contain its cards.
- What happens during the loading skeleton state? The placeholder pulses must not exceed the panel boundary.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Meetings panel container MUST clip its content so no child element renders visually outside the rounded panel border.
- **FR-002**: The Meetings panel inner list MUST be scrollable when the number of meeting cards exceeds the available height.
- **FR-003**: The maximum visible height of the Meetings panel MUST match the height of the sibling Accounts, People, and Deals panels so all four panels appear visually aligned.
- **FR-004**: The fix MUST NOT affect the visual appearance of the Accounts, People, or Deals panels.
- **FR-005**: The fix MUST NOT break the click-to-navigate behaviour of individual meeting cards.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On a screen with 4+ meetings today, 100% of meeting cards are visually contained within the Meetings panel boundary with no visible overflow.
- **SC-002**: Users can scroll the Meetings list inside the panel without the panel itself resizing or overlapping adjacent panels.
- **SC-003**: All four panels (Accounts, People, Deals, Meetings) remain visually uniform in height after the fix.
- **SC-004**: Zero visual regressions on the Accounts, People, or Deals panels as verified by visual inspection.

## Assumptions

- The root cause is the missing `overflow: hidden` on the Meetings grid cell wrapper in `AskViviHome.tsx`. Adding it to the container div will clip the `MeetingsPanel` content correctly.
- The existing scroll constraint on the inner list in `MeetingsPanel.tsx` is correct and should be preserved.
- No change to the API, data layer, or routing is required — this is a pure layout fix.
- The fix applies only to the Dashboard home page panel grid, not to the full Meetings list view or MeetingDetail view.
