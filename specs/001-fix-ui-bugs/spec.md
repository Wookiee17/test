# Feature Specification: Fix UI Encoding Corruption and Empty State Icon

**Feature Branch**: `001-fix-ui-bugs`
**Created**: 2026-03-02
**Status**: Draft
**Input**: User description: "Fix two UI bugs: character encoding corruption in Events/Prompts dates and random image in DM Templates empty state"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Clean Date/Time Separators in Events and Versions (Priority: P1)

A user viewing the Events section on a contact profile or the Versions panel on the Prompts page sees corrupted placeholder characters (garbled Unicode sequences) appearing instead of a clean separator between date and time values. The display is unreadable and unprofessional.

**Why this priority**: Every user who views Events cards or Prompt Versions is affected. It is the most visible, widespread issue across the product.

**Independent Test**: Navigate to a contact with meetings, open the Events card. Verify dates render cleanly with a readable separator and no garbled characters. Then open Prompts page, open Versions panel, verify version author/timestamp lines show no corrupted characters.

**Acceptance Scenarios**:

1. **Given** a contact has meetings, **When** the user opens the Events card, **Then** each event's date-time label renders cleanly with a readable separator and no corrupted Unicode sequences.
2. **Given** a prompt has saved versions, **When** the user opens the Versions panel, **Then** each version's author and timestamp are separated by a clean readable character with no garbled sequences.
3. **Given** any encoding-corrupted separator was previously displayed, **When** the fix is deployed, **Then** zero instances of corrupted character sequences appear across Events cards and Versions panel.

---

### User Story 2 - Correct Icon in DM Templates Empty State (Priority: P2)

A user opens the DM Templates page without selecting any template and sees a garbled/broken character in the empty state area (center of screen). The circular placeholder shows a corrupted emoji character instead of a recognizable icon.

**Why this priority**: The broken icon is visually jarring but the feature remains functional. Secondary priority after the more pervasive encoding fix.

**Independent Test**: Navigate to the DM Templates page without selecting any template. Verify the empty state shows a proper recognizable icon, a "DM Templates" heading, and the descriptive subtitle text — no corrupted characters visible.

**Acceptance Scenarios**:

1. **Given** the user is on the DM Templates page with no template selected, **When** the empty state panel renders, **Then** a clean recognizable icon is displayed inside the circular placeholder — no garbled or corrupted characters appear.
2. **Given** the empty state is visible, **When** the user inspects the icon area, **Then** no corrupted character sequences appear in the rendered output.
3. **Given** the user subsequently selects a template, **When** the detail view loads, **Then** the correct template view replaces the empty state with no visual regression.

---

### Edge Cases

- What happens when Events have no date data? The date display falls back gracefully (existing behavior preserved, separator code is not reached).
- What if the Versions panel has zero versions? The "No versions yet" message shows correctly — no separator characters are involved in that path.
- What if the DM Templates list is loading? The empty state is not shown during loading; behavior is unchanged.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Events card date-time display MUST render the separator between date and time as a correctly-encoded visible character with no garbled Unicode artifacts.
- **FR-002**: The Versions panel MUST render the separator between author name and timestamp as a correctly-encoded visible character with no garbled Unicode artifacts.
- **FR-003**: The DM Templates empty state MUST display a proper icon component inside the circular placeholder — not a raw corrupted emoji character literal.
- **FR-004**: All fixed components MUST maintain their existing layout, spacing, color, and styling — only the corrupted character or emoji literal is replaced.
- **FR-005**: No other behavior, API calls, data flow, or unrelated UI MUST be changed by these fixes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero instances of corrupted Unicode sequences appear across Events cards, Versions panel, and DM Templates empty state in all supported browsers after the fix is deployed.
- **SC-002**: All three affected surfaces visually match their intended design: clean separator in Events and Versions, proper recognizable icon in DM Templates empty state.
- **SC-003**: No visual regression is introduced to any other part of the Events, Versions, or DM Templates UI.
- **SC-004**: The fix touches the minimum number of lines — no unrelated code is modified.

## Assumptions

- The corruption is caused by raw Unicode/emoji character literals embedded directly in JSX source code being misinterpreted during file read or browser rendering.
- Replacing corrupted literal characters with safe JSX-compatible alternatives (SVG icon components or properly escaped Unicode) will fully resolve the visible artifacts.
- The intended separator in Events and Versions is a middle dot or bullet character.
- The intended icon for the DM Templates empty state is a standard recognizable icon consistent with the app's existing icon library.
- `ContactEventsCard.tsx` date separator will be verified during implementation to confirm whether it is also affected.
- No backend, API, or data model changes are required.
