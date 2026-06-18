# Feature Specification: HubSpot Sync Log — Readable Activity Log with Expandable Detail

**Feature Branch**: `001-hubspot-sync-log`  
**Jira**: SAL-320  
**Created**: 2026-06-18  
**Status**: Draft  
**Input**: User description: "SAL-320: HubSpot Sync Log — Readable Activity Log with Expandable Detail"

---

## Out of Scope

- Log export (CSV, PDF, or any download format) — not in SAL-320; raise a separate ticket if needed.
- Bulk retry (retrying all failed items in a batch at once) — retry is per-item only.
- Push notifications or email alerts for sync failures — in-app header icon only; no browser push or email.
- Notification dropdown/panel on click — clicking the icon navigates to the full sync log; no mini-panel.
- Backend changes to the sync log API — frontend consumes existing endpoints as-is.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Sync Activity Feed (Priority: P1)

A sales rep opens their HubSpot settings and sees a clear, scannable feed of sync events. Each row tells them what synced, how many items were affected, when it happened, and whether it succeeded — all in plain English with no technical jargon.

**Why this priority**: This is the core value of the feature. Without basic visibility into sync activity, users cannot trust the platform. Every other story depends on this view existing.

**Independent Test**: Can be fully tested by opening the HubSpot settings page and verifying the sync log panel renders a readable list of sync events — delivers immediate value as a read-only visibility tool.

**Acceptance Scenarios**:

1. **Given** I am logged in as a sales rep with HubSpot connected, **When** I navigate to Settings → HubSpot, **Then** I see a Sync Log section listing the most recent sync events.
2. **Given** there are sync events, **When** I view the log, **Then** each row shows: event type label (e.g., "Contacts Synced"), item count (e.g., "3 contacts synced"), relative timestamp (e.g., "2 minutes ago"), and a color-coded status badge.
3. **Given** I hover over a relative timestamp, **When** I pause on it, **Then** the full absolute date and time is shown in a tooltip.
4. **Given** there are more than 20 events, **When** I scroll to the bottom, **Then** additional events load (pagination or infinite scroll), surfacing a minimum of 50 events total.
5. **Given** a "Last synced" indicator is shown at the top, **When** I view it, **Then** it reflects the time of the most recent completed sync (e.g., "Last sync: 3 minutes ago").
6. **Given** HubSpot has not yet been connected, **When** I open the sync log, **Then** I see the empty state: "No sync activity yet. Connect HubSpot to get started." with a connect CTA.
7. **Given** sync events are grouped by batch, **When** I view the list, **Then** I see one row per sync operation (e.g., "3 contacts synced at 10:32 AM"), not one row per individual object.

---

### User Story 2 — Filter the Sync Log (Priority: P2)

A sales manager wants to find all failed deal syncs from last week without scrolling through hundreds of entries. They use filter controls to narrow the log by object type, status, and date range.

**Why this priority**: Without filtering, the log becomes unusable at volume. Filtering is essential for self-service diagnosis of sync issues.

**Independent Test**: Can be tested independently by seeding a log with mixed object types and statuses, applying each filter combination, and verifying only matching entries appear.

**Acceptance Scenarios**:

1. **Given** I am viewing the sync log, **When** I select "Deals" from the object type filter, **Then** only deal-related sync events are displayed.
2. **Given** I select "Failed" from the status filter, **When** the filter applies, **Then** only failed sync events are shown.
3. **Given** I set a date range (e.g., June 1–June 7), **When** I apply it, **Then** only sync events within that range are displayed.
4. **Given** I combine filters (object type = Contacts, status = Failed, date range = last 7 days), **When** all are active, **Then** the log shows only the intersection of matching events.
5. **Given** no events match the active filters, **When** the list is empty, **Then** I see a clear "No results match your filters" message.
6. **Given** I clear all filters, **When** they reset, **Then** the full log restores to its default most-recent-first state.

---

### User Story 3 — Expand a Sync Event for Item-Level Detail (Priority: P2)

A sales rep sees a row labelled "3 contacts synced — Partial" and wants to understand which contacts had issues. They click the expand chevron and see individual item-level detail inline, without leaving the page.

**Why this priority**: The summary row tells users *that* something happened; the detail view tells them *what* happened. Both are needed for self-service resolution of sync issues.

**Independent Test**: Can be tested by clicking the expand chevron on any Tier 1 row and verifying the detail section renders correctly with per-item information inline.

**Acceptance Scenarios**:

1. **Given** I am viewing a Tier 1 summary row, **When** I click the expand chevron or "View Details" control, **Then** a detail section animates open inline beneath the row — no modal, no navigation away.
2. **Given** the detail section is open, **When** I view it, **Then** each item shows: object name (e.g., "John Smith — john@acme.com"), action taken (e.g., "Contact created from HubSpot"), specific fields updated (e.g., "Title changed: VP Sales → SVP Sales"), and the item's individual sync timestamp.
3. **Given** a failed item appears in the detail view, **When** I view its entry, **Then** I see a plain-English failure reason (e.g., "Could not match — no email address found in HubSpot") and a Retry button.
4. **Given** I click Retry on a failed item, **When** the retry is submitted, **Then** I see a confirmation that the retry was initiated and the item's status updates.
5. **Given** the detail view is expanded and I have scrolled down, **When** I click the collapse control, **Then** the detail section closes and my scroll position is preserved — no jump to top.
6. **Given** multiple rows are expanded, **When** I collapse one, **Then** the others remain open independently.

---

### User Story 4 — Manager Views Org-Wide Sync Activity (Priority: P3)

A sales manager needs visibility across all HubSpot sync activity for the entire team, not just their own events. They open the sync log and see activity from all users in the organisation.

**Why this priority**: Managers need broader oversight; reps only need their own events. Role-based scoping is important but not blocking for initial delivery.

**Independent Test**: Can be tested by logging in as a manager and verifying the log contains events from multiple users, compared to a rep account that only shows their own.

**Acceptance Scenarios**:

1. **Given** I am logged in as a manager role, **When** I view the sync log, **Then** I see sync events from all users in the organisation.
2. **Given** I am logged in as a sales rep, **When** I view the sync log, **Then** I only see sync events tied to my own account.
3. **Given** a manager is viewing the org-wide log, **When** rows render, **Then** each event clearly indicates which user's data it relates to.

---

### User Story 5 — New Activity Banner Without Scroll Disruption (Priority: P3)

A sales rep is reviewing detailed sync entries when new sync activity completes in the background. Rather than the list jumping and disrupting their reading, a non-intrusive banner appears at the top.

**Why this priority**: Prevents disorientation during active use while still surfacing new data as it arrives.

**Independent Test**: Can be tested by triggering a new sync while the log is open and confirming the banner appears instead of an automatic list reload.

**Acceptance Scenarios**:

1. **Given** I am viewing the sync log and new sync activity completes, **When** new data is available, **Then** a "New activity available — refresh" banner appears at the top of the log.
2. **Given** the banner is visible, **When** I click it, **Then** the log reloads to show the latest events and the banner dismisses.
3. **Given** I ignore the banner and continue scrolling, **When** I browse the existing list, **Then** the log does not auto-refresh and my position is not disrupted.

---

### User Story 6 — Notification Icon in App Header (Priority: P2)

A sales rep is working in any part of the app (not on the settings page) when a HubSpot sync fails. A notification icon in the top app header shows a badge, alerting them to the issue without requiring them to navigate to settings first. Clicking the icon takes them directly to the sync log.

**Why this priority**: Sync failures are time-sensitive — a rep needs to know their deal data didn't sync before their next call. Surfacing this in the global header ensures visibility regardless of which page the user is on, without requiring them to proactively check settings.

**Independent Test**: Can be tested by seeding a failed sync event and verifying the notification badge appears on the header icon. Clicking it navigates to Settings → HubSpot sync log. Delivers value as a standalone alerting mechanism even before the full log view is complete.

**Acceptance Scenarios**:

1. **Given** there are one or more unread sync events (of any status), **When** I view any page in the app, **Then** a notification icon is visible in the app header between the Help icon and the user avatar.
2. **Given** there are unread failed or partial sync events, **When** I view the header, **Then** the notification icon shows a badge (e.g., red dot or count) to indicate attention is needed.
3. **Given** all sync events are successful and have been seen, **When** I view the header, **Then** the notification icon shows no badge (clean state).
4. **Given** I click the notification icon, **When** the navigation completes, **Then** I am taken directly to the HubSpot sync log in Settings.
5. **Given** I navigate to the sync log via the notification icon, **When** the log loads, **Then** the badge on the notification icon clears (events marked as seen).
6. **Given** there are no sync events at all (HubSpot not yet connected), **When** I view the header, **Then** the notification icon is still visible but shows no badge.

---

### Edge Cases

- What happens when a sync batch has zero items (e.g., an empty sync run)? The row should still appear with "0 items synced" rather than being silently dropped.
- What happens when the Retry request fails? A plain-English error ("Retry failed — please try again") is shown with no technical details exposed.
- What happens when a single sync batch contains hundreds of items? Tier 2 item list should paginate or virtualize to avoid rendering thousands of rows at once.
- What happens when the date range filter selects a period with no data? Show the "No results match your filters" empty state.
- What happens on mobile or small-screen devices? Tier 1 summary must remain readable; Tier 2 detail must be accessible via tap.
- What happens when the user's session expires mid-retry? The retry should fail gracefully with a re-authentication prompt rather than silently dropping.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The sync log MUST be accessible from the HubSpot section of the user's Settings panel.
- **FR-002**: Each Tier 1 summary row MUST display: event type label, item count, relative timestamp (with absolute date/time on hover), and a color-coded status badge.
- **FR-003**: Status badges MUST use four states: Success (green), Partial (amber), Failed (red), Pending (blue).
- **FR-004**: The log MUST display a minimum of the last 50 sync events, with pagination or infinite scroll for earlier events.
- **FR-005**: The log MUST default to most-recent-first ordering.
- **FR-006**: The log MUST be filterable by object type: All, Contacts, Companies, Deals, Activities.
- **FR-007**: The log MUST be filterable by status: All, Success, Failed, Partial.
- **FR-008**: The log MUST support date range filtering (from / to) using a date picker.
- **FR-009**: All displayed text MUST be in plain English. No API error codes, GUIDs, technical identifiers, or raw system messages may be shown to users.
- **FR-010**: A "Last synced" indicator MUST appear at the top of the log showing the time of the most recently completed sync event.
- **FR-011**: Each Tier 1 row MUST include an expand control (chevron or "View Details") to reveal Tier 2 item-level detail.
- **FR-012**: Tier 2 expansion MUST animate inline beneath the parent row — no modal, no new page, no navigation away.
- **FR-013**: Tier 2 detail MUST show per-item: object name, action taken, specific fields updated, and individual item timestamp.
- **FR-014**: Failed items in Tier 2 MUST display a plain-English failure reason and a Retry button. Retry is scoped to individual items only — no batch-level retry is provided.
- **FR-015**: Clicking Retry on a failed item MUST submit a retry request for that specific item and reflect the updated status in the UI.
- **FR-016**: Collapsing a Tier 2 detail view MUST NOT alter the user's scroll position in the log.
- **FR-017**: Tier 1 rows MUST group sync activity by batch (one row per sync operation), not one row per individual synced object.
- **FR-018**: The log MUST cover all four object types: Contacts, Companies, Deals, and Activities.
- **FR-019**: An empty state MUST be displayed when no sync activity exists, with the message: "No sync activity yet. Connect HubSpot to get started." and a connect CTA.
- **FR-020**: The log MUST NOT auto-refresh while the user is actively viewing it. A "New activity available — refresh" banner MUST appear instead when new data is available.
- **FR-021**: Sales reps MUST only see sync events attributed to their own account.
- **FR-022**: Manager-role users MUST see sync events across all users in their organisation.
- **FR-026**: The following user interactions MUST be tracked via analytics: sync log viewed, filter applied (with filter type and value), Tier 2 row expanded, and retry clicked (with object type).
- **FR-025**: The sync log MUST display skeleton rows (matching the Tier 1 row layout) while the initial data is fetching and while filter changes are loading. The Retry button MUST show a spinner while its request is in-flight and MUST be disabled to prevent double-submission.
- **FR-023**: The sync log MUST meet WCAG 2.1 AA standards: all interactive controls (expand, filters, retry, refresh banner) MUST be keyboard-navigable; status badges MUST meet minimum color contrast ratios; all interactive elements MUST have appropriate ARIA labels for screen reader compatibility.
- **FR-024**: Status badges MUST NOT rely on color alone to convey status — each badge MUST also include a text label (e.g., "Success", "Failed") to satisfy WCAG 1.4.1.
- **FR-027**: A notification icon MUST be displayed in the app header (between the Help icon and the user avatar) for all users with HubSpot connected.
- **FR-028**: The notification icon MUST show a badge (red dot or unread count) when there are unread sync events that are Failed or Partial.
- **FR-029**: The notification icon MUST show no badge when all sync events are successful or have been viewed (clean state).
- **FR-030**: Clicking the notification icon MUST navigate the user directly to Settings → HubSpot sync log.
- **FR-031**: When the user visits the sync log (via any path), unread sync events MUST be marked as seen and the notification badge MUST clear.
- **FR-032**: The notification icon click MUST be tracked via analytics.

### Key Entities

- **SyncBatchEvent**: Represents a single sync operation batch — carries event type, object type, action type, status, item count, start/end timestamps, and a pre-computed plain-English summary label.
- **SyncBatchItem**: An individual object processed within a batch — carries object name, action description, fields changed, item-level timestamp, and (for failures) a plain-English failure reason.
- **SyncStatus**: Enumerated state — one of: Success, Partial, Failed, Pending.
- **ObjectType**: Category of synced data — one of: Contacts, Companies, Deals, Activities.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can identify the status of any sync event within 30 seconds of opening the log, without reading documentation.
- **SC-002**: Users can retry a failed sync item in a single click from within the log, with no navigation away from the settings panel.
- **SC-003**: The sync log renders its initial view in under 2 seconds on a standard broadband connection.
- **SC-004**: Filter operations return results within 1 second of selection.
- **SC-005**: 90% of users successfully locate and read a specific sync event on their first attempt, as measured by task-completion tracking or usability testing.
- **SC-006**: Support tickets categorised as "data not synced" or "where is my HubSpot data" decrease by 40% within 60 days of release.
- **SC-007**: Zero instances of raw API error codes, GUIDs, or technical identifiers appear in any user-facing log entry, verified by QA sign-off.
- **SC-008**: Tier 2 expand/collapse interaction completes within 300ms perceived latency with no scroll position jump.
- **SC-009**: Users can reach the sync log from any page in the app in a single click via the header notification icon.

---

## Clarifications

### Session 2026-06-18

- Q: Is Tier 2 item detail included in the list response or fetched on-demand per expanded row? → A: Included in the list response — no separate API call needed.
- Q: Is retry available per-individual-item only, or also at the batch level? → A: Per-individual-item only (from Tier 2 detail view).
- Q: How is "Partial" batch status determined — frontend calculation or backend-provided? → A: Backend-determined; frontend renders whatever status value the API returns.
- Q: What accessibility level is required for the sync log? → A: WCAG 2.1 AA — keyboard navigation, screen reader ARIA labels, color contrast compliance, and text labels on status badges (not color alone).
- Q: Is exporting the sync log (e.g., CSV) in scope for SAL-320? → A: Out of scope — not mentioned in the ticket; deferred to a future ticket if needed.
- Q: What loading states are required? → A: Skeleton rows for initial load and filter changes; spinner on the Retry button while the request is in-flight.
- Q: Which sync log interactions should be tracked via analytics? → A: Log viewed, filter applied, row expanded, retry clicked.
- Q: Is a retry rate-limiting cooldown needed beyond disabling the button while in-flight? → A: No — disabling the button while the request is in-flight (FR-025) is sufficient.
- Design decision: A notification icon will be added to the app header (between Help icon and user avatar) showing a badge for unread Failed/Partial sync events; clicking navigates to the sync log (FR-027–FR-032).

---

## Assumptions

1. The backend sync log list endpoint and retry endpoint are both already implemented and stable. Frontend consumes them as-is; no backend changes are in scope.
2. Timestamps in API responses are pre-shifted to the user's configured timezone by the backend. Frontend renders them as-is.
3. `rawPayload` and `idempotencyKey` are never returned by the API and must never appear in the UI.
4. Role scoping (rep vs. manager) is enforced server-side; the API already returns the correctly scoped result set. Frontend does not need to implement additional role filtering.
5. Log retention is 90 days rolling. No UI affordance is needed to communicate this limit.
6. The date range picker accepts user-local dates; the frontend converts to UTC before passing to the API.
7. "Partial" status is determined entirely by the backend and returned as a status value in the API response. The frontend renders it as-is — no threshold calculation or status derivation is done client-side.
8. Tier 2 item detail is included in the list response (same payload as Tier 1). No separate per-event API call is needed to render the expanded detail view. The frontend renders Tier 2 content from already-fetched data when the user expands a row.
