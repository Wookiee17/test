# Feature Specification: Fix Deal Owner Badge Hover Color

**Feature Branch**: `001-fix-badge-hover`
**Created**: 2026-05-02
**Status**: Draft
**Input**: User description: "Fix deal owner badge hover color change in deal list sidebar. When hovering over the deal owner name pill/badge (e.g. 'Ankur Sawal') shown under deal names in the deals sidebar list, the badge changes color due to the shadcn/ui Badge component's default variant including hover:bg-primary/80. The badge should maintain its static blue appearance (bg-blue-100, text-blue-700, border-blue-200) on hover with no color transition."

## Clarifications

### Session 2026-05-02

- No critical ambiguities detected. Spec is fully clear for this targeted CSS bug fix. All functional scope, interaction behavior, constraints, and acceptance criteria are unambiguous. Proceeding to planning.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Badge Maintains Static Appearance on Hover (Priority: P1)

As a team manager viewing the deals sidebar, when I hover my mouse over a deal owner's name badge, the badge should remain visually unchanged. The badge currently changes from its blue appearance to a different color on hover, which is unintended and creates a misleading interactive affordance — the badge is informational only, not clickable.

**Why this priority**: This is the only user story for this bug fix. The hover color change suggests the badge is interactive when it is not, causing confusion.

**Independent Test**: Can be fully tested by hovering over any deal owner name badge in the deals sidebar and verifying no visual change occurs.

**Acceptance Scenarios**:

1. **Given** a team manager is viewing the deals sidebar with deals owned by other team members, **When** the user hovers over a deal owner name badge, **Then** the badge background, text color, and border remain unchanged (blue appearance preserved).
2. **Given** a team manager is viewing the deals sidebar, **When** the user moves the mouse away from a deal owner name badge after hovering, **Then** there is no visual transition or flicker.
3. **Given** a non-manager user viewing the deals sidebar, **When** no owner badges are displayed (badges only show for managers viewing others' deals), **Then** no hover behavior issue exists.

---

### Edge Cases

- What happens when the badge text is very long (long owner name)? The hover fix should apply regardless of badge content length.
- What happens on touch devices? Touch hover states should also not trigger a color change.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The deal owner name badge MUST maintain its static blue appearance (light blue background, dark blue text, light blue border) when a user hovers over it.
- **FR-002**: The badge MUST NOT display any color transition or animation on hover.
- **FR-003**: The fix MUST only affect the deal owner badge in the deals sidebar — no other Badge component instances should be impacted.
- **FR-004**: The badge MUST remain non-interactive (no pointer cursor, no click handler).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of deal owner name badges in the deals sidebar show zero visual change on hover.
- **SC-002**: No other badge instances across the application are affected by this fix.
- **SC-003**: The fix is achieved without modifying the shared Badge component — the change is scoped to the deal list only.

## Assumptions

- The badge is purely informational and should never appear interactive.
- The fix should override the default Badge variant's hover style at the usage site, not modify the shared Badge component.
- Only team managers see deal owner badges (for deals owned by other users), so this fix is relevant only to the team manager view.
