# Feature Specification: Fix Contact By Stage Filter — Activity-Based Color Mapping

**Feature Branch**: `001-fix-stage-filter`
**Created**: 2026-03-02
**Status**: Draft
**Input**: User description: "Fix the Contacts By Stage filter (Green/Yellow/Red) to correctly filter contacts based on lastActivityTime.lastTime"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Green Filter Shows Actively Engaged Contacts (Priority: P1)

A salesperson wants to quickly see their hottest contacts — people they've interacted with in the last 3 days. They click the Green filter button in the Contacts panel. Currently nothing useful is returned. After the fix, all contacts with a recorded interaction in the last 3 days appear.

**Why this priority**: Green (hot contacts) is the most actionable segment. Salespeople check this first to follow up momentum. A broken filter here directly harms daily workflow.

**Independent Test**: Given at least one contact has an interaction recorded within the last 3 days, selecting the Green filter shows those contacts and hides all others. Clearing the filter restores all contacts.

**Acceptance Scenarios**:

1. **Given** a contact has `lastActivityTime.lastTime` dated within the last 3 days, **When** the user selects the Green filter, **Then** that contact appears in the filtered list.
2. **Given** a contact has no activity (`lastActivityTime.lastTime` is null), **When** the user selects the Green filter, **Then** that contact does NOT appear.
3. **Given** the Green filter is active, **When** the user clicks Green again to deselect it, **Then** the full unfiltered contact list is restored.

---

### User Story 2 - Yellow Filter Shows Warm Contacts Needing Re-engagement (Priority: P2)

A salesperson wants to see contacts they've interacted with between 4 and 14 days ago — warm leads that need a follow-up nudge. They click the Yellow filter. After the fix, only contacts in that activity window appear.

**Why this priority**: Yellow is the re-engagement queue. It is the second most important segment and directly drives outreach scheduling decisions.

**Independent Test**: Given contacts with interactions 4–14 days ago exist, selecting Yellow shows only those contacts. Contacts with activity < 4 days or > 14 days (or null) are hidden.

**Acceptance Scenarios**:

1. **Given** a contact has `lastActivityTime.lastTime` dated 4 to 14 days ago, **When** the user selects the Yellow filter, **Then** that contact appears.
2. **Given** a contact has `lastActivityTime.lastTime` dated 2 days ago (Green range), **When** the user selects Yellow, **Then** that contact does NOT appear.
3. **Given** a contact has `lastActivityTime.lastTime` dated 20 days ago (Red range), **When** the user selects Yellow, **Then** that contact does NOT appear.

---

### User Story 3 - Red Filter Shows Cold or Never-Contacted Contacts (Priority: P3)

A salesperson wants to identify contacts who have gone cold (no activity in over 14 days) or who have never been contacted at all (`lastTime` is null). Selecting Red shows these contacts so the user can decide to re-engage or deprioritize.

**Why this priority**: Red is the largest segment in a typical contact list and serves as a "cold outreach" queue. Important but less urgent than the active segments.

**Independent Test**: Given contacts with null `lastTime` or activity older than 14 days exist, selecting Red shows only those contacts and excludes contacts with recent activity.

**Acceptance Scenarios**:

1. **Given** a contact has `lastActivityTime.lastTime` dated 15 or more days ago, **When** the user selects Red, **Then** that contact appears.
2. **Given** a contact has `lastActivityTime.lastTime` as null (never contacted), **When** the user selects Red, **Then** that contact appears.
3. **Given** a contact has activity from 5 days ago (Yellow range), **When** the user selects Red, **Then** that contact does NOT appear.

---

### Edge Cases

- A contact with `lastActivityTime` object present but `lastTime` field null → treated as Red (never contacted).
- A contact with `lastActivityTime` field entirely missing → treated as Red.
- Boundary day exactly at 3 days: activity exactly 3 days ago counts as Yellow (Green is strictly less than 3 days; day 3 inclusive falls in Yellow per FR-002).
- Boundary day exactly at 14 days: activity exactly 14 days ago counts as Yellow; 15+ days is Red.
- Stage filter and Industry filter are mutually exclusive — selecting one clears the other.
- When the stage filter is cleared, the full contact list (already loaded) is restored without a new data fetch.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Green filter MUST show only contacts whose most recent activity (`lastActivityTime.lastTime`) occurred strictly less than 3 days ago relative to the current date.
- **FR-002**: The Yellow filter MUST show only contacts whose most recent activity occurred between 3 and 14 days ago (inclusive of day 3, exclusive of day 15).
- **FR-003**: The Red filter MUST show contacts whose most recent activity occurred 15 or more days ago, OR whose `lastActivityTime.lastTime` is null or absent.
- **FR-004**: The filter MUST operate on the contacts already loaded in the list — no additional data fetch from the server is required when a stage filter is selected.
- **FR-005**: Selecting a stage filter that is already active MUST deselect it, restoring the full unfiltered contact list.
- **FR-006**: The color dot indicator displayed on each contact card MUST reflect the same activity-recency logic (Green/Yellow/Red) as the filter, derived from `lastActivityTime.lastTime`.
- **FR-007**: Selecting the Stage filter MUST automatically clear any active Industry filter (and vice versa — the two filters are mutually exclusive).

### Key Entities

- **Contact**: A person record in the contacts list. Relevant field: `lastActivityTime.lastTime` — an ISO 8601 timestamp string representing the most recent interaction across all channels (email, DM, meeting, call, videoNote, voiceNote). May be null.
- **Stage Filter**: A UI control with three mutually exclusive color options (Green, Yellow, Red) representing activity recency tiers. Only one color may be active at a time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of contacts with `lastActivityTime.lastTime` within 3 days appear when Green filter is selected; zero contacts outside this range appear.
- **SC-002**: 100% of contacts with `lastActivityTime.lastTime` between 3 and 14 days appear when Yellow filter is selected; zero contacts outside this range appear.
- **SC-003**: 100% of contacts with null `lastActivityTime.lastTime` or activity older than 14 days appear when Red filter is selected; zero contacts with recent activity appear.
- **SC-004**: Filtering is instantaneous — the list updates without any network request or visible loading delay.
- **SC-005**: The contact card color dot consistently reflects the same Green/Yellow/Red category as the filter logic for every visible contact.

## Assumptions

- Day boundary calculations use whole calendar days (e.g., "3 days ago" = current date minus 3 full days, time-agnostic), consistent with the existing `differenceInDays` utility already used in the codebase.
- The existing thresholds in the `getInteractionRecencyColor` function (3 days / 7 days) will be updated to match the user-specified thresholds (3 days / 14 days) for the stage filter.
- The color dot on each contact card should also be updated to use `lastActivityTime.lastTime` rather than `outreachCooldown` when `lastActivityTime` data is available.
- The server-side stage filter endpoint (`/DFE44EAD`) is no longer called when a stage filter is selected — filtering is entirely client-side.
- Contacts are already fetched with `lastActivityTime` included in the response payload.
