# Feature Specification: Email Templates
 
**Feature Branch**: `002-email-templates`  
**Created**: 2025-12-16  
**Status**: Draft  
**Input**: User description: "Email Templates: backend-driven sidebar item navigates to /email-templates; three-pane view like DM Templates with list/detail/add/edit/delete; supports email types dropdown from /ETT2B3C4 and citations list in create/edit form"
 
## User Scenarios & Testing *(mandatory)*
 
### User Story 1 - Browse and view Email Templates (Priority: P1)
 
As a user, I can open the **Email Templates** feature from the left sidebar and browse a list of templates. When I select a template, I can view its details in the details pane.
 
**Why this priority**: This is the minimum viable flow to make templates discoverable and usable.
 
**Independent Test**: Navigate to `/email-templates`, confirm list loads, click a template, confirm details render without leaving the page.
 
**Acceptance Scenarios**:
 
1. **Given** the backend returns a sidebar menu item named "Email Templates", **When** I click it, **Then** I am routed to `/email-templates` and see a three-pane layout (nav, list, details).
2. **Given** the Email Templates list is loaded, **When** I click an email template row, **Then** its Name, Email Type, Subject, Template body, and Citations are shown in the details pane.
 
---
 
### User Story 2 - Create an Email Template (Priority: P2)
 
As a user, I can create a new email template by clicking the add icon and filling out a form.
 
**Why this priority**: Enables users to author templates needed by the business.
 
**Independent Test**: From `/email-templates`, click add, fill all fields including multiple citations, save, verify the template appears in list and can be opened.
 
**Acceptance Scenarios**:
 
1. **Given** I am on `/email-templates`, **When** I click the add icon, **Then** I see a create form in the details pane.
2. **Given** the create form is open, **When** I open the Email Type dropdown, **Then** the options are populated from the Email Template Types API.
3. **Given** I have entered citation URLs and clicked the plus icon for each, **When** I submit, **Then** the system sends the citations as a single comma-separated string.
 
---
 
### User Story 3 - Edit and delete Email Templates (Priority: P3)
 
As a user, I can edit or delete an email template when the backend indicates I have permission to do so.
 
**Why this priority**: Allows template lifecycle management while respecting permissions.
 
**Independent Test**: Verify edit/delete icons appear only when `CanEdit/CanDelete` are true; edit updates reflect in view; delete removes from list after confirmation.
 
**Acceptance Scenarios**:
 
1. **Given** a template has `CanEdit = true`, **When** I see it in the list, **Then** an edit icon is available for that template.
2. **Given** a template has `CanDelete = true`, **When** I click its delete icon, **Then** I see a confirmation modal and the template is deleted only after confirming.
3. **Given** a template has `CanEdit = false` (or `CanDelete = false`), **When** I view it in the list, **Then** the corresponding icon is not shown (or is disabled).
 
### Edge Cases
 
- If Email Template Types fail to load, the Email Type dropdown shows an error state and the user cannot submit until resolved.
- If the Email Templates list API fails and cached data exists, the system shows cached templates with a non-blocking error indicator.
- If the user enters an invalid citation URL (not starting with http:// or https://), the plus action rejects it and shows an inline validation message.
- If the user tries to add the same citation URL twice, the system prevents duplicates (or deduplicates before submit).
- If an edit/delete API call fails, the UI does not lose the currently displayed template; it shows an error and allows retry.
- If the user submits citations, the system trims each URL and joins them with "," (no spaces) before sending to the backend.

## Clarifications

### Session 2025-12-16
 
- Q: Cache freshness (Email Templates + Email Types) → A: Cache TTL 30 minutes
- Q: Citations formatting sent to backend → A: Trim each URL then join with "," (no spaces)
- Q: Citations validation rule → A: Only accept URLs starting with http:// or https://
- Q: Edit/Delete permissions behavior → A: Show edit/delete icons disabled with a "No permission" tooltip when CanEdit/CanDelete is false
- Q: Default sorting for Email Templates list → A: Sort by Name (A–Z)
 
## Requirements *(mandatory)*
 
### Functional Requirements
 
- **FR-001**: The system MUST render a backend-driven left sidebar menu item "Email Templates" and route to `/email-templates` on click.
- **FR-002**: The system MUST display a three-pane layout (nav, list, details) consistent with the existing DM Templates experience.
- **FR-003**: The system MUST fetch and display a list of Email Templates from the Email Templates list API.
- **FR-003a**: The Email Templates list MUST be sorted by template Name (A–Z) by default.
- **FR-004**: The system MUST show template details in the details pane when a template is selected.
- **FR-005**: The system MUST display edit and delete actions per template based on `CanEdit` and `CanDelete` flags; when not permitted, actions MUST be shown disabled with a "No permission" affordance.
- **FR-006**: The system MUST support creating a template with fields: Name, Email Type, Subject, Template, Citations.
- **FR-007**: The Email Type dropdown MUST be populated from the Email Template Types API.
- **FR-008**: The Citations control MUST allow users to add multiple URLs and MUST submit them as comma-separated values by trimming each URL and joining with "," (no spaces).
- **FR-009**: The system MUST support editing an existing template.
- **FR-010**: The system MUST support deleting a template with a confirmation modal.
 
### Non-Functional Requirements
 
- **NFR-001**: The UI MUST support dark/light themes using existing design tokens and match DM Templates styling patterns.
- **NFR-002**: The system MUST implement resilient error handling for all API interactions (no blank panes on failure when prior data exists) and MUST use cache-first reads with a 30-minute TTL for Email Templates and Email Template Types.
- **NFR-003**: The feature MUST be accessible (keyboard navigable list, focus-visible controls, readable contrast in both themes).
 
### Key Entities *(include if feature involves data)*
 
- **EmailTemplateType**: Represents an email template category/type shown in the dropdown (Id, Name, ShowSequence, IsActive, CreatedDate, ModifiedDate).
- **EmailTemplate**: Represents a user-managed template (Id, Name, EmailTypeId, Subject, Template, Citations, CanEdit, CanDelete, CreatedDate, ModifiedDate, IsActive).
 
## Success Criteria *(mandatory)*
 
### Measurable Outcomes
 
- **SC-001**: A user can navigate to `/email-templates` from the sidebar and see the list within 2 seconds on a warm load.
- **SC-002**: 100% of templates with `CanEdit/CanDelete` false do not expose edit/delete actions.
- **SC-003**: Users can create a template including 3+ citations and see it in the list without a hard refresh.
- **SC-004**: When the list API fails but cached data exists, the UI still displays the last known templates and communicates the failure state.
