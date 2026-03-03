# Feature Specification: Role Configuration UI Redesign

**Feature Branch**: `001-role-config-redesign`
**Created**: 2026-02-26
**Status**: Draft
**Input**: Complete redesign of the /handover route with a grouped sidebar (IC vs Manager), 4-tab content area (Filters, Handoff Rules, Data Scope, Summary), hardcoded data for Lead Stages, Contact Lifecycle, Entity Relationships, and Data Scope with localStorage persistence.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse and Select Roles by Category (Priority: P1)

As a sales operations administrator, I want to see all configurable roles organized by type (Individual Contributors vs Managers) in a sidebar so I can quickly find and select the role I want to configure.

**Why this priority**: The sidebar is the entry point to the entire configuration experience. Without role selection, no other feature is accessible.

**Independent Test**: Can be fully tested by navigating to the /handover route and verifying the sidebar renders grouped roles with colored indicators and count badges. Clicking a role should highlight it and display its name in the header.

**Acceptance Scenarios**:

1. **Given** the user navigates to /handover, **When** the page loads, **Then** roles are displayed in two groups: "Individual Contributors" (e.g., SDR, Account Executive) and "Managers" (e.g., SDR Manager, AE Manager) with colored dot indicators and count badges.
2. **Given** the sidebar is displayed, **When** the user clicks a role, **Then** that role is highlighted with a left accent bar and the header updates to show "{RoleName} Configuration" with a role type badge (Individual Contributor or Manager).
3. **Given** no role is selected, **When** the page loads for the first time, **Then** the first available role is auto-selected.

---

### User Story 2 - Configure Filters for a Role (Priority: P1)

As a sales operations administrator, I want to select which Lead Stages and Contact Lifecycle stages are visible to a specific role, and optionally apply filter presets, so I can control what data each role sees in the CRM.

**Why this priority**: Filters are the primary configuration mechanism that determines what data each role can access. This is the core value of the redesign.

**Independent Test**: Can be tested by selecting a role, navigating to the Filters tab, checking/unchecking Lead Stages and Contact Lifecycle checkboxes, applying a preset, and verifying selections are reflected in the UI with correct counters.

**Acceptance Scenarios**:

1. **Given** a role is selected, **When** the user navigates to the Filters tab, **Then** they see Lead Stages (6 items) and Contact Lifecycle (7 items) as checkbox lists with colored dot indicators and a counter showing selected/total.
2. **Given** the Filters tab is active, **When** the user checks a Lead Stage checkbox, **Then** the counter updates and the selection is tracked in the form state.
3. **Given** the Filters tab is active, **When** the user clicks a preset button (e.g., "Qualified"), **Then** the Lead Stage and Lifecycle checkboxes update to match the preset configuration.
4. **Given** the role is SDR, **When** the user views the Deal Pipelines section, **Then** a message indicates "No pipeline access" since SDRs do not interact with deal pipelines.

---

### User Story 3 - View Handoff Rules for a Role (Priority: P2)

As a sales operations administrator, I want to see the handoff configuration for a role — the conditions under which a lead exits the role's view and transitions to the next role — so I understand the handoff workflow.

**Why this priority**: Handoff rules define the transition boundaries between roles and are critical for understanding the sales pipeline flow, but are currently read-only display.

**Independent Test**: Can be tested by selecting a role, navigating to the Handoff Rules tab, and verifying the handoff conditions and entity relationships are displayed correctly.

**Acceptance Scenarios**:

1. **Given** a role is selected, **When** the user navigates to the Handoff Rules tab, **Then** they see a Handoff Configuration card with a description of when handoff occurs, and condition badges showing which stages trigger handoff.
2. **Given** the Handoff Rules tab is active, **When** viewing SDR, **Then** handoff conditions show Lead Stage → "Opportunity Created" and Contact Lifecycle → "Opportunity", "Customer".
3. **Given** the Handoff Rules tab is active, **When** scrolling below the handoff card, **Then** Entity Relationships are displayed (Account → Contact 1:N, Account → Deal 1:N, Contact → Deal N:N).

---

### User Story 4 - View Data Scope for a Role (Priority: P2)

As a sales operations administrator, I want to see what data scope, default views, and CRM properties are visible to each role so I understand the role's data access boundaries.

**Why this priority**: Data scope defines the query filter and views that constrain what records each role sees, complementing the filters configuration.

**Independent Test**: Can be tested by selecting a role, navigating to the Data Scope tab, and verifying the query filter, default views, and visible CRM properties are displayed.

**Acceptance Scenarios**:

1. **Given** a role is selected, **When** the user navigates to the Data Scope tab, **Then** they see a query filter (e.g., `WHERE owner_id = {current_user_id}`), a list of default views, and visible CRM property labels.
2. **Given** the SDR role is selected, **When** viewing the Data Scope tab, **Then** the default views show "My Leads", "Meeting Scheduled", and "Unqualified" with the visible properties showing "CONTACT LIFECYCLE" and "LEAD STAGE".

---

### User Story 5 - Review Configuration Summary (Priority: P3)

As a sales operations administrator, I want to see a summary overview of a role's complete configuration — filter counts, active filters, and handoff rules — in a single view so I can quickly review before saving.

**Why this priority**: The summary provides a consolidated review of all configuration tabs, reducing errors before saving.

**Independent Test**: Can be tested by selecting a role with some filters configured, navigating to the Summary tab, and verifying all sections render with correct counts and data.

**Acceptance Scenarios**:

1. **Given** a role is selected, **When** the user navigates to the Summary tab, **Then** they see a Configuration Overview with 4 count cards: Lead Stages, Lifecycle Stages, Active Pipelines, and Deal Stages.
2. **Given** filters have been configured for a role, **When** viewing the Summary tab, **Then** the Active Filters section shows which Lead Stages and Contact Lifecycle stages are currently selected (or "None selected" if empty).
3. **Given** the Summary tab is active, **When** the role has handoff conditions, **Then** the Handoff Rules section displays the conditions with colored badges.

---

### User Story 6 - Save and Reset Configuration (Priority: P1)

As a sales operations administrator, I want to save my configuration changes so they persist across page refreshes, and reset changes if I want to revert to the last saved state.

**Why this priority**: Without save/reset, all configuration work is lost on navigation. This is essential for the feature to be usable.

**Independent Test**: Can be tested by making filter changes, clicking Save, refreshing the page, and verifying selections persist. Then making new changes and clicking Reset to verify reversion.

**Acceptance Scenarios**:

1. **Given** the user has modified filter selections, **When** they click "Save Configuration", **Then** a success toast appears and the configuration is persisted.
2. **Given** the user has saved configuration, **When** they refresh the page and reselect the same role, **Then** the previously saved selections are restored.
3. **Given** the user has unsaved changes, **When** they click "Reset", **Then** a toast appears and selections revert to the last saved state.

---

### Edge Cases

- What happens when no roles are returned from the API? The sidebar shows an empty state and the main area shows "No role selected".
- What happens when a role name doesn't match any known type (IC/Manager)? The role defaults to "Individual Contributor" classification.
- What happens when localStorage is full or unavailable? Configuration changes persist only for the current session (in-memory fallback).
- What happens when the user switches roles without saving? Unsaved changes to the previous role are silently discarded; the new role loads from its saved state.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display roles grouped into "Individual Contributors" and "Managers" sections in a sidebar with colored dot indicators and count badges.
- **FR-002**: System MUST highlight the selected role with a visual accent and display the role name and type badge in the header.
- **FR-003**: System MUST provide a 4-tab navigation with Filters, Handoff Rules, Data Scope, and Summary tabs using a filled-pill active indicator style.
- **FR-004**: The Filters tab MUST display Lead Stages (6 stages) and Contact Lifecycle (7 stages) as checkbox lists with colored dots and a selected/total counter.
- **FR-005**: The Filters tab MUST support filter presets (Default, Qualified) that pre-populate checkbox selections when applied.
- **FR-006**: The Filters tab MUST display a Deal Pipelines section showing pipeline access status for the selected role.
- **FR-007**: The Handoff Rules tab MUST display a handoff configuration card with a description and condition badges showing which stages trigger handoff.
- **FR-008**: The Handoff Rules tab MUST display entity relationships (Account → Contact, Account → Deal, Contact → Deal) with cardinality labels.
- **FR-009**: The Data Scope tab MUST display a query filter, default views, and visible CRM properties for the selected role.
- **FR-010**: The Summary tab MUST display configuration overview counts, active filter selections, and a condensed handoff rules summary.
- **FR-011**: System MUST persist configuration selections to local storage, keyed by role identifier, so they survive page refreshes.
- **FR-012**: System MUST provide a "Save Configuration" button that persists the current state and a "Reset" button that reverts to the last saved state.
- **FR-013**: System MUST auto-select the first available role when the page loads and no role is previously selected.
- **FR-014**: System MUST support both dark and light display modes using the existing application theming system.

### Key Entities

- **Role**: Represents a sales team position (e.g., SDR, Account Executive). Classified as either Individual Contributor or Manager. Has a name, identifier, and associated configuration count.
- **Lead Stage**: A stage in the lead qualification pipeline (e.g., New, Contacted, Engaged, Qualified, Opportunity Created, Disqualified). Has a name, display color, and sort order.
- **Contact Lifecycle Stage**: A stage in the contact lifecycle journey (e.g., Subscriber, Lead, MQL, SQL, Opportunity, Customer, Evangelist). Has a name, display color, and sort order.
- **Handoff Condition**: A rule that defines when a lead exits a role's view. Composed of a condition type (Lead Stage or Contact Lifecycle) and one or more trigger stage identifiers.
- **Entity Relationship**: A data model relationship between CRM entities (Account, Contact, Deal) with cardinality (1:N or N:N).
- **Data Scope Configuration**: Defines the query filter, default views, and visible CRM properties for a role's data access boundaries.
- **Filter Preset**: A named set of pre-configured Lead Stage and Lifecycle Stage selections that can be applied as a batch.

### Assumptions

- Role names returned from the existing roles API are sufficient to classify roles into IC vs Manager categories using a name-based mapping.
- Lead Stages, Contact Lifecycle stages, Handoff Rules, Entity Relationships, and Data Scope configurations are hardcoded for initial release; APIs will be provided later.
- localStorage is the appropriate interim persistence mechanism until backend APIs are available for saving role configurations.
- The existing pipeline and stage APIs continue to be used for Deal Pipeline data.
- Role count badges reflect the number of existing pipeline configurations for that role.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can navigate to the /handover route and see roles organized by type within 2 seconds of page load.
- **SC-002**: Users can switch between all 4 tabs (Filters, Handoff Rules, Data Scope, Summary) and view correct content for any selected role.
- **SC-003**: Filter selections (Lead Stages and Contact Lifecycle checkboxes) persist across page refreshes after saving.
- **SC-004**: The Summary tab accurately reflects the current state of all filter selections and handoff conditions.
- **SC-005**: The interface renders correctly in both dark and light display modes with no text readability or contrast issues.
- **SC-006**: All role types (SDR, Account Executive, SDR Manager, AE Manager) display correctly with appropriate grouping and type badges.
