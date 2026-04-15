# Feature Specification: Add appVersion to Org Chart API Calls

**Feature Branch**: `001-orgchart-appversion`
**Created**: 2026-04-15
**Status**: Draft
**Input**: User description: "Add appVersion query parameter to POST /3F53259B (AddContactToMyOrgChart) and DELETE /D1237EC4 (RemoveContactFromMyOrgChart) API calls. Currently neither endpoint includes the appVersion param in the URL. Other endpoints in the project already use getAppVersionParam() from @/lib/utils. There are 5 call sites: OrgChart.tsx (handleAddToMyOrgChart at line 1277, modal add at line 2293, handleDeleteFromMyOrgChart at line 1333), ContactTabularView.tsx (line 1235), and VisualOrgChart.tsx (drag-drop at line 1665). All 5 need &appVersion=... appended to their fetch URLs."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add Person to My Org Chart (Priority: P1)

A user adds a person to their personal org chart from any entry point (default org chart view, contact detail page, or drag-and-drop). The API call must include the current app version so the backend can track which client version initiated the action.

**Why this priority**: This is the primary write action for org chart management. The backend uses appVersion for telemetry and debugging — missing it creates an observability gap across all add flows.

**Independent Test**: Open the default org chart, click "Add to My Org Chart" on any person, inspect the browser Network tab for the `3F53259B` request — verify the URL contains `appVersion=<version>`.

**Acceptance Scenarios**:

1. **Given** a user clicks "Add to My Org Chart" on a person in the default org chart view, **When** the API request fires, **Then** the URL for `3F53259B` includes `&appVersion=<current-version>`.
2. **Given** a user clicks "Add to My Org Chart" from a contact detail page, **When** the API request fires, **Then** the URL for `3F53259B` includes `&appVersion=<current-version>`.
3. **Given** a user drags a contact onto the org chart canvas in "My" view, **When** the API request fires, **Then** the URL for `3F53259B` includes `&appVersion=<current-version>`.
4. **Given** a user adds a new person via the add-person modal in "My" org chart view, **When** the API request fires, **Then** the URL for `3F53259B` includes `&appVersion=<current-version>`.

---

### User Story 2 - Remove Person from My Org Chart (Priority: P1)

A user removes a person from their personal org chart. The DELETE API call must include the current app version, consistent with the add flow and all other endpoints in the project.

**Why this priority**: Same observability requirement as the add flow. The remove action is equally critical and currently inconsistent with other endpoints.

**Independent Test**: Open My Org Chart, remove a person, inspect the browser Network tab for the `D1237EC4` request — verify the URL contains `appVersion=<version>`.

**Acceptance Scenarios**:

1. **Given** a user clicks "Remove from My Org Chart" on a person, **When** the API request fires, **Then** the URL for `D1237EC4` includes `&appVersion=<current-version>`.
2. **Given** the remove action succeeds, **When** the response is received, **Then** the person is removed from the chart and the user sees a success message (no regression in existing behavior).

---

### Edge Cases

- What happens if the app version string is empty? The query string should still be valid with no malformed parameters.
- What if the version value contains special characters? It must be URL-encoded to prevent malformed URLs.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST include the `appVersion` query parameter in every POST request to `3F53259B` (AddContactToMyOrgChart), regardless of the call site.
- **FR-002**: System MUST include the `appVersion` query parameter in every DELETE request to `D1237EC4` (RemoveContactFromMyOrgChart).
- **FR-003**: The `appVersion` value MUST be consistent with the value already used by other endpoints in the project that include this parameter.
- **FR-004**: All 5 identified call sites MUST be updated: the "Add to My Org Chart" action from the default view, the add-person modal, the "Remove from My Org Chart" action, the "Add to My Org Chart" action from the contact detail page, and the drag-and-drop flow.
- **FR-005**: The change MUST NOT alter the request method, headers, body, or any other existing query parameters for either endpoint.
- **FR-006**: Any file that does not already have access to the version utility MUST be updated to import it before use.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 5 call sites consistently include `appVersion` in the request URL — verifiable via Network tab inspection in browser DevTools for each entry point.
- **SC-002**: Zero regressions — all existing add/remove org chart flows continue to work correctly after the change.
- **SC-003**: The `appVersion` value in all 5 call sites matches the value present in other endpoints that already include it — verifiable by comparing Network requests side by side.
- **SC-004**: No new utilities, abstractions, or dependencies are introduced — the change reuses only the existing version utility already present in the project.

## Assumptions

- The backend already accepts (or ignores) `appVersion` on these endpoints — no backend changes are required.
- The existing project-level version utility is the single source of truth for the version string; no alternative source is needed.
- The VisualOrgChart.tsx call site handles both the "My" and "Default" org chart views via a conditional — both views benefit from the appVersion param being added.
