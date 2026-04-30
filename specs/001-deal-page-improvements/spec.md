# Feature Specification: SAL-232 Deal Page Improvements

**Feature Branch**: `001-deal-page-improvements`
**Created**: 2026-04-30
**Status**: Draft
**Jira**: SAL-232

## Clarifications

### Session 2026-04-30

- Q: When both a contact filter and a type filter are active simultaneously, how should results be filtered? → A: AND logic — results must match both the selected contact AND the selected type.
- Q: Should the deal overview in the header be collapsible/expandable? → A: No — the deal overview is always visible (no collapse toggle).
- Q: When the activity detail modal is open and the user clicks a different contact in People You Know, what should happen? → A: Modal closes, Past Activities filters to the newly clicked contact.
- Q: When should Past Activities begin fetching — immediately as contacts load, or after all People You Know contacts have resolved? → A: Fetch immediately once at least one contact ID is available; update as more contacts load.
- Q: When the user clicks "Show More" in Past Activities with active filters, does pagination respect those filters and how does it load? → A: Yes, pagination respects active filters (AND logic); "Show More" opens a modal window showing the full paginated activity list.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Past Activities from Known Contacts (Priority: P1)

A sales rep opens a deal and wants to see all recent interactions their team has had with people they know at that company. Currently, the activity section shows general deal notes and tasks. They need to see actual communication history — emails, meetings, direct messages — with their known contacts, all in one place.

**Why this priority**: This is the highest-value change. It transforms a generic activity list into a contact-specific communication feed, directly improving how reps prepare for meetings.

**Independent Test**: Open a deal, verify the Past Activities section shows communication history for all known contacts combined (up to 5 by default), and the "Show More" button loads additional results.

**Acceptance Scenarios**:

1. **Given** a deal with known contacts, **When** the deal page loads, **Then** Past Activities shows up to 5 most recent interactions (emails sent, emails received, direct messages, meetings) across all known contacts combined.
2. **Given** the Past Activities section is showing 5 items, **When** the user clicks "Show More", **Then** a modal opens showing the full paginated activity list, carrying forward any active filters.
3. **Given** a deal with no known contacts, **When** the deal page loads, **Then** Past Activities shows an empty state message.
4. **Given** Past Activities is showing mixed contacts, **When** the user applies a "By Type" filter for Emails Sent, **Then** only email-sent items remain visible.
5. **Given** Past Activities is showing mixed contacts, **When** the user applies a "By Contact" filter selecting one person, **Then** only that person's activity items remain visible.
6. **Given** both a contact filter and a type filter are active, **When** the user clears both filters, **Then** all 5 default items return.

---

### User Story 2 - People You Know Click Drills into Activities (Priority: P1)

A sales rep sees a contact avatar in "People You Know" and wants to quickly see their specific interaction history without opening a separate view. Clicking that person should immediately filter the Past Activities section to show only that person's interactions.

**Why this priority**: Ties directly to Story 1 — the two features work together as a single workflow. High value with minimal added complexity.

**Independent Test**: Click a contact in "People You Know" and verify Past Activities refreshes to show only that contact's activity history.

**Acceptance Scenarios**:

1. **Given** the deal page is loaded with People You Know visible, **When** the user clicks a contact avatar or name, **Then** Past Activities filters to show only that contact's activities.
2. **Given** Past Activities is filtered to one contact, **When** the user clicks a different contact in People You Know, **Then** Past Activities updates to show the newly selected contact's activities.
3. **Given** Past Activities is filtered to one contact, **When** the user clears the contact filter, **Then** Past Activities returns to showing all contacts combined.

---

### User Story 3 - Activity Details in a Modal (Priority: P2)

A sales rep clicks an activity stat icon (e.g., "3 Emails Sent") next to a contact in People You Know. Currently this opens a slide-in panel from the right side of the screen. The new behavior should open a centered modal dialog, which is more focused and less disruptive to the page layout.

**Why this priority**: UI consistency improvement. Does not affect data access — same information, better presentation.

**Independent Test**: Click an activity stat icon (emails sent, emails received, DMs, or meetings count) on any contact in People You Know and verify a centered modal opens showing the activity timeline.

**Acceptance Scenarios**:

1. **Given** a contact in People You Know has email activity, **When** the user clicks the email count icon, **Then** a centered modal opens showing a timeline of email interactions with that contact.
2. **Given** the activity modal is open, **When** the user clicks a specific timeline item, **Then** a detail view opens within the modal showing the full activity content.
3. **Given** the activity modal is open, **When** the user clicks outside the modal or the close button, **Then** the modal closes and the deal page remains unchanged.
5. **Given** the activity modal is open, **When** the user clicks a different contact in People You Know, **Then** the modal closes and Past Activities filters to show only that contact's activity.
4. **Given** the activity modal is open and scrollable, **When** the user scrolls to the bottom, **Then** the next page of activity items loads (infinite scroll).

---

### User Story 4 - Deal Overview in Header (Priority: P2)

A sales rep wants to reference deal details (description, goal, key requirements, contract type) while browsing the deal page cards. Currently this info is in a card in the middle of the layout. Moving it to the header makes it persistently accessible without scrolling.

**Why this priority**: Layout improvement that reduces scrolling. Relatively self-contained change.

**Independent Test**: Open a deal and verify the deal description, goal, and key requirements appear in the header area. Verify the overview card is no longer in the main content grid.

**Acceptance Scenarios**:

1. **Given** a deal has a description and key requirements, **When** the deal page loads, **Then** that information is always visible in the header area (no toggle required).
2. **Given** a deal has no description or key requirements, **When** the deal page loads, **Then** the header shows only the deal name, stage, and company without an empty overview section.

---

### User Story 5 - Org Chart Opens in Tab (Priority: P3)

A sales rep clicks the org chart icon in the deal header. Currently this navigates away from the deal page to the org chart view. The new behavior should open the org chart in a new browser tab, keeping the deal page open.

**Why this priority**: Navigation improvement. Low complexity, but preserves deal page context.

**Independent Test**: Click the org chart icon and verify the org chart opens in a new tab while the deal page remains open and unchanged.

**Acceptance Scenarios**:

1. **Given** a deal is associated with a company, **When** the user clicks the org chart icon in the deal header, **Then** the company org chart opens in a new browser tab.
2. **Given** the org chart tab is open, **When** the user returns to the original tab, **Then** the deal page is exactly as they left it (no navigation changes).

---

### User Story 6 - Work in Progress Watermark on Deal Health and Summary (Priority: P3)

A sales rep viewing the deal page sees Deal Health and Deal Summary sections. These sections are still being developed. A "Work in Progress" watermark should overlay both sections to set expectations.

**Why this priority**: Visual communication change. Prevents confusion about incomplete features. Low effort.

**Independent Test**: Open any deal page and verify both Deal Health and Deal Summary sections have a "Work in Progress" watermark overlay.

**Acceptance Scenarios**:

1. **Given** a deal page is open, **When** the user views the Deal Health section, **Then** a "Work in Progress" watermark is displayed overlaid on the section.
2. **Given** a deal page is open, **When** the user views the Deal Summary section, **Then** a "Work in Progress" watermark is displayed overlaid on the section.
3. **Given** the watermark is present, **When** the user hovers over the section, **Then** the watermark remains visible (it is not interactive and does not hide on hover).

---

### Edge Cases

- What happens when a known contact has no activity history? → Past Activities shows an empty state or excludes that contact's entries silently.
- What happens when a deal has more than 20 known contacts? → The "By Contact" filter list scrolls; all contacts are listed.
- What happens if activity data fails to load? → Past Activities shows an error state with a retry option.
- What happens if the deal has no company association? → Org chart icon is hidden.
- What happens when filtering by both contact and type with no matching results? → Empty state is shown with a "Clear filters" option.
- What happens if the user clicks a People You Know contact while the activity modal is open? → Modal closes and Past Activities filters to that contact.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Past Activities section MUST fetch and display interaction history (emails sent, emails received, direct messages, meetings) using the same data source as the activity timeline in the contact activity view. Fetching MUST begin as soon as at least one People You Know contact ID is available, without waiting for the full contact list to resolve.
- **FR-002**: Past Activities MUST show a maximum of 5 items by default, aggregated across all known contacts for that deal.
- **FR-003**: Users MUST be able to load additional activities beyond the initial 5 via a "Show More" button. Clicking "Show More" MUST open a modal window displaying the full paginated activity list. The modal MUST carry forward any active filters (contact and/or type) so the user continues browsing the same filtered view.
- **FR-004**: The Past Activities section MUST include a filter control in the top-right corner that allows filtering by: (a) Contact — selectable from the list of People You Know, (b) Activity Type — 4 options: Emails Sent, Emails Received, Direct Messages, Meetings. When both filters are active simultaneously, results MUST satisfy both conditions (AND logic — e.g., only Emails Sent from the selected contact).
- **FR-005**: Clicking a contact in the "People You Know" section MUST filter the Past Activities section to show only that contact's activity.
- **FR-006**: The contact filter applied via clicking People You Know MUST be clearable (the user can return to the all-contacts view).
- **FR-007**: The activity detail view (triggered by clicking activity stat counts on a contact) MUST be displayed as a centered modal dialog, not a slide-in sidebar panel.
- **FR-008**: The activity modal MUST support infinite scroll to load additional timeline items.
- **FR-009**: The deal overview content (description, goals, key requirements, contract information) MUST be displayed in the deal page header area.
- **FR-010**: The deal overview content in the header MUST always be visible — there is no collapse or hide toggle.
- **FR-011**: When a deal has no overview content (empty description and requirements), the header MUST NOT show an empty expandable section.
- **FR-012**: The org chart icon in the deal header MUST open the associated company's org chart in a new browser tab.
- **FR-013**: The Deal Health section MUST display a "Work in Progress" watermark overlay.
- **FR-014**: The Deal Summary section MUST display a "Work in Progress" watermark overlay.
- **FR-015**: The "Work in Progress" watermark MUST be persistently visible (not hidden on hover or interaction).

### Key Entities

- **Past Activity**: A single interaction record (email, meeting, direct message) between a known contact and a member of the sales team, with a timestamp, subject/preview, and type.
- **Activity Filter**: A user-applied constraint on the Past Activities list, scoped to a specific contact and/or activity type. Filters are combinable and clearable.
- **Known Contact**: A person associated with the deal's company who the sales team has previously interacted with. Displayed in the "People You Know" section.
- **Deal Overview**: Structured deal context including description, goals, key requirements, and contract type — displayed in the deal header.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sales reps can view contact-specific activity history on the deal page without navigating away — all interaction history visible within 2 seconds of page load.
- **SC-002**: Users can filter Past Activities by contact or type in a single click, with results updating immediately (no full page reload).
- **SC-003**: Clicking a contact in People You Know and seeing their activities takes no more than 2 user interactions (click contact → activities update).
- **SC-004**: The activity detail modal opens within 500ms of clicking an activity stat icon.
- **SC-005**: Deal overview information is visible without scrolling on standard desktop resolution (1440px wide).
- **SC-006**: 100% of deal pages with associated companies show the org chart in a new tab when the org chart icon is clicked.
- **SC-007**: Both Deal Health and Deal Summary sections display the WIP watermark on 100% of deal page loads.

---

## Assumptions

- "People You Know" contacts are already fetched and available when the deal page loads — Past Activities can reference their contact IDs immediately.
- The activity data source supports filtering by multiple contact IDs and activity types simultaneously in a single request.
- Email direction (sent vs. received) is determinable from the activity data returned (via direction field or equivalent).
- The org chart URL pattern for new-tab navigation follows the same format as the current route-based navigation, just opened externally.
- "Work in Progress" watermark is a visual-only overlay — no behavioral changes to Deal Health or Deal Summary data display.
- Manager View changes are explicitly out of scope for this feature.
