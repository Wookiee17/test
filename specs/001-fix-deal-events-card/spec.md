# Feature Specification: Fix Deal Page Events Card

**Feature Branch**: `001-fix-deal-events-card`
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "Fix Deal Page Events Card: 1) Infinite scroll not working - the onScroll handler never fires because 3 event cards + loader fit within the max-h-[400px] container without overflowing, so there's no scrollbar. Replaced with IntersectionObserver on the loader element. 2) Events count badge showed '5 meetings' text inline next to the title - changed to show just the number in an absolute-positioned pill badge at top-right of the card, matching the Company Information card style."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Events Card Infinite Scroll (Priority: P1)

As a user viewing a deal with more than 3 meetings, I want the Events card to progressively reveal additional meetings as I scroll within the card, so I can browse all meetings without clicking pagination buttons.

**Why this priority**: The infinite scroll is completely broken — the loader spinner appears but never loads more events, making meetings beyond the first 3 inaccessible without alternative navigation.

**Independent Test**: Can be fully tested by opening any deal with more than 3 events and scrolling within the Events card to verify additional events load automatically.

**Acceptance Scenarios**:

1. **Given** a deal with 5 events and the Events card is visible, **When** the card initially renders, **Then** the first 3 events are displayed with a loading indicator below them.
2. **Given** 3 events are displayed and more remain, **When** the loader element becomes visible in the card viewport (either by scrolling or because the card content fits without overflow), **Then** 3 more events are loaded and rendered automatically.
3. **Given** all events are now visible, **When** the user has scrolled to the end, **Then** the loading indicator disappears and no further load attempts are made.
4. **Given** the user navigates to a different deal, **When** the new deal's Events card renders, **Then** the visible events count resets to 3 and the progressive loading starts fresh.

---

### User Story 2 - Events Count Badge Styling (Priority: P2)

As a user viewing the deal page, I want the Events card count badge to display just the number in a pill badge at the top-right corner, matching the style of other cards like Company Information, so the UI is visually consistent.

**Why this priority**: This is a visual consistency issue. The card functions correctly but looks different from sibling cards on the same page.

**Independent Test**: Can be fully tested by opening any deal with events and visually comparing the Events card badge with the Company Information card badge.

**Acceptance Scenarios**:

1. **Given** a deal with 5 events, **When** the Events card renders, **Then** a pill-shaped badge reading "5" appears at the top-right corner of the card (not inline with the title).
2. **Given** a deal with 1 event, **When** the Events card renders, **Then** the badge reads "1" (no "meeting" or "meetings" suffix).
3. **Given** a deal with 0 events or events are still loading, **When** the Events card renders, **Then** no badge is displayed.
4. **Given** both the Events card and Company Information card are visible, **When** the user views them, **Then** their count badges use identical styling (position, colors, border, font size, shape).

---

### Edge Cases

- What happens when a deal has exactly 3 events? All events display immediately; the loader element is present but hidden (no spinner icon) since all events are already visible.
- What happens when a deal has 0 events? The empty state message displays, no badge is shown, and no loader appears.
- What happens when events are loading? Skeleton placeholders display, no badge is shown.
- What happens when the events API returns an error? The error message displays, no badge is shown, and no loader appears.
- What happens when events fit within the card without scrolling? The intersection observer detects the loader is already visible and automatically loads the next batch, continuing until all events are shown.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Events card MUST use viewport intersection detection (not scroll events) to trigger loading of additional events.
- **FR-002**: The Events card MUST display events in batches of 3, loading the next batch when the loader element enters the visible area of the card.
- **FR-003**: The Events card MUST reset the visible events count to 3 when the user navigates to a different deal.
- **FR-004**: The Events card MUST hide the loading indicator once all events have been displayed.
- **FR-005**: The Events count badge MUST display only the numeric count (no text suffix) in an absolute-positioned pill badge at the top-right corner of the card.
- **FR-006**: The Events count badge MUST use the same styling as the Company Information card badge (matching colors, border, font size, border-radius, and positioning).
- **FR-007**: The Events count badge MUST only appear when events have loaded successfully and the count is greater than zero.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view all events on a deal by scrolling within the Events card, with additional events loading automatically — 100% of events are accessible.
- **SC-002**: The loading indicator disappears immediately after all events are displayed (no perpetual spinner).
- **SC-003**: The Events card count badge is visually identical in style to the Company Information card count badge when both are present on the same deal page.
- **SC-004**: Navigating between deals correctly resets the Events card to show only the first 3 events each time.
