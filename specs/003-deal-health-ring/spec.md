# Feature Specification: Deal Health Ring
 
**Feature Branch**: `003-deal-health-ring`  
**Created**: 2026-01-03  
**Status**: Draft  
**Input**: User description: "We need to create one new feature to show in the Deals page. we have to create one new card in the deal view where we will show the deal health in activity ring like structure... mock data... on click open new tab in Deal view where we will show the cards for the deal health with the mock data (Guided Actions, Deal Score, Deal Insights, Deal score factors)."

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

### User Story 1 - View deal health ring in Deals page (Priority: P1)
 
As a seller viewing a deal, I want to see a concise “Deal Health” activity ring card so I can quickly understand overall health and the major contributing dimensions.
 
**Why this priority**: This is the primary value: a fast, glanceable summary that drives action.
 
**Independent Test**: Can be fully tested by opening a deal and verifying the Deal Health card renders, animates on load, and shows hover details using local mock data.
 
**Acceptance Scenarios**:
 
1. **Given** I open a deal details view, **When** the deal view loads, **Then** I see a Deal Health card with an activity-ring visualization and an overall health value.
2. **Given** the Deal Health card is visible, **When** I hover over each ring segment, **Then** I see a tooltip containing that segment’s name and key mock metrics.
3. **Given** the Deal Health card is visible, **When** the card first renders, **Then** the activity ring animates from 0 to its final values using the application theme colors.

---

### User Story 2 - Open Deal Health tab from the card (Priority: P2)
 
As a seller, I want to click the Deal Health card to open a new “Deal Health” tab inside the deal view so I can review the mock health breakdown and supporting cards in one place.
 
**Why this priority**: The tab provides the deeper explanation and supports next steps.
 
**Independent Test**: Can be tested by clicking the Deal Health card and verifying a new Deal Health tab appears and renders the expected cards using the same mock data.
 
**Acceptance Scenarios**:
 
1. **Given** I’m on a deal details view, **When** I click the Deal Health card, **Then** a new tab labeled “Deal Health” is created/activated within the deal view.
2. **Given** the Deal Health tab is active, **When** the tab loads, **Then** I see a Deal Health breakdown section and the cards: Guided Actions, Deal Score, Deal Insights, and Deal Score Factors.

---

### User Story 3 - Understand scoring factors behind Deal Score (Priority: P3)
 
As a seller, I want to see a clear breakdown of “Deal Score” factors (dimensions, max points, and the current score range/category) so I can understand why a deal is considered high/medium/low priority.
 
**Why this priority**: This creates trust and enables action, but can be delivered after the ring+tab.
 
**Independent Test**: Can be tested by viewing the Deal Score Factors card and verifying the factors list and priority bucket definitions match the mock data.
 
**Acceptance Scenarios**:
 
1. **Given** I opened the Deal Health tab, **When** I review the Deal Score Factors card, **Then** I can see each scoring dimension with its description and max points.
2. **Given** the Deal Score Factors card is visible, **When** I view priority buckets, **Then** I can see score ranges mapped to labels (e.g., high/medium/low priority) using mock data.

---

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- What happens when mock data is missing or malformed for a deal? The deal view should show a safe empty state on the Deal Health card rather than breaking the deal page.
- What happens when there are fewer segments than expected (e.g., only 1-2 segments)? The ring should render only available segments and tooltips should only appear for rendered segments.
- What happens when the sum of segment values exceeds 100%? The UI should clamp/normalize values for display so the ring remains visually valid.
- What happens when a user repeatedly clicks the Deal Health card? The deal view should not create duplicate Deal Health tabs; it should focus the existing one.

## Clarifications

### Session 2026-01-03

- Q: Deal Health card visibility rule → A: Always show the Deal Health card in DealView (default-on, not gated by existing dealCards config).
- Q: Ring segment click behavior → A: Segment click behaves like card click (opens/focuses Deal Health tab; no pre-selection).
- Q: Deal Health ring composition → A: Use 3 segments (outer/middle/inner) with mock labels + values.
- Q: Mock data identity/keying → A: Key mock Deal Health by dealId, with a default fallback entry.
- Q: Deal Score priority bucket mapping → A: Use screenshot ranges: High = 85–100, Medium = 60–84, Low = 0–59.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements
 
- **FR-001**: System MUST render a “Deal Health” card within the deal details view, and it MUST be shown by default (not gated by configuration).
- **FR-002**: The Deal Health card MUST display an activity-ring style visualization with multiple colored segments representing mock health dimensions.
- **FR-002a**: The activity ring MUST contain 3 segments (outer/middle/inner) for the MVP.
- **FR-003**: The activity ring MUST animate from an empty state to its final values on initial render.
- **FR-004**: Users MUST be able to hover each ring segment to see a tooltip with that segment’s label and associated mock details.
- **FR-004a**: Clicking a ring segment MUST open (or focus) the “Deal Health” tab (same behavior as clicking the Deal Health card).
- **FR-005**: Clicking the Deal Health card MUST open (or focus) a “Deal Health” tab inside the deal view.
- **FR-006**: The Deal Health tab MUST display a Deal Health breakdown and the following cards: Guided Actions, Deal Score, Deal Insights, and Deal Score Factors.
- **FR-007**: The Deal Score Factors card MUST include a list of scoring dimensions with max points and descriptions, and MUST include priority bucket definitions mapped to score ranges.
- **FR-007a**: The priority buckets MUST use these ranges for the MVP: High = 85–100, Medium = 60–84, Low = 0–59.
- **FR-008**: All UI elements introduced by this feature MUST follow the app theme (colors, typography, and contrast) and remain legible in supported themes.
- **FR-009**: The feature MUST load mock data from a local, versioned JSON file and MUST not require backend changes for the MVP.
- **FR-010**: Mock Deal Health data MUST be selectable by dealId, and the UI MUST fall back to a default mock entry when a dealId-specific entry is not present.

### Key Entities *(include if feature involves data)*
 
- **DealHealthModel**: Represents the mock health state for a deal, including overall health score/label and a list of ring segments (dimension name, value, color key, and tooltip content).
- **DealHealthSegment**: Represents a single ring segment (dimension) displayed in the activity ring, including value/percent and a set of display details.
- **DealHealthTabContent**: Represents the content shown in the Deal Health tab: guided actions list, deal insights list, deal score summary, and deal score factors (dimensions and priority buckets).
- **DealHealthMockDataset**: Represents the local mock dataset keyed by dealId, including a default entry for fallback.

## Assumptions & Dependencies

- The feature will initially use mock data loaded from a local JSON file committed to the repository.
- The Deals page and deal detail view already exist and support adding a new card and adding/focusing tabs within the deal view.
- The application provides a consistent theming system (colors, typography) that can be reused for ring segment colors and card styling.
- Hover tooltips are supported in the UI framework/design system used by the app.
- No backend/API changes are required for the MVP; data is static and does not persist user edits.

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes
 
- **SC-001**: The Deal Health card renders in the deal view and becomes interactive (hover tooltips available) within 1 second on a typical development machine.
- **SC-002**: In usability testing, a user can open the Deal Health tab from the Deal Health card in 1 click and identify at least one recommended action from the Guided Actions card.
- **SC-003**: The Deal Score Factors card displays a complete factors list and priority bucket ranges with no missing sections for the provided mock dataset.
- **SC-004**: The feature introduces zero runtime errors on the Deals page when mock data is missing; it falls back to an empty/safe state.
