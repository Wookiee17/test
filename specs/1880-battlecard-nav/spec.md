# Feature Specification: Manage Battle Card Navigation Consistency

**Feature Branch**: `1880-battlecard-nav`  
**Created**: 2026-02-13  
**Status**: Draft  
**Input**: User description: "Manage battle card URL not changing and clicking a card navigates to /battlecards instead of staying in manage view"

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Stay in Manage View while selecting cards (Priority: P1)

Sales ops managers working inside the Manage Battle Cards workspace need to review individual competitor cards without being kicked over to the end-user Battle Cards module.

**Why this priority**: Losing context disrupts bulk editing workflows and forces the user to re-open the manage tab, blocking the core objective of curating cards.

**Independent Test**: Open the Manage Battle Cards module and select a card; verify the UI stays in the manage layout while the detail panel updates with the selected card.

**Acceptance Scenarios**:

1. **Given** the user is on `/managebattlecards`, **When** they click a card in the list, **Then** the URL remains on the manage route (optionally with the selected id as a param/query) and the detail panel updates in place.
2. **Given** the Manage Battle Cards view is open, **When** a card is selected, **Then** no navigation to `/battlecards` occurs and the list focus/scroll position is preserved.

---

### User Story 2 - Shareable manage-state URL (Priority: P2)

Admins may need to reload or share a link that re-opens the same card inside the manage workspace.

**Why this priority**: Without a stable, shareable route the QA team cannot reproduce issues and curators must repeat long navigation paths.

**Independent Test**: Copy the URL while a card is selected (e.g., `/managebattlecards/:battleCardId`) and paste it in a new tab; the manage workspace should load with that card already highlighted.

**Acceptance Scenarios**:

1. **Given** a selected card inside the manage module, **When** the page is refreshed, **Then** the same manage UI loads and the card is automatically selected.
2. **Given** a teammate shares a `/managebattlecards/:id` link, **When** another authenticated user opens it, **Then** the manage workspace opens with the referenced card.

---

### User Story 3 - Safe fallback when invalid id provided (Priority: P3)

If a stale browser tab or malformed link references a missing battle card, the manage workspace should fail gracefully instead of breaking navigation.

**Why this priority**: Prevents blank screens and support tickets when data is removed or users mistype URLs.

**Independent Test**: Manually visit `/managebattlecards/bad-id`; confirm the page stays on the manage layout and displays a friendly message or selects the first available card.

**Acceptance Scenarios**:

1. **Given** an invalid card id in the URL, **When** the manage workspace loads, **Then** it shows a "card not found" fallback and retains access to the list.
2. **Given** the id is valid but the user lacks permission, **When** the workspace loads, **Then** it surfaces an inline error and does not redirect away from manage mode.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

- Direct navigation to `/battlecards/:id` should still open the read-only Battle Card view; only `/managebattlecards` routes should invoke manage logic.
- Switching modules via sidebar while a manage URL with `:id` is active must clear the manage selection to avoid stale detail panes when returning later.
- Deep-linking to manage route before menu data loads must wait for battle card list hydration before highlighting the requested card.
- Browser back/forward history should keep the user within the manage workspace rather than oscillating between manage and standard battle card modules.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: The Manage Battle Cards sidebar/menu entry MUST route to `/managebattlecards` (or equivalent) and set `selectedMenu="manage-battle-cards"` without touching `/battlecards` routes.
- **FR-002**: Clicking a card within the manage list MUST update only manage-specific state (detail panel, selection highlighting) without calling `navigate("/battlecards/...")`.
- **FR-003**: The browser URL MUST reflect the selected card while staying under the manage namespace (e.g., `/managebattlecards/:battleCardId` or query param) so that refresh/share preserves context.
- **FR-004**: Loading `/managebattlecards/:battleCardId` MUST pre-select the matching card once data is available and keep the manage workspace visible even if the card needs to be fetched asynchronously.
- **FR-005**: If the referenced card is missing or forbidden, the UI MUST show an inline message and clear the selection without redirecting users to `/battlecards`.
- **FR-006**: Analytics/page tracking MUST differentiate between manage and standard battle card visits to avoid skewed engagement metrics.
- **FR-007**: Automated tests or QA scripts MUST cover both click-driven navigation and direct URL loading to prevent regressions.

### Key Entities *(include if feature involves data)*

- **ManageBattleCard**: Represents the editable battle card record (id, competitor name, domain, AKA, sections). Already exists; specification emphasizes how the manage module consumes it.
- **ManageBattleCardRouteState**: Logical state tying together `selectedMenu`, `selectedManageBattleCard`, and the router path segment/query used to restore selection on reload.
- **UserContext**: Current authenticated admin with permissions to manage battle cards; determines whether a direct URL should load data or show an access warning.

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: Selecting a card from the manage list keeps the URL under `/managebattlecards` 100% of the time (no redirects to `/battlecards` observed during regression run).
- **SC-002**: Reloading a `/managebattlecards/:id` URL restores the same card selection in ≤2 seconds after data fetch completes.
- **SC-003**: QA sign-off confirms at least 3 navigation flows (click, refresh, shared link) maintain the manage workspace without context loss.
- **SC-004**: Support tickets referencing "Manage battle card opens Battle Cards page" drop to zero for two consecutive release cycles after deployment.
