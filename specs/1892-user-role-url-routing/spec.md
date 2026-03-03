# Feature Specification: Role URL State Sync

**Feature Branch**: `1892-user-role-url-routing`  
**Created**: March 3, 2026  
**Status**: Draft  
**Input**: User description: "For role and user page id not coming in url for the selected one"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Preserve selected role in URL (Priority: P1)

Sales managers viewing the Roles page can copy/bookmark/share a link that re-opens the same role detail pane because the role id is encoded in the URL search params when they select it.

**Why this priority**: Without deep links, managers repeatedly search for the same role, slowing reviews and creating support issues.

**Independent Test**: Manually navigate to Roles page, select a role, refresh or open copied URL in new tab, and confirm the same role detail auto-loads without additional clicks.

**Acceptance Scenarios**:

1. **Given** I am on the Roles page with no role selected, **When** I click a role entry, **Then** the browser URL updates with `roleId=<selected>` and the detail panel shows that role.
2. **Given** a URL containing `roleId=<existing>`, **When** I load the Roles page, **Then** the matching role is auto-selected and scrolled into view if necessary.

---

### User Story 2 - Persist pipeline context per role (Priority: P2)

Implementation specialists reviewing role-to-pipeline mappings can refresh or share the Role detail view and land on the same pipeline tab because `pipelineId` persists in the query string whenever they switch pipelines for the selected role.

**Why this priority**: Pipeline-stage configuration is the most common editing step; losing context increases risk of editing the wrong pipeline.

**Independent Test**: Select role, pick a pipeline from dropdown, refresh page, and validate pipeline selection persists via URL.

**Acceptance Scenarios**:

1. **Given** a selected role and visible pipeline dropdown, **When** I pick a pipeline, **Then** `pipelineId` appears in the URL and the config form shows that pipeline.
2. **Given** a URL with both `roleId` and `pipelineId`, **When** I open the Roles page, **Then** the app fetches that pipeline configuration without additional clicks.

---

### User Story 3 - Include deal handoff context (Priority: P3)

Support staff investigating specific deal escalations can share URLs that include `dealId`, ensuring the details panel opens with the connected deal context (if provided) so the recipient sees the exact handoff in question.

**Why this priority**: Deal-specific troubleshooting is less frequent but critical for incident resolution and audit trails.

**Independent Test**: Append `dealId=<value>` to an existing URL with role/pipeline, load the page, and confirm UI displays the referenced deal context (or gracefully ignores if invalid).

**Acceptance Scenarios**:

1. **Given** I have a selected role and pipeline, **When** I open a related deal record from the Roles module, **Then** the resulting URL includes `dealId`.
2. **Given** a URL containing `dealId` that no longer maps to a valid deal, **When** I load the page, **Then** the UI surfaces a neutral warning and continues to show the role without blocking workflow.

---

### Edge Cases

- What happens when the URL references a role that the authenticated user no longer has access to? System should clear invalid params and show an unobtrusive notice.
- How does system handle unknown pipeline IDs (e.g., deleted pipeline) present in the URL? Default to first available pipeline for the selected role and update the URL accordingly.
- When the query string exceeds allowed length due to future params, ensure updates debounce and only push minimal required params (`roleId`, `pipelineId`, `dealId`, `search`, `filter`, `department`).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST synchronize `roleId` in the URL search params whenever a role row is selected from the Roles list.
- **FR-002**: System MUST read `roleId` from the URL on initial load and auto-select the matching role, focusing its list row and loading details.
- **FR-003**: System MUST synchronize `pipelineId` in the URL search params whenever the pipeline dropdown changes for the currently selected role.
- **FR-004**: System MUST read `pipelineId` from the URL on load; if valid for the selected role, immediately fetch and display that pipeline configuration.
- **FR-005**: System MUST synchronize optional `dealId` in the URL whenever contextual navigation (e.g., from Deal view) specifies it, and respect it during load to display related handoff info.
- **FR-006**: System MUST debounce URL updates to avoid excessive history entries, replacing history entries instead of pushing new ones for intra-page state changes.
- **FR-007**: System MUST gracefully handle invalid or missing params by clearing them from the URL to maintain shareable links that reflect real state.
- **FR-008**: Users MUST be able to clear selection; when no role is selected, the URL MUST omit `roleId`, `pipelineId`, and `dealId`.
- **FR-009**: System MUST emit tracking events whenever URL-driven selections occur so analytics maintain parity between click-based and deep-linked sessions.

### Key Entities *(include if feature involves data)*

- **RoleUrlState**: Projection of `roleId`, `pipelineId`, `dealId`, `search`, `filter`, and `department` parameters stored in the URL query string. Drives selection + detail context.
- **RoleDetailContext**: Combines `RoleUrlState` with fetched role metadata and stage configurations to render the detail pane.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of refreshes while a role is selected reopen with the same role and pipeline without additional clicks (validated via analytics events).
- **SC-002**: Support tickets related to “Roles page loses my selection” decrease by 80% within one month of release.
- **SC-003**: Copying and opening a Roles page URL reproduces the same role/pipeline context in under 2 seconds on broadband connections.
- **SC-004**: At least 70% of shared Roles URLs (detected via tracking) include both `roleId` and `pipelineId`, demonstrating that users can reliably deep link.
