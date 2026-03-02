# Feature Specification: Handoff Config Tabs & Handoff Rules UI

**Feature Branch**: `1890-handoff-config-tabs`
**Created**: 2026-02-28
**Status**: Draft
**Input**: User description: "Add Handoff feature in /handover — tab switcher (Filters | Handoff Rules | Data Scope | Summary), Handoff Rules tab with same stage-selection UI as Filters, saved state shows read-only view with colored stage badges, GET/PUT handoff config API integration (AD460501/AD460502)."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tab Navigation Between All Sections (Priority: P1)

A role admin navigates to the role configuration page and sees four pill-style tab buttons at the top of the content area: **Filters**, **Handoff Rules**, **Data Scope**, and **Summary**. Clicking each tab switches the displayed content, with the active tab visually highlighted as a filled/active button.

**Why this priority**: Tab navigation is the entry point for all other functionality in this spec. Without it, users cannot access the Handoff Rules section at all.

**Independent Test**: Can be fully tested by clicking each tab button and verifying the correct content panel appears, delivering a working navigation shell.

**Acceptance Scenarios**:

1. **Given** the role config page is open, **When** the user views the top of the content area, **Then** four pill-style tab buttons are visible: Filters, Handoff Rules, Data Scope, Summary
2. **Given** the tab bar is visible, **When** the user clicks "Handoff Rules", **Then** the Handoff Rules content appears and the Handoff Rules tab is highlighted (filled, active state)
3. **Given** the user is on Handoff Rules, **When** they click "Filters", **Then** Filters content appears and Filters becomes the active tab
4. **Given** the page loads for any role, **When** no tab has been previously selected, **Then** the default active tab is Filters

---

### User Story 2 - Configure Handoff Stage Rules (Priority: P1)

A role admin opens the Handoff Rules tab and selects which lead stages, lifecycle stages, and deal stages should trigger a handoff — causing a lead to exit this role's view. They check or uncheck stages using the same checklist UI as the Filters tab, then save the configuration.

**Why this priority**: This is the core feature of the spec — admins must be able to define handoff trigger conditions per role.

**Independent Test**: Can be fully tested by selecting stages, clicking Save, reloading the page, and verifying the saved stages persist in the summary view.

**Acceptance Scenarios**:

1. **Given** the Handoff Rules tab is open, **When** the tab loads, **Then** stage-selection checkboxes are shown for Lead Stages, Contact Lifecycle, and Deal Pipelines — using the same card layout as the Filters tab
2. **Given** the user has not changed any selection, **When** viewing the tab, **Then** the Save button is NOT visible
3. **Given** the user checks or unchecks any stage, **When** any checkbox is toggled, **Then** a Save button appears
4. **Given** the user has made changes and clicks Save, **When** the save completes successfully, **Then** the UI transitions to the read-only summary view showing saved stages as colored badge tags
5. **Given** an existing handoff config is already saved, **When** the Handoff Rules tab loads, **Then** the read-only summary view is displayed (not the checkbox editor)

---

### User Story 3 - Read-Only Handoff Summary View (Priority: P2)

After saving, the Handoff Rules tab shows a styled card titled "Handoff Configuration" with a description of what handoff means for this role, and labeled rows (Lead Stage, Contact Lifecycle, Deal Stage) where each selected stage appears as a colored badge tag.

**Why this priority**: The summary view is the primary day-to-day state of the Handoff Rules tab for admins who have already configured their rules.

**Independent Test**: Can be fully tested by loading a role that has an existing handoff config and verifying the badge display without needing to save anything.

**Acceptance Scenarios**:

1. **Given** a handoff config exists, **When** the Handoff Rules tab loads, **Then** a card shows the "Handoff Configuration" header with an arrow icon and a role-contextual description
2. **Given** the summary view is shown, **When** lead stage IDs are configured, **Then** a row "Lead Stage →" shows each selected stage name as a colored badge (yellow/amber tones)
3. **Given** the summary view is shown, **When** lifecycle stage IDs are configured, **Then** a row "Contact Lifecycle →" shows each selected stage as a colored badge (teal/green tones)
4. **Given** the summary view is shown, **When** deal stage IDs are configured, **Then** a row "Deal Stage →" shows each selected stage as a badge
5. **Given** the summary view is shown, **When** a stage type has no selections, **Then** that row is omitted
6. **Given** the summary view is shown, **When** the admin wants to edit the config, **Then** an affordance (button or icon) is available to switch back to the checkbox editor
7. **Given** the summary view is shown, **When** an "ENTITY RELATIONSHIPS" section is present below the card, **Then** it shows the relationships: Account → Contact (1:N), Account → Deal (1:N), Contact → Deal (N:N)

---

### User Story 4 - API Integration for Handoff Config (Priority: P1)

The Handoff Rules tab fetches the saved handoff configuration on load and persists changes on save, using the correct dedicated endpoints.

**Why this priority**: Without correct API integration, the feature has no real persistence and is non-functional.

**Independent Test**: Can be fully tested by observing network traffic and verifying data fidelity across page reloads.

**Acceptance Scenarios**:

1. **Given** the Handoff Rules tab mounts, **When** a valid role is selected, **Then** the system fetches the handoff config for that role
2. **Given** the fetch completes, **When** the response includes leadStageIds, lifecycleStageIds, and dealStageIds, **Then** the UI reflects these (in summary badges or pre-checked checkboxes)
3. **Given** the user saves, **When** Save is clicked, **Then** the system sends the updated arrays of lead, lifecycle, and deal stage IDs to the handoff update endpoint
4. **Given** the save succeeds, **When** the response returns, **Then** the UI switches to the read-only summary view
5. **Given** the save fails, **When** an error is returned, **Then** the user sees a visible error message and remains in the edit state with their selections intact

---

### User Story 5 - Filters Tab API Verification (Priority: P2)

The Filters tab uses its own dedicated endpoints for creating, updating, and deleting filter presets — never the handoff config endpoints.

**Why this priority**: Separation of concerns between filter presets and handoff rules prevents data corruption.

**Independent Test**: Can be verified by checking that filter save operations call filter endpoints and handoff save operations call handoff endpoints — no cross-contamination.

**Acceptance Scenarios**:

1. **Given** the Filters tab is active, **When** a filter is saved, **Then** the filter update/create endpoint is called — not the handoff endpoint
2. **Given** the Handoff Rules tab is active, **When** the handoff config is saved, **Then** the handoff update endpoint is called — not any filter endpoint

---

### Edge Cases

- When the handoff config API returns no data (role has no prior config), the checkbox editor is shown with all stages unchecked so the admin can immediately configure handoff rules. *(Resolved)*
- Stage IDs in the saved config that no longer exist in the available stages list are silently ignored — only stages present in the current available list are rendered in the summary view or pre-checked in the editor. *(Resolved)*
- What happens when the save request fails mid-flight — are the checkbox selections preserved so the user does not lose their work?
- An empty handoff config (zero stage IDs across all types) is a valid persisted state; saving with zero stages is permitted but MUST display a non-blocking warning: "No stages selected — leads will never be handed off from this role." *(Resolved)*
- If the handoff config GET request fails (API error or network timeout), an inline error message with a Retry button is shown in place of the content; the empty checkbox editor is NOT shown to prevent accidental overwrite of existing config. *(Resolved)*
- When the user switches tabs with unsaved changes in the Handoff Rules checkbox editor, unsaved selections are silently discarded — no confirmation dialog is shown. *(Resolved)*

---

## Clarifications

### Session 2026-02-28

- Q: What happens when the handoff config API returns no data (role has no prior config)? → A: Show the checkbox editor with all stages unchecked (admin can immediately start selecting).
- Q: What happens when the user switches tabs with unsaved changes in the Handoff Rules editor? → A: Silently discard unsaved selections; no confirmation dialog or auto-save.
- Q: What happens when the GET request to load the handoff config fails (API down, network error)? → A: Show an inline error message in place of the content with a Retry button; do not fall back to an empty editor.
- Q: What happens when a saved stage ID no longer exists in the available stages list? → A: Silently ignore the stale ID — only render stages present in the current available list.
- Q: What happens when all stages are deselected and saved (zero stage IDs)? → A: Allow saving but show a non-blocking warning: "No stages selected — leads will never be handed off from this role."

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The role config content area MUST display four tab buttons at the top: Filters, Handoff Rules, Data Scope, Summary
- **FR-002**: Tab buttons MUST use a pill/toggle-switch visual style, with the active tab distinctly filled and the inactive tabs appearing as outlined or ghost buttons
- **FR-003**: Clicking any tab MUST switch the displayed content to that tab's panel without a full page reload; any unsaved changes in the Handoff Rules editor are silently discarded on tab switch
- **FR-004**: The default active tab on page load MUST be Filters
- **FR-005**: The Handoff Rules tab MUST display stage-selection checkboxes for Lead Stages, Contact Lifecycle, and Deal Pipelines, using the same card layout as the Filters tab
- **FR-006**: The Handoff Rules tab MUST fetch the handoff configuration for the selected role on mount; if no config exists, the checkbox editor MUST be displayed with all stages unchecked
- **FR-007**: The Handoff Rules tab MUST display a loading skeleton while the handoff config is being fetched
- **FR-008**: A Save button MUST appear in the Handoff Rules tab only when the user has made unsaved changes to the stage selections
- **FR-009**: Clicking Save MUST send the updated leadStageIds, lifecycleStageIds, and dealStageIds to the handoff config update endpoint
- **FR-010**: After a successful save, the Handoff Rules tab MUST transition to the read-only summary view
- **FR-011**: The read-only summary view MUST show a card with: an arrow icon, a "Handoff Configuration" title, a description sentence about the role's handoff behavior, a "WHEN THESE CONDITIONS ARE MET, THE LEAD EXITS THIS ROLE'S VIEW" subtitle, and rows per stage type with stage names as colored badges
- **FR-012**: The read-only summary view MUST only show rows for stage types that have at least one stage selected
- **FR-013**: An Entity Relationships section MUST be displayed below the Handoff Configuration card, showing: Account → Contact (1:N), Account → Deal (1:N), Contact → Deal (N:N)
- **FR-014**: An edit affordance MUST be available in the read-only view to return to the checkbox editor
- **FR-015**: The Filters tab MUST continue to function using its own dedicated endpoints and MUST NOT call handoff config endpoints
- **FR-016**: Save errors in the Handoff Rules tab MUST surface a visible error notification and preserve the user's current selections
- **FR-017**: If the handoff config GET request fails, the Handoff Rules tab MUST show an inline error state with a Retry button; it MUST NOT fall back to the empty checkbox editor
- **FR-018**: Stage IDs saved in the handoff config that no longer exist in the current available stages list MUST be silently ignored when rendering both the summary badges and the checkbox editor
- **FR-019**: Saving a handoff config with zero stage IDs selected MUST be permitted; the system MUST display a non-blocking warning message stating that no stages are configured to trigger a handoff

### Key Entities

- **HandoffConfig**: Defines which stage transitions trigger a lead handoff for a given role. Contains arrays of lead stage IDs, lifecycle stage IDs, and deal stage IDs. One config per role.
- **RoleFilter**: A named preset (e.g., "Default", "Qualified") that defines which leads are visible in this role's view. Multiple filters can exist per role. Managed separately from HandoffConfig.
- **StageItem**: Represents a single stage (lead, lifecycle, or deal) with an ID, label, display order, and optional CRM identifier.
- **DealStageGroup**: A group of deal stages belonging to a specific pipeline, used for grouping stage selections by pipeline in both Filters and Handoff Rules tabs.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can navigate between all four tabs with a single click, with instantaneous content switching (no visible loading delay for tab navigation itself)
- **SC-002**: Admins can configure and save handoff stage rules in under 60 seconds from opening the Handoff Rules tab
- **SC-003**: The saved handoff configuration accurately reflects the selected stages when the page is reloaded — 100% data fidelity between UI state and persisted config
- **SC-004**: The read-only summary view is displayed within 1 second of a successful save completing
- **SC-005**: Stage selection in the Handoff Rules tab is visually consistent with stage selection in the Filters tab — the same interaction model applies to both
- **SC-006**: No handoff config API calls are triggered when operating exclusively within the Filters tab, and no filter API calls are triggered when operating in the Handoff Rules tab
- **SC-007**: The feature handles both the empty state (no prior config) and the pre-configured state correctly with no errors

---

## Assumptions

- Tab navigation state is local UI state and does not need to be persisted to the URL or server
- The Entity Relationships section (Account → Contact 1:N, Account → Deal 1:N, Contact → Deal N:N) is static display data, not fetched from an API
- Colored badges in the read-only view use warm/amber tones for Lead Stages and cool/teal tones for lifecycle stages, consistent with the reference design
- The handoff config API response (AD460501) provides the full list of available stages (leadStages, lifecycleStages, dealStages arrays), so no additional endpoint is needed to populate the checkbox editor
- An edit affordance to return from read-only view to the checkbox editor can be a simple Edit button in the card header
- The Filters tab APIs (AD460503 GET, AD460505/AD460506 POST/PUT, AD460507 DELETE) are already correctly implemented; this spec confirms existing behavior but does not change it
- The Data Scope and Summary tabs already have their content components; this spec wires them into the tab navigation without changing their content
