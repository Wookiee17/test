# Feature Specification: Pipeline & Forecast Dashboard Tab

**Feature Branch**: `001-pipeline-forecast`  
**Created**: 2026-06-11  
**Status**: Draft  
**Source Branch**: `Amit-training`

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Live Pipeline in Kanban View (Priority: P1)

A sales manager navigates to the Dashboards section and selects the "Pipeline & Forecast" tab. They see their active deals arranged as Kanban cards across pipeline stages, with each card showing deal name, company, amount, and close date. They can drag a deal card to a different stage column to update the deal's stage and probability.

**Why this priority**: The Kanban pipeline view is the primary reason for this tab. Without it, the tab delivers no value.

**Independent Test**: Navigate to Dashboards → Pipeline & Forecast. Deals appear as cards in stage columns. Drag a card from one column to another; the card's stage and probability update immediately.

**Acceptance Scenarios**:

1. **Given** the Pipeline & Forecast tab is selected, **When** the page loads, **Then** deal cards are displayed in columns corresponding to their pipeline stage with name, company, amount, and close date visible.
2. **Given** the Kanban view is active, **When** the user drags a deal card to a different stage column, **Then** the deal's stage updates to the target stage and the probability updates to match the target stage's probability.
3. **Given** no deals exist in local storage and no deals prop is provided, **When** the tab loads, **Then** five sample (seed) deals are displayed to demonstrate the UI.

---

### User Story 2 — Switch to List View and Sort Deals (Priority: P2)

A sales rep prefers a tabular layout over Kanban. They toggle to "List" view, see all deals in a table with sortable columns, and sort by deal amount descending to prioritize largest opportunities.

**Why this priority**: List view is a key alternate view that appeals to data-oriented users. Sorting is essential for prioritization.

**Independent Test**: Click the List view toggle. A table appears with all deals. Click a column header to sort ascending then descending.

**Acceptance Scenarios**:

1. **Given** the Kanban view is active, **When** the user clicks the List view toggle, **Then** deals display as rows in a sortable table.
2. **Given** the List view is active, **When** the user clicks a column header, **Then** deals sort by that column in ascending order; clicking again sorts descending.
3. **Given** the List view is active, **When** the user switches back to Kanban, **Then** the Kanban board re-renders with current deal data.

---

### User Story 3 — Create, Edit, and Delete a Deal (Priority: P2)

A sales rep adds a new opportunity discovered on a call. They click "Add Deal," fill in name, company, rep, amount, stage, and close date, then save. Later they edit the amount after a negotiation, and eventually delete a stale deal.

**Why this priority**: CRUD operations are the mechanism by which the pipeline stays current. Without them, the tab is read-only and loses real-world utility.

**Independent Test**: Add a deal via the modal; it appears on the board. Edit the deal's amount; the KPI card totals update. Delete the deal; it is removed from the board and totals.

**Acceptance Scenarios**:

1. **Given** the user clicks "Add Deal," **When** they complete all required fields and save, **Then** the new deal appears on the board in the selected stage.
2. **Given** an existing deal, **When** the user edits the amount and saves, **Then** the Total Pipeline KPI card updates to reflect the new total.
3. **Given** an existing deal, **When** the user deletes it and confirms, **Then** the deal is removed from the board and no longer appears in any view.
4. **Given** a deal modal is open, **When** the user adds an activity log entry (type, date, text) and saves, **Then** the entry appears in the deal's history modal.

---

### User Story 4 — Manage Pipeline Stages (Priority: P2)

A sales ops manager opens "Manage Stages" to customise the pipeline. They rename a stage, adjust its win probability, add a new custom stage, reorder stages, and delete a redundant stage (migrating its deals to another stage).

**Why this priority**: Stage configuration makes the pipeline reflect the team's actual sales process.

**Independent Test**: Open Manage Stages modal. Rename a stage; Kanban column header updates. Add a new stage; a new column appears. Delete a stage with deals; migration dialog appears; after migration, deals move to the chosen target stage.

**Acceptance Scenarios**:

1. **Given** the Manage Stages modal is open, **When** the user renames a stage and saves, **Then** all Kanban columns, deal cards, and list rows reflect the new name.
2. **Given** the Manage Stages modal is open, **When** the user changes a stage's probability and saves, **Then** all deals currently in that stage have their probability updated.
3. **Given** a new stage is added, **When** the user provides name, probability %, and color, **Then** a new column (Kanban) or filter option (List) becomes available.
4. **Given** a stage has deals assigned to it, **When** the user deletes the stage, **Then** a migration dialog requires the user to select a target stage before deletion proceeds.
5. **Given** the user reorders stages using up/down arrows, **When** saved, **Then** the Kanban column order and chart order reflect the new arrangement.

---

### User Story 5 — Sync Stages from HubSpot CRM (Priority: P3)

A sales ops manager clicks "Sync from HubSpot" to pull the authoritative stage list from the CRM. The local stages are replaced with HubSpot stages, colors and probabilities are inferred automatically, and existing deals are re-mapped to matching stage names.

**Why this priority**: HubSpot sync keeps the tab aligned with the CRM system of record. Useful but not required for core functionality.

**Independent Test**: Click "Sync from HubSpot." A loading spinner appears. On success, stage list updates to match CRM data and a toast confirms the count of stages loaded.

**Acceptance Scenarios**:

1. **Given** the user clicks "Sync from HubSpot," **When** the API responds successfully, **Then** stages are updated with CRM values and a success toast shows the stage count.
2. **Given** the API is unavailable or returns an error, **When** sync is attempted, **Then** stages remain unchanged and an error toast is shown.
3. **Given** sync succeeds, **When** existing deal stages are re-mapped, **Then** deals whose stage name matches a new CRM stage retain their association; unmatched deals retain their original stage name.

---

### User Story 6 — Filter and Search Deals (Priority: P3)

A sales manager wants to see only deals owned by a specific rep closing this quarter. They enter the rep's name in the search box, select the rep from the owner filter dropdown, and apply a close date preset of "this quarter." Only matching deals remain visible.

**Why this priority**: Filtering is a power-user feature that becomes critical as pipeline volume grows.

**Independent Test**: Enter a partial company name in the search field; only matching deals show. Select an owner filter; unowned deals disappear. Set a close date preset; deals outside the date range are hidden.

**Acceptance Scenarios**:

1. **Given** a text query is entered, **When** the search runs, **Then** only deals whose name, company, or rep contains the query (case-insensitive) are shown.
2. **Given** an owner is selected, **When** the filter is applied, **Then** only deals assigned to that owner are visible.
3. **Given** a create or close date preset is selected, **When** the filter is applied, **Then** only deals whose create/close date falls within the preset range are visible.
4. **Given** a custom date range is set, **When** the filter is applied, **Then** deals are filtered to that exact range.
5. **Given** multiple filters are active simultaneously, **When** the board renders, **Then** only deals satisfying all active filter conditions are shown.

---

### User Story 7 — Configure and Monitor KPI Metrics (Priority: P3)

A sales director reviews the four KPI cards: Total Pipeline, Deals in Pipeline, Quota Attainment %, and Win Rate %. They configure the quota target to $1 M for QTD and set the win rate period to "Last Quarter." The cards update immediately.

**Why this priority**: KPI cards surface the most actionable summary metrics for leadership.

**Independent Test**: Change quota target amount and period via the popover; the Quota Attainment % card updates. Change the win rate period; the Win Rate % card updates.

**Acceptance Scenarios**:

1. **Given** the Total Pipeline KPI card, **When** deals change, **Then** the card displays the sum of open deal amounts for non-excluded stages.
2. **Given** the user opens the quota configuration popover and changes the target and period, **When** applied, **Then** the Quota Attainment % card shows the ratio of closed-won deal value to the quota target for the chosen period.
3. **Given** the user opens the win rate configuration popover and selects a period, **When** applied, **Then** the Win Rate % card shows the ratio of won deals to total closed deals within that period.
4. **Given** a stage is excluded from metrics, **When** the Total Pipeline is calculated, **Then** deals in excluded stages do not contribute to the total.

---

### User Story 8 — View Synthetic Data Indicators in All Deals Dashboard (Priority: P3)

A sales analyst is reviewing the All Deals Dashboard and sees a small superscript "¹" next to certain field values. Hovering reveals a tooltip: "Synthetic / calculated value — not from the API." A footnote at the bottom of the table explains the indicator.

**Why this priority**: Transparency about data provenance prevents misinterpretation of calculated vs. live CRM data.

**Independent Test**: Open the All Deals Dashboard. Fields like Probability, Health Score, and Win Rate display "¹" superscripts. A footnote appears at the bottom of the table.

**Acceptance Scenarios**:

1. **Given** the All Deals Dashboard is open, **When** a deal row is rendered, **Then** fields marked as synthetic (`probability`, `healthScore`, `engagementScore`, `lastActivity`, `risk`, `nextAction`, `championStrength`) display a styled "¹" superscript.
2. **Given** a "¹" superscript is rendered, **When** the user hovers over it, **Then** a tooltip reads "Synthetic / calculated value — not from the API."
3. **Given** the deals table is displayed, **When** the page renders, **Then** a footnote row at the bottom of the table reads "¹ Synthetic / calculated value — not sourced from the live API."

---

### Edge Cases

- What happens when all stages are excluded from metrics? Total Pipeline shows $0 and Deals in Pipeline shows 0.
- What if the user tries to delete the last remaining stage? The action is blocked with an error message: "You must keep at least one pipeline stage."
- What if a deal's stage name no longer exists after a rename or HubSpot sync? The deal retains the stale stage label and is visible in the list/board until manually reassigned.
- What if the HubSpot API returns an empty stage list? The local stages remain unchanged and a warning is shown.
- What if localStorage data is corrupted? The component falls back to DEFAULT_STAGES and DEFAULT_DEALS and overwrites the corrupted entry.
- What if a user creates a stage with the same name as an existing stage? The action is blocked with a duplicate-name error.

## Requirements *(mandatory)*

### Functional Requirements

**Navigation**

- **FR-001**: The system MUST render a "Pipeline & Forecast" tab item in the Dashboards sub-menu.
- **FR-002**: Selecting the tab MUST render the pipeline and forecast view, passing the current deals collection as input.

**Views**

- **FR-003**: The tab MUST support two views — Kanban board and List table — toggled via a view-selector control.
- **FR-004**: The Kanban view MUST display one column per pipeline stage, with deal cards showing name, company, amount, close date, and last activity.
- **FR-005**: Deal cards in the Kanban view MUST be draggable between stage columns; dropping a card on a column MUST update the deal's stage and probability to match the target stage.
- **FR-006**: The List view MUST display deals in a sortable table; clicking a column header MUST sort ascending, clicking again MUST sort descending.
- **FR-007**: The tab MUST provide a filter toggle for deal category: All | Open | Won | Lost.

**Deal CRUD**

- **FR-008**: The system MUST allow users to create a new deal via a modal with fields: name, company, representative, amount, stage, create date, close date.
- **FR-009**: The system MUST allow users to edit any existing deal's fields via the same modal.
- **FR-010**: The system MUST allow users to delete a deal after explicit confirmation.
- **FR-011**: Each deal MUST support an activity log with entries of type Call, Email, Meeting, or Note, each with a date and text description.
- **FR-012**: A deal history view MUST display all activity log entries for the selected deal.

**Stage Management**

- **FR-013**: A "Manage Stages" interface MUST allow users to add new stages with a name, probability (0–100%), and color.
- **FR-014**: Existing stage names MUST be inline-renameable; renaming MUST propagate to all deals in that stage.
- **FR-015**: Existing stage probabilities MUST be inline-editable; changes MUST propagate to all deals currently in that stage.
- **FR-016**: Existing stage colors MUST be changeable without affecting deal data.
- **FR-017**: Stages MUST be reorderable; the new order MUST be reflected in the Kanban column sequence and charts.
- **FR-018**: Deleting a stage that has deals assigned MUST trigger a migration dialog requiring the user to select a target stage before deletion completes.
- **FR-019**: Deleting the last remaining stage MUST be blocked with an explanatory error message.
- **FR-020**: Each stage MUST be individually toggleable as excluded from pipeline metric calculations (Total Pipeline and Deals in Pipeline KPI cards).

**HubSpot Sync**

- **FR-021**: A "Sync from HubSpot" action MUST fetch pipeline stages from the CRM and update the local stage list.
- **FR-022**: Fetched stages MUST have colors and probabilities inferred from stage name heuristics when not provided by the CRM.
- **FR-023**: After a sync, existing deals MUST be re-mapped to matching stage names; unmatched deals retain their original stage name.
- **FR-024**: If the CRM is unavailable, the system MUST display an error notification and leave existing data unchanged.
- **FR-025**: On first load with no stages in storage, the system MUST attempt a CRM sync and fall back to 7 default stages if unavailable.

**Filtering & Search**

- **FR-026**: A text search input MUST filter deals in real time by deal name, company name, and representative (case-insensitive, partial match).
- **FR-027**: An owner/rep dropdown MUST filter deals to a single representative.
- **FR-028**: A create date filter MUST support preset ranges and a custom start/end date range.
- **FR-029**: A close date filter MUST support the same preset and custom range options as the create date filter.
- **FR-030**: All active filters MUST be applied simultaneously using AND logic.

**KPI Cards**

- **FR-031**: A "Total Pipeline" card MUST display the sum of amounts for all open deals in non-excluded stages, formatted as currency.
- **FR-032**: A "Deals in Pipeline" card MUST display the count of open deals in non-excluded stages.
- **FR-033**: A "Quota Attainment" card MUST display the percentage of closed-won deal value against a configurable quota target within a configurable time period (month / QTD / YTD / fiscal quarter / custom range).
- **FR-034**: A "Win Rate" card MUST display the percentage of won deals out of total closed deals within a configurable time period (QTD / last quarter / YTD / last year / all time / custom range).
- **FR-035**: KPI card configurations MUST persist across page refreshes.

**Charts**

- **FR-036**: A bar chart MUST display total pipeline value per stage, colored by that stage's color.
- **FR-037**: A pie chart MUST display deal count distribution by stage.

**Data Persistence & Reset**

- **FR-038**: All pipeline stages and deals MUST persist in local storage and survive page refreshes.
- **FR-039**: A "Reset Database" action MUST restore stages and deals to default seeded values after explicit user confirmation.

**All Deals Dashboard — Synthetic Data Indicators**

- **FR-040**: The All Deals Dashboard MUST render a styled superscript "¹" indicator adjacent to any field value that is synthetic (calculated, not live from the API).
- **FR-041**: The synthetic indicator MUST display a tooltip on hover: "Synthetic / calculated value — not from the API."
- **FR-042**: The following fields MUST always be marked synthetic: probability, health score, engagement score, last activity, risk level, next action, and champion strength.
- **FR-043**: The All Deals Dashboard table MUST include a footnote: "¹ Synthetic / calculated value — not sourced from the live API."

### Key Entities

- **Deal**: A sales opportunity. Key attributes: unique ID, name, company, representative, dollar amount, pipeline stage, probability (0–1), create date, close date, activity log.
- **DealActivity**: A logged interaction on a deal. Key attributes: unique ID, type (Call / Email / Meeting / Note), date, text description.
- **PipelineStage**: A named step in the sales funnel. Key attributes: unique ID, name, probability (0–1), color (display only), display order, excluded-from-metrics flag.
- **KPIConfig**: User-configured parameters for quota and win rate calculations. Key attributes: quota target amount, quota period, win rate period, optional custom date ranges.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can navigate to the Pipeline & Forecast tab and see their full deal pipeline within 2 seconds of tab selection.
- **SC-002**: Dragging a deal card between Kanban columns updates the deal's stage and probability without a page reload, with visual confirmation within 300 ms.
- **SC-003**: All deal CRUD operations complete and reflect in the UI without a page reload.
- **SC-004**: Stage management actions (rename, add, delete with migration, reorder) are reflected across the board immediately after confirmation.
- **SC-005**: HubSpot sync completes within 5 seconds and displays a visible success or error notification.
- **SC-006**: Applying any combination of filters returns only deals that satisfy all active filter conditions simultaneously.
- **SC-007**: KPI card values recalculate immediately when filters, stage exclusions, or quota configuration change.
- **SC-008**: All pipeline data (stages, deals, KPI configuration) survives a browser page refresh with no data loss.
- **SC-009**: 100% of synthetic fields in the All Deals Dashboard are marked with the "¹" indicator; no live-API field is incorrectly marked.
- **SC-010**: The feature introduces no regressions in existing Dashboards sub-tabs.

## Assumptions

- The CRM stage API endpoint returns an array of stage objects with at minimum a label or name field, and optionally probability, isActive, and displayOrder.
- The deals prop passed from the parent dashboard may be empty or undefined; the component handles both gracefully by seeding defaults.
- No server-side persistence is required; local browser storage is the sole persistence layer for this feature.
- Closed Won and Closed Lost are terminal stages and are excluded from "open" deal counts and Total Pipeline by default.
- The "Sync from HubSpot" feature is available to all authenticated users with no additional role restriction.
- The dark visual theme matches the existing Dashboards section color palette.
