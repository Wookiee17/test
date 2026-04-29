# Feature Specification: Timeline Activity Drawer UI

**Feature Branch**: `001-activity-drawer-ui`
**Created**: 2026-04-29
**Status**: Draft
**Jira**: SAL-232
**Input**: Enhance People You Know and People You Should Know (ELT) cards in the Deal page with clickable activity badges that open a left-side drawer showing communication history per contact.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Refreshed Activity Badge Icons in People You Know (Priority: P1)

As a sales representative, I can see distinct, intuitive icons for email sent and email received on each contact row in the "People You Know" card, so I can instantly identify communication direction at a glance.

**Why this priority**: The current UI uses the same generic mail icon in two different colors for sent vs. received — this is ambiguous. Clearer iconography is the visual foundation for the entire feature.

**Independent Test**: Open any deal page with contacts in the "People You Know" card. Confirm email-sent shows a send/outgoing icon in blue, and email-received shows an inbox/incoming icon in amber. No drawer interaction required.

**Acceptance Scenarios**:

1. **Given** a deal page with contacts that have activity stats, **When** the People You Know card loads, **Then** email-sent stat shows an outgoing (send/paper-plane) icon in blue and email-received shows an incoming (inbox/down-arrow) icon in amber.
2. **Given** a contact with zero email-sent count, **When** the People You Know card loads, **Then** the stat still displays `0` with the outgoing email icon.
3. **Given** a contact with no activity stats at all, **When** the People You Know card loads, **Then** no stat row is rendered for that contact (existing behaviour preserved).

---

### User Story 2 - Left-Side Activity Drawer on Badge Click (Priority: P1)

As a sales representative, I can click any activity badge (email sent, email received, DM, meetings) on a contact in the People You Know or ELT card, and a left-side drawer opens showing the last 5 items for that contact and activity type, so I can review communication history without leaving the deal page.

**Why this priority**: This is the core interaction of SAL-232 and eliminates the multi-click navigation to individual contact records during deal reviews.

**Independent Test**: Click an email-sent badge on any contact in People You Know. A left-side panel slides in with heading "{ContactName} — Emails Sent". Panel shows up to 5 activity items. Clicking X closes the panel.

**Acceptance Scenarios**:

1. **Given** a contact with activity stats, **When** I click the email-sent badge, **Then** a left-side drawer opens with heading `{ContactName} — Emails Sent` and shows up to 5 sent-email items.
2. **Given** a contact with activity stats, **When** I click the email-received badge, **Then** the drawer opens with heading `{ContactName} — Emails Received` and shows up to 5 received-email items.
3. **Given** a contact with activity stats, **When** I click the DM badge, **Then** the drawer opens with heading `{ContactName} — Direct Messages`.
4. **Given** a contact with activity stats, **When** I click the meetings/events badge, **Then** the drawer opens with heading `{ContactName} — Meetings`.
5. **Given** the activity drawer is open, **When** I click a badge for a different contact or activity type, **Then** the drawer updates immediately to the new selection (heading and items change).
6. **Given** the activity drawer is open, **When** I click the close X button, **Then** the drawer closes.
7. **Given** a contact with more than 5 items for an activity type, **When** the drawer is open, **Then** a "View All" text link appears at the bottom of the list.
8. **Given** the "View All" link is clicked, **Then** a popup/modal opens showing the complete list of items.
9. **Given** a contact with zero items for the clicked activity type, **When** the drawer opens, **Then** it shows: "No {ActivityTypeLabel} recorded yet."
10. **Given** I click any badge icon, **When** the click event fires, **Then** the contact row's navigation to the contact detail page does NOT trigger.

---

### User Story 3 - Activity Badges on People You Should Know (ELT) Card (Priority: P2)

As a sales representative, I can see and interact with the same activity badge row on contacts in the "People You Should Know (ELT)" card, so I have consistent access to communication history across both contact cards on the deal page.

**Why this priority**: Extends the P1 drawer to the ELT card with no new patterns required — pure consistency win.

**Independent Test**: Open a deal page with ELT contacts. Confirm each ELT contact row shows the activity badge row. Click a badge — the same left-side drawer opens with the correct heading.

**Acceptance Scenarios**:

1. **Given** the ELT card has contacts with activity data, **When** the card loads, **Then** each contact row shows the same four activity badge stats (email sent, received, DM, events).
2. **Given** an ELT contact badge is clicked, **Then** behaviour is identical to People You Know card.
3. **Given** an ELT contact has no activity data, **When** the card loads, **Then** no stat row is shown for that contact.

---

### User Story 4 - Rename Events to "Past Activity" + Contact Filter (Priority: P2)

As a sales representative, the existing "Events" card is renamed "Past Activity" and when I click a contact's activity badge, it filters to show only that contact's events, so I can review their meeting history in context.

**Why this priority**: A simple rename + filter on an existing card with no new API work — high value, low effort.

**Independent Test**: Open a deal page. Confirm the card formerly titled "Events" now reads "Past Activity." Click any contact badge — heading updates to "Past Activity — {Name}" with an X chip. Click X — resets to "Past Activity" showing all events.

**Acceptance Scenarios**:

1. **Given** the deal page loads, **When** the Events card renders, **Then** its heading reads "Past Activity" (renamed from "Events").
2. **Given** a contact badge is clicked, **When** the filter activates, **Then** the "Past Activity" heading updates to "Past Activity — {Name}" with a dismissable chip (X).
3. **Given** the filter is active, **When** the user clicks the X chip, **Then** the card reverts to showing all events with heading "Past Activity".
4. **Given** the filter chip X is clicked, **Then** the activity drawer does NOT reopen.
5. **Given** this phase, **Then** "Future Events" is NOT added — deferred.

---

### Edge Cases

- What happens when a contact has no `id`? No activity badges are rendered for that contact row.
- What happens when activity data is still loading? Badge stats show a loading placeholder; badges are not clickable.
- What happens when a contact has exactly 5 items? "View All" does NOT appear (only for > 5 items).
- What happens when two contacts share the same name? The filter label shows the name as-is; disambiguation is out of scope.
- What happens when the user navigates away with the drawer open? The drawer closes with page navigation (no special handling required).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The People You Know card MUST replace the outgoing-email icon with a send/outgoing-style icon in blue for "email sent" activity count.
- **FR-002**: The People You Know card MUST replace the incoming-email icon with an inbox/incoming-style icon in amber for "email received" activity count.
- **FR-003**: DM (purple) and Events (orange) icons in People You Know card MUST remain visually unchanged.
- **FR-004**: Each activity badge in both People You Know and ELT cards MUST be individually clickable.
- **FR-005**: Clicking an activity badge MUST NOT trigger contact-row navigation (event propagation must stop at the badge).
- **FR-006**: Clicking an activity badge MUST open a left-side drawer panel anchored to the left edge of the viewport.
- **FR-007**: The drawer heading MUST display `{ContactName} — {ActivityTypeLabel}` (e.g., "bcd — Emails Sent").
- **FR-008**: The drawer MUST show a vertical timeline of activity items for the selected contact and activity type.
- **FR-009**: Each timeline item in the drawer MUST display: activity type icon, date/timestamp, subject or body preview, and a link to open the full item.
- **FR-010**: If more than 5 items exist, a "View All" text link MUST appear at the bottom; clicking it opens a popup with the complete list.
- **FR-010b**: The existing "Deal Activities" card on the deal page MUST NOT be modified or removed — it is a separate, unrelated component.
- **FR-011**: Per-contact activity item data MUST be fetched at deal page load (new API endpoint) and cached for the session — drawer opens instantly without re-fetching.
- **FR-012**: When the drawer is open and a different badge is clicked, the drawer MUST update its content to the new selection without closing and reopening.
- **FR-013**: Only one drawer instance MUST be active at any time.
- **FR-014**: The drawer MUST be closeable via an X button in its header.
- **FR-015**: When a contact has zero items for the selected activity type, the drawer MUST show: "No {ActivityTypeLabel} recorded yet."
- **FR-016**: The ELT (People You Should Know) card MUST display the same four activity badge stats per contact as People You Know.
- **FR-017**: The ELT card activity badges MUST trigger the same left-side drawer behaviour.
- **FR-018**: The existing "Events" card heading MUST be renamed to "Past Activity".
- **FR-019**: When any contact badge is clicked, the "Past Activity" card MUST filter its list to show only that contact's events and update its heading to "Past Activity — {ContactName}".
- **FR-020**: A dismissable filter chip (with X) MUST appear in the "Past Activity" card header when a contact filter is active.
- **FR-021**: Clicking the filter chip X MUST clear the contact filter and restore the "Past Activity" card to showing all-contacts events with heading "Past Activity".
- **FR-022**: "Future Events" section is out of scope for this phase — deferred to a follow-up.

### Key Entities

- **ContactActivityStat**: Per-contact counts by activity type (emails sent, received, DMs, meetings). Already available in the deal page data layer.
- **ActivityDrawerSelection**: The active drawer state — selected contact (id + name) and activity type. Drives both the drawer content and the timeline filter.
- **ActivityItem**: A single communication record shown in the drawer — includes type, timestamp, preview text, and a deep-link to the full item.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A sales rep can click an activity badge and see communication history in a single interaction, without leaving the deal page.
- **SC-002**: All four activity types (email sent, received, DM, meetings) are accessible via badge click from both People You Know and ELT cards.
- **SC-003**: Email sent and email received badges are visually distinct by icon shape (not just color) — confirmed by design review.
- **SC-004**: The timeline filter activates automatically when a badge is clicked, requiring zero additional user actions.
- **SC-005**: Clicking the filter chip X fully resets the filter in a single action.
- **SC-006**: Empty state and "View All" render correctly for zero-item and >5-item contacts respectively.
- **SC-007**: Badge clicks do not accidentally navigate away from the deal page in any scenario.

---

## Assumptions

- Activity data (`contactActivities[person.id]`) is already fetched at deal page load and cached — counts are available immediately.
- ELT card contacts also have `contactActivities` data under the same map keyed by contact ID.
- The drawer timeline data is fetched via a **new API call at deal page load** — returns per-contact activity items alongside existing deal data, cached for the session. No re-fetch on each drawer open.
- The existing "Deal Activities" card in DealView is a separate component and MUST NOT be touched by this feature.
- Source integration icons (Saleslife, HubSpot, Salesforce) on individual items are deferred to a later phase.
- Video message activity type is out of scope for this phase (only: email sent, received, DM, meetings).
- The drawer uses the existing Sheet component with left-side positioning — no new third-party component needed.
- The existing "Events" card is renamed to "Past Activity" and gets a contact filter chip — no new component built, just heading rename + filter state.
- "Future Events" section is deferred to a future phase.

## Clarifications

### Session 2026-04-29

- Q: For the drawer individual item list — use existing data, new API, or UI shell only? → A: Drawer shows a TIMELINE of activity items (not a shell). Existing "Deal Activities" card is separate and must not be touched.
- Q: Where does the drawer timeline item data come from? → A: New API call at deal page load returning per-contact activity items, cached for the session (no re-fetch on each drawer open).
- Q: Should "Past Activity" / "Future Events" be new sections or modify existing? → A: Rename existing "Events" card to "Past Activity" + add contact filter chip. "Future Events" is deferred.
