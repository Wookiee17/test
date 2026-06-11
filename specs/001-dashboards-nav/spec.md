# Feature Specification: Dashboards Sidebar Navigation Entry

**Feature Branch**: `001-dashboards-nav`  
**Created**: 2026-06-11  
**Status**: Draft

## Clarifications

### Session 2026-06-11

- Q: How does the sidebar "Dashboards" entry get added without an API change? → A: The sidebar `iconMap` already maps "Dashboards" → `LayoutDashboard` and the backend already returns "Dashboards" in the menu groups. The existing frontend normalization that remaps `"dashboards"` → `"dashboard"` is removed so "dashboards" becomes its own distinct `selectedMenu` value driving the new two-level view. No new API call, no new sidebar component.
- Q: What navigation mechanism governs landing page ↔ individual dashboard transitions? → A: State-based only — `selectedMenu = "dashboards"` plus a new `selectedDashboard` sub-state (null = landing page, dashboard ID = individual view). This is consistent with how all other sections (Contacts, Deals, Meetings) work in this app. Browser history / back-button support is out of scope.
- Q: What is the landing page layout? → A: Responsive card grid (2–3 columns). Each card shows a large icon, dashboard title, and a one-line description. Dark-theme styling consistent with the rest of the app.
- Q: Does the sidebar support a collapsed (icon-only) mode? → A: No. The sidebar is a fixed 80 px column with icon + label always visible. No collapsed mode exists.
- Q: What loading state should the landing page show? → A: None needed. The landing page is a static list — it renders instantly. Individual dashboard loading states are handled inside each existing dashboard component, unchanged.
- Q: Is the empty state on the landing page reachable? → A: Not in normal usage (the list is hardcoded to 6 dashboards). Retain as a defensive fallback only; it is not a primary test case.
- Q: Does "direct URL navigation" to an individual dashboard apply? → A: No. The app uses state-based navigation throughout; there are no stable per-dashboard URLs. Remove that edge case.
- Q: What happens to FR-016 (browser back button)? → A: Removed. State-based navigation does not interact with browser history, consistent with every other section in this app.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Access Dashboards via Sidebar Icon (Priority: P1)

A sales manager clicks the "Dashboards" icon in the side navigation bar. The main content area switches to a Dashboards landing page that displays all available dashboards as cards in a grid — each card showing a title, short description, and icon. The sidebar Dashboards icon is highlighted.

**Why this priority**: This is the sole entry point for the entire feature. Without a working sidebar icon and landing page, nothing else is reachable.

**Independent Test**: Click the Dashboards sidebar icon. The landing page renders with 6 dashboard cards. The sidebar Dashboards icon is in its active/highlighted state. No page reload occurs.

**Acceptance Scenarios**:

1. **Given** the user is on any section in the application, **When** they click the Dashboards sidebar icon, **Then** the main content area renders the Dashboards landing page without a full page reload.
2. **Given** the Dashboards landing page is active, **When** the sidebar renders, **Then** the Dashboards icon is visually highlighted (matching the active highlight style of Contacts, Deals, Meetings).
3. **Given** the Dashboards landing page loads, **When** the page renders, **Then** exactly 6 dashboard cards are shown — each with a large icon, title, and one-line description.
4. **Given** the user navigates away to another section (e.g., Contacts) and back, **When** they click the Dashboards sidebar icon again, **Then** they land on the Dashboards list page (not a previously selected individual dashboard).

---

### User Story 2 — Open a Specific Dashboard from the List (Priority: P1)

A sales manager scans the Dashboards landing page and clicks the "Pipeline & Forecast" card. The content area transitions to that dashboard's full view. A breadcrumb at the top of the content area reads "Dashboards > Pipeline & Forecast" with "Dashboards" as a clickable link.

**Why this priority**: Navigating into a dashboard is the core purpose of this feature. The landing page exists solely to facilitate this.

**Independent Test**: From the Dashboards landing page, click any card. The correct dashboard full view renders. The breadcrumb reflects the selected dashboard name with "Dashboards" clickable.

**Acceptance Scenarios**:

1. **Given** the Dashboards landing page is visible, **When** the user clicks a dashboard card, **Then** the content area transitions to that dashboard's full view without a page reload.
2. **Given** a dashboard is open, **When** the content area renders, **Then** a breadcrumb reads "Dashboards > [Dashboard Name]" where "Dashboards" is a clickable element and [Dashboard Name] is plain text.
3. **Given** a dashboard is open, **When** the user clicks "Dashboards" in the breadcrumb, **Then** the content area transitions back to the Dashboards landing page.
4. **Given** any individual dashboard is open, **When** the sidebar renders, **Then** the Dashboards sidebar icon remains in its active/highlighted state (it does not deselect on drill-down).

---

### User Story 3 — Navigate Between Dashboards (Priority: P2)

A sales director is viewing "Team Performance" and wants to switch to "CRO Command Center." They click "Dashboards" in the breadcrumb to return to the list, then click the "CRO Command Center" card. Two clicks total.

**Why this priority**: Smooth multi-dashboard switching is the primary workflow for users who monitor multiple dashboards in a session.

**Independent Test**: Open one dashboard. Click "Dashboards" breadcrumb → landing page appears. Click a different card → new dashboard renders. Breadcrumb updates to new name. No page reload at any step.

**Acceptance Scenarios**:

1. **Given** the user is viewing an individual dashboard, **When** they click "Dashboards" in the breadcrumb, **Then** the Dashboards landing page is shown.
2. **Given** the user is on the Dashboards landing page, **When** they click a different dashboard card, **Then** the new dashboard renders and the breadcrumb updates to reflect the new dashboard name.

---

### User Story 4 — Sidebar Icon Matches Existing Nav Pattern (Priority: P2)

A new user scans the sidebar and immediately recognises the Dashboards icon as a navigation item — because it is visually identical in size, label style, spacing, hover state, and active state to Contacts, Deals, and Meetings.

**Why this priority**: Visual consistency ensures discoverability without training or documentation.

**Independent Test**: Place the Dashboards item next to Contacts and Meetings in the sidebar. Confirm: same 28×28 px icon size, same 10 px label, same spacing (64 px min-height row), same hover background, same active background.

**Acceptance Scenarios**:

1. **Given** the sidebar is rendered, **When** the user views the Dashboards icon, **Then** it matches the icon size (28×28 px), label font (10 px), min-height (64 px), and spacing of existing sidebar icons.
2. **Given** the user hovers over the Dashboards sidebar icon when it is not active, **Then** the same hover background as other sidebar icons is applied.
3. **Given** the Dashboards section is active, **When** the sidebar renders, **Then** the Dashboards icon shows the same active background (`bg-teams-selected`) as any other currently active sidebar item.

---

### Edge Cases

- What if a dashboard component itself throws a render error? The breadcrumb and sidebar remain functional; an inline error boundary shows a "Something went wrong" message within the content area so the user can click back to the Dashboards list.
- What if the same user opens the Dashboards section from two browser tabs simultaneously? Each tab maintains its own independent state; there is no cross-tab synchronisation concern.
- What if the hardcoded dashboard list is empty (defensive case)? A non-error empty-state message is displayed: "No dashboards available."

## Requirements *(mandatory)*

### Functional Requirements

**Sidebar Navigation**

- **FR-001**: The system MUST display a "Dashboards" entry in the side navigation bar, visually consistent with Contacts, Deals, and Meetings in icon size (28×28 px), label style (10 px), spacing (64 px min-height), hover state, and active state.
- **FR-002**: The Dashboards sidebar entry MUST use the `LayoutDashboard` icon (already present in the sidebar icon map) and the label "Dashboards."
- **FR-003**: The existing frontend normalization that maps the "Dashboards" menu key to "dashboard" MUST be removed so that "dashboards" is treated as a distinct section with its own content.
- **FR-004**: Clicking the Dashboards sidebar entry MUST show the Dashboards landing page in the main content area without a full page reload.
- **FR-005**: The Dashboards sidebar entry MUST display the active highlight (`bg-teams-selected`) whenever the user is anywhere within the Dashboards section — both on the landing page and on any individual dashboard view.

**Dashboards Landing Page (Level 1)**

- **FR-006**: The Dashboards landing page MUST display a responsive card grid (2–3 columns) of all available dashboards.
- **FR-007**: Each dashboard card MUST show: a large icon, a title, and a one-line description.
- **FR-008**: Clicking a dashboard card MUST transition the content area to that dashboard's full view without a page reload, by setting a `selectedDashboard` sub-state to the clicked dashboard's identifier.
- **FR-009**: The landing page MUST include exactly the following 6 dashboard cards: Pipeline & Forecast, Team Performance, Forecast & Commit, CRO Command Center, Rep Command Center, Deal Intel Leadership.
- **FR-010**: If the dashboard list is empty (defensive fallback), the landing page MUST display the message "No dashboards available" instead of an error.

**Individual Dashboard Page (Level 2)**

- **FR-011**: Each individual dashboard view MUST display a breadcrumb at the top of the content area reading "Dashboards > [Dashboard Name]," where "Dashboards" is a clickable element and [Dashboard Name] is plain text.
- **FR-012**: Clicking "Dashboards" in the breadcrumb MUST set `selectedDashboard` back to null, returning the user to the landing page.
- **FR-013**: The individual dashboard view MUST render the full existing dashboard component exactly as it currently appears — no changes to existing dashboard content.
- **FR-014**: The Dashboards sidebar entry MUST remain in its active state while any individual dashboard is open.
- **FR-015**: Each individual dashboard view MUST be wrapped in an error boundary so that a component-level render failure shows an inline error message rather than crashing the whole page.

**Navigation**

- **FR-016**: All transitions between the landing page and individual dashboards MUST be state-based (no page reload, no URL change, no browser history entries added) — consistent with the existing navigation pattern used by Contacts, Deals, and Meetings.

### Key Entities

- **Dashboard Definition**: A static, hardcoded configuration entry for each available dashboard. Attributes: unique string identifier, display title, one-line description, icon reference.
- **Dashboards Navigation State**: Two-level state that drives what is shown in the content area. Level 1: `selectedMenu = "dashboards"` (landing page). Level 2: `selectedMenu = "dashboards"` + `selectedDashboard = <id>` (individual dashboard view).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can locate the Dashboards sidebar icon and reach the landing page within 5 seconds of first seeing the sidebar.
- **SC-002**: A user can open any individual dashboard from the sidebar in exactly 2 clicks (sidebar icon → dashboard card).
- **SC-003**: The breadcrumb is present and accurate on 100% of individual dashboard page views.
- **SC-004**: The Dashboards sidebar icon is in its active state on 100% of page views within the Dashboards section.
- **SC-005**: All transitions between landing page and individual dashboard views complete in under 500 ms with no full page reload.
- **SC-006**: The Dashboards sidebar entry is visually indistinguishable in style from Contacts, Deals, and Meetings when reviewed side-by-side.
- **SC-007**: The feature introduces no regressions in any existing sidebar navigation entries or existing dashboard component behaviour.

## API Scope

**No API changes are required for this feature.** All existing dashboard components continue to call their current API endpoints unchanged. This feature is purely a frontend navigation and state-management change.

### API changes that would be needed if scope expanded

These are **out of scope** for this feature but documented here for future reference:

| Future Capability | API Change Required |
|---|---|
| Remember the last dashboard visited across sessions | User-preference endpoint to persist and retrieve `lastVisitedDashboard` per user |
| Dynamically control which dashboards are visible per role | Endpoint returning a per-user list of permitted dashboard IDs |
| Pinned / recently-viewed dashboards section on the landing page | Endpoint to read/write user dashboard bookmarks or view history |
| Live KPI previews on each landing page card | Aggregated summary endpoint per dashboard type |

## Assumptions

- The backend already returns a menu item with name "Dashboards" in the `menuGroups` API response, which maps to `LayoutDashboard` in the existing sidebar `iconMap`. Only the frontend normalization logic (`"dashboards"` → `"dashboard"`) needs to change.
- The 6 dashboard components (Pipeline & Forecast, Team Performance, Forecast & Commit, CRO Command Center, Rep Command Center, Deal Intel Leadership) already exist and require no content modifications.
- All existing API calls within each dashboard component remain exactly as they are — no endpoint changes, no new request headers, no payload modifications.
- The sidebar is a fixed 80 px column with icon + label always visible; there is no collapsed mode.
- Navigation is state-based throughout, consistent with how Contacts, Deals, Meetings, and all other sections work. Browser back-button and URL-based deep-linking to individual dashboards are not in scope.
- All authenticated users can see and access all 6 dashboards; no per-dashboard role-based access control is in scope.
- The breadcrumb is rendered within the main content area (not the sidebar), above the dashboard content, using the same visual treatment as any existing section headers.
