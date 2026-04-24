# Feature Specification: Contact Unified Timeline Feed

**Feature Branch**: `001-contact-timeline`
**Created**: 2026-04-10
**Status**: Draft

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Unified Chronological Feed (Priority: P1)

A sales rep opens a contact's detail page and instead of toggling between separate "Interaction History" and email/meeting cards, they see a single scrollable feed that merges emails and past meetings in reverse-chronological order. The most recent activity is at the top. Each item in the feed is compact and shows just enough info to understand what happened without opening a detail view.

**Why this priority**: The current multi-card + toggle pattern forces reps to context-switch between separate surfaces to get a full picture of a contact's history. A unified feed reduces cognitive load and surfaces the complete engagement story at a glance.

**Independent Test**: Can be fully tested by opening any contact with at least one email and one past meeting and verifying both appear in the same feed sorted by date, with no interaction history card or timeline slider present.

**Acceptance Scenarios**:

1. **Given** a contact has past emails and past meetings, **When** the rep opens the contact detail page, **Then** both email items and meeting items appear in a single feed sorted newest-first, with no separate cards or toggle switch.
2. **Given** the feed is loaded, **When** the rep scans the timeline, **Then** each item shows only a brief summary (subject/title, date, key participants) without full message body or attendee list.
3. **Given** the old InteractionHistoryCard and its slider toggle existed, **When** this feature is live, **Then** neither the interaction history card nor the timeline slider appears anywhere on the contact page.

---

### User Story 2 - Visual Past/Upcoming Separator (Priority: P1)

A rep sees a clear visual divider in the timeline feed — a light dotted horizontal line with a label like "Upcoming". Activities already in the past appear below the line; activities scheduled in the future appear above it. This lets the rep immediately understand what's coming next vs. what has already happened, without reading every date.

**Why this priority**: Without a separator, upcoming items mixed among past items would require reading every date to understand context. The separator provides instant visual orientation and is core to the timeline's value.

**Independent Test**: Can be fully tested using data containing at least one past activity and one future activity, verifying the separator appears between them with past items below and upcoming items above.

**Acceptance Scenarios**:

1. **Given** the timeline contains both past and upcoming activities, **When** the feed renders, **Then** a horizontal dotted/light separator line with an "Upcoming" label appears above all past items and below all future items.
2. **Given** the contact has no upcoming activities, **When** the feed renders, **Then** the separator and "Upcoming" section are hidden entirely — the feed shows only past items.
3. **Given** the contact has only upcoming activities and no past history, **When** the feed renders, **Then** only the upcoming section is shown above the separator.

---

### User Story 3 - Brief Email Activity Cards (Priority: P1)

A rep scanning the timeline sees each email as a compact card showing: direction (sent vs. received), subject line (truncated), received date, and sender name. Clicking the card opens the full email detail. The card does not render the full email body inline.

**Why this priority**: Emails are the most frequent interaction type. Showing them briefly but clearly lets reps scan many emails quickly without drowning in content.

**Independent Test**: Can be fully tested by verifying that email items show subject, direction, and date, and that clicking opens the full email detail view.

**Acceptance Scenarios**:

1. **Given** a contact has received or sent emails, **When** they appear in the timeline feed, **Then** each email card shows: direction indicator (sent/received), subject (truncated ~60 chars), date, and sender name.
2. **Given** a rep clicks on an email card, **When** the action completes, **Then** the full email detail opens (consistent with existing email detail behavior including thread and attachments).
3. **Given** an email has replies (a thread), **When** it appears in the timeline, **Then** it shows as a single card representing the most recent message, with a subtle reply count indicator.

---

### User Story 4 - Brief Meeting Activity Cards (Priority: P1)

A rep scanning the timeline sees each past meeting as a compact card showing: meeting title, date, and attendee count. Clicking opens the full meeting detail. The card does not show the full attendee list or meeting notes inline.

**Why this priority**: Meetings are high-value touch points. Showing them in the same feed as emails gives reps a complete engagement history in one view.

**Independent Test**: Can be fully tested by verifying past meeting items appear in the timeline with title, date, and attendee count, and clicking opens meeting detail.

**Acceptance Scenarios**:

1. **Given** a contact has past meetings, **When** they appear in the timeline feed, **Then** each meeting card shows: meeting title (truncated), date, and number of attendees.
2. **Given** a rep clicks a meeting card, **When** the action completes, **Then** the existing meeting detail popup opens with full meeting info.
3. **Given** a meeting has a location or online link, **When** it appears in the timeline, **Then** a subtle "Online" or location indicator is visible on the card.

---

### User Story 5 - Upcoming Meetings Zone (Priority: P2)

The timeline is designed to accommodate upcoming meetings above the visual separator even though the API is not yet available. The "Upcoming" zone exists as a defined UI section that will be populated when the upcoming meetings API is integrated. Until then, the zone remains hidden (no empty placeholder shown to users).

**Why this priority**: Building the UI zone now means the upcoming meetings integration later is a data-only change with no structural rework needed.

**Independent Test**: Can be fully tested using mock upcoming meeting data, verifying cards appear above the separator styled differently from past items, and that the zone hides when no upcoming data exists.

**Acceptance Scenarios**:

1. **Given** upcoming meeting data is available (via future API), **When** the timeline renders, **Then** upcoming meeting cards appear above the dotted separator, visually distinct from past items (e.g., slightly muted or with a future-state indicator).
2. **Given** no upcoming meeting data is available, **When** the timeline renders, **Then** the upcoming zone and separator are not rendered (no empty state or placeholder shown).

---

### Edge Cases

- What happens when a contact has no emails and no meetings? → The timeline shows a meaningful empty state message (e.g., "No activity recorded yet") instead of a blank area.
- What happens when the email API fails? → Email items are omitted or show an inline error; meeting items still render if their API succeeds.
- What happens when the meetings API fails? → Meeting items omitted or show inline error; email items still render.
- What happens when a contact has hundreds of emails? → The feed paginates or uses infinite scroll; initial load shows the most recent ~20 items.
- What if an email and meeting share the exact same timestamp? → Meeting items take visual priority within the same timestamp bucket.
- What happens on mobile layout? → The timeline feed is full-width and scrolls vertically, cards remain readable at any viewport.

---

## Clarifications

### Session 2026-04-10

- Q: Should DMs, calls, voice notes, and video notes be excluded from the new timeline, or stay alongside emails and meetings? → A: All existing interaction history items (DMs, calls, voice notes, video notes, emails, meetings from the current interaction timeline APIs) remain in the feed. Dedicated email cards (from the emails API) and past meeting cards (from the meetings API) are added and merged into the same chronological feed.
- Q: Should the unified feed refresh in real-time when new activity arrives, or is manual refresh acceptable? → A: Real-time via WebSocket — feed refreshes automatically when new emails or interactions arrive, same as current behavior.
- Q: Should the unified timeline span full-width or stay in a masonry column? → A: Stays as a masonry column card. Its height matches the full tab content height (no fixed max-height cap). DM cards are repositioned to the top of the end columns (right-side masonry columns).
- Q: What should the timeline show while fetching data (no cached data)? → A: Skeleton rows — placeholder rows matching the shape of activity cards, consistent with existing skeleton pattern in the project.
- Q: When an email or meeting appears in both the interaction history feed AND its dedicated API, should the timeline deduplicate or show both entries? → A: Show both — interaction history entries and rich email/meeting cards appear as independent items in the feed (no deduplication).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The contact detail page MUST display a single unified chronological activity feed combining: all existing interaction history items (DMs, calls, voice notes, video notes, emails, meetings from the interaction timeline APIs) PLUS detailed email cards from the emails API and past meeting cards from the meetings API — all merged by timestamp. This replaces the InteractionHistoryCard, its slider/toggle, and the standalone email and meetings cards.
- **FR-002**: The unified feed MUST sort all activity items in reverse-chronological order (newest at top) by default.
- **FR-003**: Each email item in the feed MUST display: direction (sent/received), subject (truncated), date, and sender name — without rendering the full email body inline.
- **FR-004**: Each past meeting item in the feed MUST display: meeting title (truncated), date, and attendee count — without showing the full attendee list or notes inline.
- **FR-005**: Clicking an email card MUST open the existing full email detail view (thread, attachments, full body).
- **FR-006**: Clicking a meeting card MUST open the existing meeting detail popup with complete meeting info.
- **FR-007**: The feed MUST include a visual separator (dotted or light horizontal line labeled "Upcoming") dividing past activities (below) from upcoming activities (above).
- **FR-008**: The upcoming section and separator MUST be hidden when there are no upcoming activities to display.
- **FR-009**: The feed MUST handle partial API failures gracefully — if one data source fails, the other source's items still render.
- **FR-010**: The feed MUST display a meaningful empty state message when a contact has neither emails nor meetings.
- **FR-011**: The InteractionHistoryCard, its timeline slider toggle, and the standalone ContactEmailsCard and ContactPastMeetingsCard MUST be removed as independent masonry cards from the contact page.
- **FR-012**: The feed MUST support loading more items (pagination or infinite scroll) for contacts with large activity histories.
- **FR-013**: The upcoming meetings zone MUST be architecturally structured so that connecting the upcoming meetings API requires only a data integration change — no UI restructuring.
- **FR-014**: The feed MUST subscribe to real-time WebSocket contact events and refresh automatically when new activity arrives, maintaining the same real-time behavior as the current InteractionHistoryCard.
- **FR-015**: The unified timeline MUST render as a masonry column card whose height stretches to fill the full tab content area — no fixed max-height cap.
- **FR-016**: DM cards (LinkedIn direct messages) MUST be repositioned to the top of the end (right-side) masonry columns, separate from the unified timeline card.
- **FR-017**: While the timeline is loading with no cached data, the card MUST display skeleton placeholder rows matching the shape of activity items, consistent with the project's existing skeleton pattern.
- **FR-018**: The feed MUST NOT deduplicate entries — interaction history entries (from timeline APIs) and rich email/meeting cards (from dedicated APIs) appear as independent items even when they represent the same underlying event.

### Key Entities

- **Activity Item**: A unified feed entry representing any interaction type: email, DM, call, voice note, video note, past meeting, or upcoming meeting. Has: type, timestamp, brief title/subject, participant summary, and action to open detail. Emails and past meetings additionally surface richer detail from their dedicated APIs.
- **Feed Section**: A grouping within the timeline — "Upcoming" (future items above separator) and "Past" (historical items below separator).
- **Visual Separator**: A UI element (dotted horizontal line + "Upcoming" label) marking the boundary between past and upcoming sections.
- **Email Card**: A compact representation of a single email or thread head, showing direction, subject, date, and sender.
- **Meeting Card**: A compact representation of a past or upcoming meeting, showing title, date, and attendee count.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A rep can view a contact's complete engagement history (emails + meetings combined) in one scroll, without switching between cards or toggling any views.
- **SC-002**: The timeline feed reaches interactive state within 1 second for contacts with cached data; fresh data loads without blocking the initial render.
- **SC-003**: The past/upcoming separator is visible without scrolling when both past and upcoming activities are present — reps can orient themselves instantly.
- **SC-004**: All contacts that previously showed data in the InteractionHistoryCard, email card, or past meetings card continue to surface equivalent data in the new unified feed (zero data regression).
- **SC-005**: The feed renders correctly at all supported breakpoints (desktop 3-column, tablet 2-column, mobile 1-column) with no overflow or layout breakage.
- **SC-006**: A partial API failure (one source unavailable) results in the available source's data rendering correctly — the feed never shows a complete blank when at least one API succeeds.
- **SC-007**: The page loads without console errors after removing the InteractionHistoryCard and standalone email/meeting masonry cards.

---

## Assumptions

- The existing email API and past meetings API are the data sources for the unified feed; no new backend endpoints are needed for this feature.
- The upcoming meetings API does not yet exist; the upcoming zone is built UI-first and wired to data later.
- Email detail modal and meeting detail popup components are reused as-is — no changes to their internals.
- The feed merges two API responses client-side by timestamp; both APIs are called in parallel on contact page load.
- IndexedDB caching continues to be used for both data sources via the existing caching hook.
- Admin card visibility configuration is updated so the new unified timeline card replaces the three removed cards in the configuration store.
