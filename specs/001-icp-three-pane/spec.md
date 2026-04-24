# Feature Specification: ICP Three-Pane UI

**Feature Branch**: `001-icp-three-pane`  
**Created**: 2026-04-03  
**Status**: Draft  
**Input**: User description: "Add ICPs section to the left sidebar with a three-pane UI: list of ICP segment cards in the second pane, and segment detail view in the third pane. Uses the ICP APIs from v2.backend.fresh. Matches the card and detail functionality from the v1.grain-import /icp route. Create the full flow, don't leave any card for ICP."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Navigate to the ICP Section (Priority: P1)

A user sees "ICPs" in the left sidebar navigation. Clicking it loads the ICP three-pane layout, replacing the current view with the ICP segment list in the second pane and an empty detail placeholder in the third pane. This mirrors how clicking "Contacts" or "Companies" works today.

**Why this priority**: This is the entry point to the entire ICP feature. Without sidebar navigation, nothing else is reachable.

**Independent Test**: Click "ICPs" in the left sidebar. The three-pane layout renders — second pane shows a list of ICP segment cards (or an empty state), third pane shows a placeholder. Navigating away and back retains the selected ICP (if any).

**Acceptance Scenarios**:

1. **Given** the user is on any page, **When** they click "ICPs" in the left sidebar, **Then** the layout switches to the three-pane ICP view with the segment list loaded in the second pane.
2. **Given** the user is on the ICP view, **When** no ICP definitions exist for their organisation, **Then** the second pane shows a clear empty state: "No ICP segments configured yet."
3. **Given** the user clicks another sidebar item then returns to "ICPs", **When** they had previously selected a segment, **Then** that segment remains selected and the detail pane is still populated.

---

### User Story 2 — Browse ICP Segment Cards (Priority: P1)

A user sees a scrollable list of ICP segment cards in the second pane. Each card shows the segment name (e.g., "I-ICP-1", "S-ICP-3"), its tier badge (colour-coded: Tier 1 = green, Tier 2 = amber, Tier 3 = grey), deal count, average ACV, average velocity in days, and win rate. Industry and company-size ICP segments are shown together in the same list.

**Why this priority**: The segment card list is the primary browsing surface — it lets users immediately assess which customer profiles perform best.

**Independent Test**: Open the ICP section with at least one segment in the backend. Verify each card shows all five data fields (tier badge, deal count, avg ACV, avg velocity, win rate). Tier 1 badge must be green, Tier 2 amber, Tier 3 grey.

**Acceptance Scenarios**:

1. **Given** the ICP section is open, **When** the segments load, **Then** each card displays: segment name, tier badge (colour-coded), deal count, average ACV formatted as "$Xk", average velocity in days, and win rate as a percentage.
2. **Given** multiple segments exist, **When** the list renders, **Then** industry ICP segments and company-size ICP segments appear together in the same list.
3. **Given** a segment is loading, **When** data has not yet arrived, **Then** skeleton placeholder cards are shown in the second pane.
4. **Given** an API error occurs while fetching segments, **When** the request fails, **Then** the second pane shows an error message with a retry option.

---

### User Story 3 — Select a Segment to View Full Detail (Priority: P1)

A user clicks a segment card in the second pane. The third pane populates with the full segment detail: a metrics bar, matching criteria (firmographic, technographic, pain & behaviour, economic) shown in collapsible sections, scoring weights as a visual bar, persona map table, accounts list, and deals section grouped by outcome (Closed Won / Active / Closed Lost).

**Why this priority**: The detail view is where the analytical value of ICP lives — without it the cards are just labels.

**Independent Test**: Click any segment card. Verify the third pane renders all six sections: metrics bar, criteria (4 collapsible panels), scoring weights bar, persona map table, accounts list, deals section grouped by outcome.

**Acceptance Scenarios**:

1. **Given** the user clicks a segment card, **When** the detail loads, **Then** the third pane shows the segment name, tier badge, and a metrics bar with deal count, avg ACV, avg velocity, and win rate.
2. **Given** the detail pane is open, **When** the user expands the Firmographic Criteria panel, **Then** they see industry, company size, geography, and revenue band values from the segment.
3. **Given** the detail pane is open, **When** the Scoring Weights section renders, **Then** a horizontal segmented bar shows the four layer weights (firmographic, technographic, pain & behaviour, economic) proportionally.
4. **Given** the detail pane is open, **When** the Persona Map renders, **Then** a table shows each role's stance (colour-badged), inferred titles, frequency percentage bar, and confidence score.
5. **Given** the detail pane is open, **When** the Accounts section renders, **Then** a list of company names associated with deals in the segment is shown.
6. **Given** the detail pane is open, **When** the Deals section renders, **Then** deals are grouped into Closed Won, Active, and Closed Lost — each showing fit score and predicted closure date.
7. **Given** the user clicks a different segment card, **When** the new detail loads, **Then** the third pane updates to reflect the newly selected segment.

---

### User Story 4 — View Fit Score Badge on Cards and Detail (Priority: P2)

Each segment card in the list and the detail pane header shows a fit score badge — a numeric percentage (0–100%) representing the segment's win rate, with a tier indicator. This gives users an at-a-glance qualify/disqualify signal.

**Why this priority**: The fit score badge is a key visual indicator on both card and detail views; it directly reflects segment quality.

**Independent Test**: Verify each segment card shows a fit score badge. Verify the detail pane header also shows the badge. High-scoring (>70%) badges are styled green; low-scoring (<40%) badges are styled red or grey.

**Acceptance Scenarios**:

1. **Given** a segment card is rendered, **When** the win rate is available, **Then** a fit score badge displays the win rate as a percentage on the card.
2. **Given** the detail pane is open, **When** a `tierOverride` is set on the segment, **Then** the tier displayed in the detail header reflects the override value, not the algorithmic tier.
3. **Given** a segment has no win rate data, **When** the fit score badge renders, **Then** it shows "—" or "N/A" rather than crashing or showing 0%.

---

### User Story 5 — Deals Grouped by Outcome in Detail Pane (Priority: P2)

In the segment detail pane, the deals section groups deals into three collapsible buckets: Closed Won, Active, and Closed Lost. Each group lists the deal name, fit score, and predicted closure date. This pattern is taken directly from the v1.grain-import ICP detail view.

**Why this priority**: Understanding deal outcomes within a segment is critical for validating ICP quality — users need to see which deals are driving the tier assignment.

**Independent Test**: Open a segment detail with deals in at least two different status groups. Verify three collapsible sections appear. Collapse and expand each group — verify the toggle works.

**Acceptance Scenarios**:

1. **Given** the deals section renders, **When** deals exist across multiple statuses, **Then** they are grouped into Closed Won, Active, and Closed Lost sections, each collapsible.
2. **Given** a deal group has no entries, **When** it renders, **Then** it shows "No deals" or is hidden entirely — no empty broken UI.
3. **Given** a deal in the list is visible, **When** the user reads its entry, **Then** they can see the fit score percentage and predicted closure date next to the deal identifier.

---

### User Story 6 — Persona Map Panel (Priority: P2)

The persona map in the detail pane shows a table of roles observed within the segment. Each row has: role name, stance badge (Champion / Blocker / Neutral / Evaluator / Influencer — colour-coded), a list of inferred titles, a frequency percentage bar, and a confidence percentage. This matches the `PersonaMapPanel` component from v1.grain-import.

**Why this priority**: Persona data tells users who to engage in deals matching this ICP — it is one of the primary reasons users open the ICP detail view.

**Independent Test**: Open a segment detail with persona map data. Verify the table has five columns (role, stance badge, inferred titles, frequency bar, confidence %). Champion stance is green; Blocker is red.

**Acceptance Scenarios**:

1. **Given** persona map entries exist for a segment, **When** the table renders, **Then** each row shows role, colour-coded stance badge, comma-separated inferred titles, frequency percentage bar, and confidence percentage.
2. **Given** no persona data exists for a segment, **When** the persona map section renders, **Then** it shows an empty state message: "No persona data available."
3. **Given** a persona map with many entries, **When** the table renders, **Then** all entries are visible (scrollable if needed) without truncation.

---

### Edge Cases

- What if a segment has 0 deals? → Deal count shows "0"; deals section shows an empty state per group; avg ACV, velocity, and win rate show "—".
- What if the ICP API is slow (> 2 s)? → Skeleton loaders appear in both second and third panes; no blank white screens.
- What if a segment's criteria JSON is empty or null? → The collapsible criteria panel for that layer shows "No criteria defined" instead of crashing.
- What if the scoring weights do not add up to 100%? → Weights are displayed as stored; no normalisation is applied in the UI.
- What if the organisation has no ICP definitions? → Second pane shows "No ICP segments configured yet." Third pane is blank with no segment selected.
- What if `tierOverride` is set? → The override tier is used everywhere the tier appears (badge colour, badge label, detail header).
- What if inferred titles for a persona entry is an empty array? → The titles column shows "—" rather than an empty cell.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST add an "ICPs" navigation item to the left sidebar with an appropriate icon, following the same visual and interaction pattern as Contacts and Companies.
- **FR-002**: Clicking "ICPs" MUST render a three-pane layout consistent with the Contacts/Companies pattern: fixed-width segment list pane on the left + flex detail pane on the right.
- **FR-003**: The segment list pane MUST display a scrollable list of ICP segment cards loaded from the backend.
- **FR-004**: Each segment card MUST display: segment name, tier badge (green = Tier 1, amber = Tier 2, grey = Tier 3), fit score badge (win rate %), deal count, average ACV ("$Xk"), average velocity (days), and win rate percentage.
- **FR-005**: The segment list pane MUST show skeleton loaders while data is loading, an empty state when no segments exist, and an error state with retry when the API fails.
- **FR-006**: Clicking a segment card MUST load full segment detail into the detail pane without navigating away from the ICP section. The selected card MUST be visually highlighted.
- **FR-007**: The segment detail pane MUST display: segment name, tier badge, metrics bar (deal count, avg ACV, avg velocity, win rate), four collapsible criteria panels (Firmographic, Technographic, Pain & Behaviour, Economic), scoring weights bar, persona map table, accounts list, and deals section.
- **FR-008**: The deals section MUST group deals into three collapsible categories: Closed Won, Active, Closed Lost — each entry showing fit score and predicted closure date.
- **FR-009**: The persona map table MUST display role, stance (colour-coded badge), inferred titles, frequency percentage (with bar), and confidence percentage for each entry.
- **FR-010**: The scoring weights MUST be visualised as a horizontal segmented bar with proportional widths for firmographic, technographic, pain & behaviour, and economic layers.
- **FR-011**: Criteria panels (firmographic, technographic, pain & behaviour, economic) MUST be collapsible/expandable and display the stored key-value pairs from the segment data.
- **FR-012**: If `tierOverride` is set on a segment, the override value MUST be displayed everywhere tier is shown.
- **FR-013**: The detail pane MUST show a placeholder when no segment is selected.
- **FR-014**: All API requests for ICP data MUST include the `authToken` from `localStorage` as a request header.
- **FR-015**: The ICP section MUST be accessible only to authenticated users — unauthenticated state redirects to login.

### Key Entities

- **ICP Definition**: Top-level ideal customer profile grouping. Contains multiple ICP Segments. Has a name and active/default flags.
- **ICP Segment**: A discovered cluster of similar deals within an ICP definition. Carries: name, tier, metrics (deal count, avg ACV, avg velocity, win rate), four criteria layers (firmographic, technographic, pain & behaviour, economic), and scoring weights.
- **Segment Card**: Visual summary of one ICP Segment shown in the list pane — name, tier badge, fit score badge, metrics.
- **Persona Map Entry**: Role-level observation within a segment — stance, inferred titles, frequency %, confidence %.
- **Segment Deal**: A deal in the segment with fit score, outcome status (Closed Won / Active / Closed Lost), and predicted closure date.
- **Segment Account**: A company associated with deals in the segment — displayed as a company name in the accounts list.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can navigate to the ICP section and see all segment cards fully loaded within 2 seconds on a standard connection.
- **SC-002**: Clicking a segment card opens the complete detail view in the third pane within 1 second.
- **SC-003**: 100% of the card fields (FR-004) are visible on every segment card that has corresponding data from the API.
- **SC-004**: 100% of the detail pane sections (FR-007) render correctly for any segment with complete data — zero missing or broken sections.
- **SC-005**: The three-pane ICP layout renders without horizontal overflow or broken layout at the same viewport sizes as the Contacts and Companies views.
- **SC-006**: The "ICPs" sidebar item is visually indistinguishable in style from other sidebar items (Contacts, Companies, Deals) — same font, spacing, hover state, and active state.
- **SC-007**: Empty states and error states display correctly in 100% of cases — no blank white screens under any data condition.

---

## Assumptions

- The v2 ICP API endpoints (`api/Icp/A1B2C3D4` for segment list, `api/Icp/E5F6A7B8/{id}` for detail, `api/Icp/C9D0E1F2/{id}` for contacts, `api/Icp/A3B4C5D6/{id}` for accounts, `api/Icp/E7F8A9B0/{id}` for deals) are deployed and accessible at the `API_BASE_URL` configured in the environment files.
- The "ICPs" sidebar item is visible to all authenticated users — no role-gating or feature flag is required for this initial release.
- The three-pane layout follows the same structural pattern as the Companies three-pane view: fixed-width list pane (~300 px) + flex-1 detail pane.
- Segment cards are displayed in the order returned by the API; no client-side sorting or filtering is required in this first release.
- The accounts list in the detail pane uses company names from the segment accounts endpoint — no separate enrichment needed.
- Pagination is not required for the initial release — all segments load in a single request.
- The ICP section is read-only for this release — no create, edit, or delete actions are needed in the UI.
- Admin-only actions (tier override, pipeline trigger) are out of scope for the frontend in this release.
