# Feature Specification: Unhandled Competitor and Objection Flag Logging

**Feature Branch**: `feature/SAL-130-unhandled-competitor-objection-log`  
**Jira**: SAL-130  
**Created**: 2026-05-26  
**Status**: Draft  
**Input**: SAL-130 — [Frontend] Unhandled Competitor and Objection Flag Logging

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Rep Views Unhandled Events After a Meeting (Priority: P1)

After a meeting ends and analysis completes, a sales rep navigates to the post-meeting summary page and sees a scannable log of every competitor mention and objection that surfaced during that call. Each event shows the competitor/objection name, a brief quote of what was said (the dialogue), and its current handled/not-handled status.

**Why this priority**: This is the core deliverable — the log itself. Without it, no other user story is meaningful. It directly closes the feedback loop between in-meeting behavior and post-meeting insight.

**Independent Test**: Can be fully tested by completing a meeting, waiting for analysis to finish, and navigating to the post-meeting summary page; verifying that competitor mentions and objections appear in a timeline list with their names, dialogue excerpts, and status tags.

**Acceptance Scenarios**:

1. **Given** a completed meeting with competitor mentions detected, **When** the rep opens the post-meeting summary page, **Then** they see a list of competitor events with competitor name, dialogue snippet, and "Not Handled" status (default).
2. **Given** a completed meeting with objections detected, **When** the rep opens the post-meeting summary page, **Then** they see a list of objection events with objection name, dialogue snippet, and "Not Handled" status.
3. **Given** events from both competitors and objections, **When** the rep views the log, **Then** events are visually distinguishable by type (competitor vs. objection).
4. **Given** the analysis is still in progress, **When** the rep opens the post-meeting summary page, **Then** they see a loading/processing state — not an empty log.
5. **Given** no competitor mentions or objections were detected, **When** the rep opens the log, **Then** they see a clear empty-state message (not a blank screen).
6. **Given** a meeting the rep did not attend, **When** they attempt to view its log, **Then** they see an access-denied message.

---

### User Story 2 — Rep Marks an Event as Handled or Not Handled (Priority: P2)

A rep reviewing their post-meeting log can toggle any individual event between "Handled" and "Not Handled" to reflect whether they adequately addressed the competitor mention or objection during the call.

**Why this priority**: The handled/not-handled state is the core data signal for coaching and trend analysis. Without it, the log is read-only and provides no feedback value.

**Independent Test**: Can be fully tested by marking an event as Handled, verifying the status updates immediately in the UI, then toggling it back to Not Handled.

**Acceptance Scenarios**:

1. **Given** a "Not Handled" event in the log, **When** the rep marks it as Handled, **Then** the event status updates to "Handled" immediately (optimistic or confirmed).
2. **Given** a "Handled" event, **When** the rep unmarks it, **Then** the event status reverts to "Not Handled".
3. **Given** the rep attempts to update an event they did not own (e.g., browsing another rep's meeting), **Then** the update is rejected and an error is shown.
4. **Given** a network error during the update, **When** the update fails, **Then** the UI reverts the status change and shows an error message.

---

### User Story 3 — Async Notification When Events Are Ready (Priority: P2)

The unhandled events log is generated asynchronously after meeting summary generation. The page notifies the rep when the log becomes available, rather than requiring a manual refresh.

**Why this priority**: The async nature of log generation means the rep should not need to guess when to refresh. Without a notification, reps get a blank or incomplete log unless they know to wait.

**Independent Test**: Can be tested by staying on the post-meeting page while analysis completes and confirming the log populates automatically (or a notification appears prompting the rep to view it), without the rep refreshing the page.

**Acceptance Scenarios**:

1. **Given** the rep has the post-meeting page open and analysis is running, **When** the backend completes generating unhandled events, **Then** the log appears (or refreshes) automatically — no manual action required.
2. **Given** analysis results in an error, **When** the rep is on the page, **Then** they see an error state explaining the log could not be generated, with a retry option.
3. **Given** the rep opens the page after events have already been generated, **Then** the log loads immediately from the server — no wait required.

---

### User Story 4 — Manager Views Team Event Log (Priority: P3)

A sales manager or admin opens a filterable raw event log scoped to their direct reports, allowing them to browse competitor mentions and objections across their team's recent meetings. Aggregate trend summary cards (e.g., "Pricing objections unhandled 68% of the time this month") are **out of scope for SAL-130** and deferred to a follow-on ticket.

**Why this priority**: Managers need visibility into team patterns, but raw log access is the foundation. Trend aggregation adds analytical value on top of data that must first exist and be accessible.

**Independent Test**: Can be tested by a manager logging in, navigating to the team log view, and confirming they see only events from their direct reports — filterable by type, category, and handled status.

**Acceptance Scenarios**:

1. **Given** a manager with direct reports who have completed meetings, **When** they open the team log view, **Then** they see a filterable list of events from their direct reports only (no aggregate trend cards).
2. **Given** a manager, **When** they view the raw log, **Then** they only see events from their direct reports (not from the whole org).
3. **Given** an admin role, **When** they view the log, **Then** they see events from the entire organization.
4. **Given** a rep role, **When** they access the team log view, **Then** they see only their own events (no cross-team data).
5. **Given** a manager filters by event type (competitor or objection), **When** the filter is applied, **Then** the log updates to reflect the selected type.

---

### User Story 5 — Export the Event Log (Priority: P4)

A sales manager or rep can export the unhandled event log — filtered or unfiltered — for offline analysis, sharing with enablement teams, or stakeholder reporting.

**Why this priority**: Export is a convenience feature that amplifies the value of the log but is not required for the core use case.

**Independent Test**: Can be tested by clicking the export button and confirming a file download is triggered containing the expected events.

**Acceptance Scenarios**:

1. **Given** a rep or manager viewing the log, **When** they click "Export", **Then** a file download starts containing all visible events.
2. **Given** the user has applied filters, **When** they export, **Then** the exported file reflects only the filtered results.
3. **Given** the export button, it is accessible without deep navigation (e.g., prominently visible in the log view, not buried in a settings menu).

---

### Edge Cases

- What happens when the meeting has zero detected events? → Show a clear empty state; do not show an error.
- What happens if the async generation never completes (backend failure)? → After 60 seconds without a WebSocket "completed" signal, show an error state with a manual retry button.
- What happens if a rep views the log on a meeting in progress? → Show "analysis not yet available" state.
- What happens if pagination is needed (more than 20 events)? → Log must support paging; all events accessible.
- What happens if the same event is marked handled by the owner then viewed by a manager? → Manager sees the updated handled state.
- What happens when filtering by both competitor and objection simultaneously? → Both types should be returnable (event_type filter is per-value; UI may allow multi-select).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST display a log of unhandled events (competitor mentions and objections) for each completed meeting, accessible as a dedicated 5th tab ("Signals") within the SAL-131 post-meeting summary page tab strip.
- **FR-002**: Each event in the log MUST show: event type (competitor or objection), category name (e.g., "Salesforce"), dialogue excerpt, and handled/not-handled status.
- **FR-003**: The default state for any event not explicitly marked by the rep MUST be "Not Handled".
- **FR-004**: Reps MUST be able to toggle any event they own between "Handled" and "Not Handled" from the log view.
- **FR-005**: Only the rep who was on the call (the event owner) MUST be able to update the handled state of their events; others see read-only state.
- **FR-006**: The log MUST populate automatically (silent auto-load) when async event generation completes — the processing spinner is replaced by the events list inline, with no toast or banner required. No manual page refresh needed.
- **FR-007**: The system MUST display a processing/loading state while event generation is in progress.
- **FR-008**: The system MUST display an error state (with retry) if event generation fails.
- **FR-009**: The system MUST display an empty state when no events were detected for a meeting.
- **FR-010**: Each event in the log MUST display the `dialogue` excerpt (verbatim text from the backend) — this is the primary context that makes the event actionable for the rep. *(FR-010 revised 2026-05-26: original "timestamps only" requirement conflicted with FR-002 and the backend API contract, which explicitly returns a `dialogue` field. Dialogue display is intentional.)*
- **FR-011**: The log MUST support pagination (page size: 20 by default); all events must be reachable.
- **FR-012**: The log MUST be filterable by: event type (competitor / objection), category name (partial match), handled status, and date range.
- **FR-013**: Managers MUST see only events from their direct reports when viewing team logs.
- **FR-014**: Admins MUST see events from the entire organization.
- **FR-015**: Reps accessing team log views MUST see only their own events.
- **FR-016**: Non-attendees attempting to access a meeting's event log MUST receive an access-denied response.
- **FR-017**: An export action MUST be available from the log view, exporting visible (filtered) events as a CSV file; the export button MUST be accessible without deep navigation (1 click from the log view).
- **FR-018**: The events log MUST visually distinguish competitor events from objection events.

### Key Entities

- **UnhandledEvent**: Represents a single detected moment — competitor mention or objection. Attributes: id, call_id, event_type (competitor | objection), category_name, dialogue excerpt, handled (bool), created_at. Belongs to one call and one user (the rep on the call).
- **Meeting/Call**: The parent context. Events are scoped to a specific call_id. Triggers async event generation when its summary is produced.
- **EventHandledStatus**: The rep-editable flag on each UnhandledEvent. Default: Not Handled. Only the event owner may change it.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A rep can view the full event log for a completed meeting within 30 seconds of the async generation completing, without refreshing the page. If no signal arrives within 60 seconds, an error state with retry is shown.
- **SC-002**: Reps can mark or unmark an event as Handled in under 5 seconds from a single interaction (tap/click).
- **SC-003**: The event log is accessible from the post-meeting summary page in no more than 2 navigation steps from the meetings list.
- **SC-004**: Managers can access the team event log in no more than 2 navigation steps from the main navigation area. *(Aggregate trend summary cards are deferred to a follow-on ticket — see Clarifications 2026-05-26.)*
- **SC-005**: The export action is reachable in no more than 1 click from the log view.
- **SC-006**: Role-based scoping is enforced 100% of the time — managers never see events outside their direct report chain; reps never see other reps' events.
- **SC-007**: The log handles meetings with 0–100+ events correctly without UI degradation (pagination ensures this).
- **SC-008**: The empty state, processing state, and error state are each clearly distinguishable and provide actionable guidance to the rep.

---

## Clarifications

### Session 2026-05-26

- Q: Is the manager aggregate trends dashboard (US4) in scope for SAL-130? → A: Manager raw log (filtered by direct reports) is included; aggregate trend summary cards are deferred to a follow-on ticket.
- Q: Where does the rep events log appear within the post-meeting page? → A: As a new 5th tab ("Signals" or "Events") added to the existing SAL-131 post-meeting tab strip.
- Q: When the WebSocket signals events are ready, how does the Signals tab update? → A: Silent auto-load — the processing spinner is replaced by the events list inline; no toast or banner.
- Q: How long should the frontend wait for the WebSocket "completed" signal before showing an error state? → A: 60 seconds, then show error state with a manual retry button.
- Q: What format should the export produce? → A: CSV only.

---

## Assumptions

- The async event generation is triggered server-side at the end of meeting summary generation — the frontend only listens and renders.
- The `call_id` linking meetings to events is available in the existing meeting detail context (from the prior authenticated REST response).
- WebSocket connection to `/api/v1/ws/summary` uses the same base URL as the REST API (no separate subdomain).
- The manager–direct-report scoping is enforced server-side; the frontend does not need to compute org chart relationships.
- Export format is CSV only — universally importable into Excel, Google Sheets, and CRM tools.
- The log view is a 5th tab ("Signals") added to the SAL-131 post-meeting summary page tab strip (route: `/m/:meetingId`) — no new top-level route required for the rep view.
- Manager dashboard view location is within the existing analytics/reports section of the app.
- Events are immutable except for the `handled` field — no editing of category name, dialogue, or type from the frontend.
