# Feature Specification: Org Chart Contact List

**Feature Branch**: `001-org-chart-contact-list`
**Created**: 2026-03-18
**Status**: Draft

## Clarifications

### Session 2026-03-18

- Q: When dropping a contact onto the org chart, what confirmation UX fires before adding? → A: Show a small inline confirmation card on the drop target; contact is added only after the user confirms.
- Q: Where does the contact list appear on the company detail page? → A: It is a panel inside the org chart view itself, positioned in the bottom-left corner just above the keyboard shortcuts hint card ("Drag to pan around…") — not a separate tab.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Contact List in Org Chart (Priority: P1)

A sales rep opens a company's org chart and sees a collapsible left-side panel listing all contacts associated with that company's domain. Each contact shows their name, title, and email. The panel loads contacts from the company contacts API using the company's domain.

**Why this priority**: This is the foundational data-display feature. Without the list, drag-and-drop has nothing to work with. It delivers immediate value by consolidating all company contacts in one view.

**Independent Test**: Open any company's org chart page. The left panel appears and lists contacts fetched from the API for that company's domain.

**Acceptance Scenarios**:

1. **Given** a user opens the org chart for a company with domain `acme.com`, **When** the page loads, **Then** a left-side contact list panel appears showing all contacts for `acme.com` fetched from the API.
2. **Given** the contact list panel is visible, **When** the API returns contacts, **Then** each contact row shows at minimum: full name, job title, and email.
3. **Given** the contact list panel is visible, **When** the API returns zero contacts, **Then** the panel shows an empty state message (e.g. "No contacts found").
4. **Given** the contact list panel is visible, **When** the API call fails, **Then** the panel shows an error state and does not crash the org chart.
5. **Given** the contact list panel is visible, **When** a user clicks a collapse/expand toggle, **Then** the panel collapses to give more space to the org chart canvas.

---

### User Story 2 - Drag Contact from List onto Org Chart (Priority: P2)

A sales rep drags a contact from the left-side contact list and drops them onto the org chart to add them to the chart hierarchy. After dropping, the contact appears as a new node on the org chart.

**Why this priority**: Drag-and-drop is the primary interaction for populating the org chart from the contact list. It depends on the contact list (P1) being in place first.

**Independent Test**: With the contact list panel showing, drag a contact card and drop it onto a position on the org chart. The contact appears as a new node.

**Acceptance Scenarios**:

1. **Given** the contact list panel is visible, **When** a user starts dragging a contact card, **Then** the card shows a visual drag state (e.g. ghost/shadow) and the org chart canvas highlights valid drop targets.
2. **Given** a user is dragging a contact, **When** they drop it onto an existing org chart node, **Then** a small inline confirmation card appears on the drop target showing the contact's name and a confirm/cancel action — the contact is only added after the user confirms.
3. **Given** a user drags a contact that is already on the org chart, **When** they attempt to drop it again, **Then** the system either ignores the duplicate or shows a clear message that the contact is already in the chart.
4. **Given** a user starts dragging a contact, **When** they release the drag outside a valid drop target, **Then** the drag is cancelled and no changes are made to the org chart.
5. **Given** the inline confirmation card is shown on the drop target, **When** the user clicks cancel, **Then** the confirmation card dismisses and no contact is added.

---

### User Story 3 - Contact List Panel Positioned in Org Chart (Priority: P3)

A sales rep looking at the org chart sees a contact list panel anchored to the bottom-left of the org chart canvas, directly above the existing keyboard shortcuts hint card ("Drag to pan around…"). The panel is always accessible without leaving the org chart view.

**Why this priority**: Placing the list within the org chart view (rather than a separate tab) keeps the workflow in one place and directly supports the drag-and-drop interaction.

**Independent Test**: Open the org chart tab for any company. Confirm the contact list panel appears in the bottom-left of the canvas, above the hint card, and is scrollable independently.

**Acceptance Scenarios**:

1. **Given** a user opens the Org Chart tab, **When** the view renders, **Then** a contact list panel appears in the bottom-left corner of the org chart canvas, positioned just above the keyboard shortcuts hint card.
2. **Given** the contact list panel is visible, **When** the API returns contacts, **Then** each row shows: full name, title, and email.
3. **Given** the contact list panel is visible, **When** a user clicks on a contact, **Then** the contact detail panel opens (following the existing contact-click pattern).
4. **Given** the contact list panel is visible, **When** the list has more contacts than fit in the panel height, **Then** the panel scrolls independently without moving the org chart canvas or the hint card.

---

### Edge Cases

- What happens when the company has no domain? The contact list shows an empty/unavailable state without making an API call.
- What happens when the same contact appears multiple times in the API response? Deduplicate by contact ID or email before rendering.
- What happens when the domain returns 100+ contacts? The list scrolls within the panel without affecting the org chart layout.
- What happens if the user rapidly expands/collapses the panel while data is loading? Loading state handled gracefully with no duplicate API calls.
- What happens on a narrow screen (under 1024px)? The panel is fully toggleable with a clear show/hide control.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The org chart view MUST display a left-side panel listing contacts for the current company's domain.
- **FR-002**: The contact list MUST be fetched using `GET /B2E74F1A?domain={domain}` with the `authToken` header.
- **FR-003**: Each contact row in the left panel MUST display at minimum: full name, job title, and email.
- **FR-004**: The left panel MUST support a collapse/expand toggle so users can reclaim horizontal space for the org chart.
- **FR-005**: Contacts in the left panel MUST be draggable onto the org chart canvas.
- **FR-006**: Dropping a contact onto the org chart MUST display an inline confirmation card on the drop target; the contact is added as a new node only after the user confirms via the card.
- **FR-007**: If a dragged contact already exists in the org chart, the system MUST prevent duplication and display a clear message.
- **FR-008**: The contact list panel MUST be anchored to the bottom-left of the org chart canvas, positioned directly above the existing keyboard shortcuts hint card.
- **FR-009**: The contact list (both in org chart panel and company page) MUST show an empty state when no contacts are returned.
- **FR-010**: The contact list MUST show a loading skeleton while the API call is in progress.
- **FR-011**: The contact list MUST handle API errors gracefully, showing an error message without crashing the parent view.
- **FR-012**: The left panel in the org chart MUST scroll independently of the org chart canvas when the contact list exceeds the visible height.

### Key Entities

- **CompanyContact**: A contact associated with a company domain. Key attributes: `contactId` (optional), `name`, `email`, `linkedin`. Sourced from `GET /B2E74F1A?domain={domain}`.
- **OrgChart**: The existing hierarchical visualization of people at a company. Now receives contacts via drag-and-drop from the contact list panel.
- **ContactListPanel**: A new left-side UI panel in the org chart view showing draggable company contacts.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view all company contacts in the org chart left panel within 2 seconds of the page loading.
- **SC-002**: Users can drag a contact from the list and drop it onto the org chart in a single continuous gesture with no page reload.
- **SC-003**: The contact list panel collapse/expand action completes in under 300ms with no layout shift on the org chart canvas.
- **SC-004**: The contact list panel is immediately visible when the Org Chart tab is opened, without any additional navigation or tab switching.
- **SC-005**: Zero contacts are duplicated in the org chart when the same contact is dropped more than once.
- **SC-006**: The left panel and org chart remain usable on screens as narrow as 1024px wide.

---

## Assumptions

- The `GET /B2E74F1A?domain={domain}` endpoint returns a JSON array matching `{ contactId?: string; name: string; email: string; linkedin: string }` (matching the existing `ContactResponse` interface in `OrgChart.tsx`).
- The API base URL for this endpoint is `API_BASE_URL` (`config.apis.main` / `VITE_API_BASE_URL`, e.g. `https://saleslifedevelop.azurewebsites.net`), imported from `@/lib/utils`.
- Adding a contact to the org chart via drag-and-drop shows an inline confirmation card on the drop target; on confirm, the existing `AddPerson` API flow in `useOrgChart.ts` is called.
- The contact list panel lives entirely within the org chart canvas area, anchored bottom-left above the existing keyboard shortcuts hint card — no separate tab is needed on the company detail page.
- Drag-and-drop will use the HTML5 Drag and Drop API or `react-draggable` (already a project dependency) rather than introducing a new DnD library.
- The left panel default state is expanded; collapse state persists only for the current session.

---

## Dependencies

- `src/components/company/orgChartComponents/OrgChart.tsx` — the left panel is added here.
- `src/components/company/orgChartComponents/useOrgChart.ts` — drag-drop add-person logic extends this hook.
- `ContactResponse` interface in `OrgChart.tsx` — reused as-is for API response typing.
- `src/config/env.ts` — API base URL for the new endpoint.
- `src/components/company/orgChartComponents/VisualOrgChart.tsx` — the panel is rendered inside the canvas overlay area where the hint card already lives.
- `react-draggable` (already in `package.json`) — for drag behaviour if HTML5 DnD is insufficient.
