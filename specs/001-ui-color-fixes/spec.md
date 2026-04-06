# Feature Specification: UI Color Consistency Fixes

**Feature Branch**: `001-ui-color-fixes`
**Created**: 2026-04-01
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Success Sidebar Icon Color (Priority: P1)

As a user navigating the sidebar, the "Success" menu item icon should visually render using the designated brand color `#444791`, consistent with the product's design system. Currently the selected-state background color does not reflect this brand value.

**Why this priority**: Visual brand consistency is foundational. The Success nav icon is visible on every page the user visits.

**Independent Test**: Navigate to the Success page (`/s`). Observe the "Success" sidebar item — the icon color should be `#444791` when not selected, and the selected highlight background should also use `#444791` rather than a generic system color.

**Acceptance Scenarios**:

1. **Given** the user is on any page, **When** they view the sidebar, **Then** the "Success" icon appears in color `#444791`
2. **Given** the user navigates to the Success page, **When** the "Success" item is in selected state, **Then** the selected background uses the `#444791` brand color

---

### User Story 2 - SoundBites Delete and Edit Button Colors (Priority: P1)

As a user viewing a Sound Bite's detail panel, the "Delete" and "Edit" buttons in the top-right corner should use subtle, non-distracting styling consistent with the Contact detail page button patterns. Currently "Delete" renders with a prominent red color and "Edit" renders with a noticeable blue/outlined color that draws unnecessary visual attention.

**Why this priority**: Visual consistency across detail views is critical for a professional product feel. The current colors are jarring and inconsistent with established patterns on the Contact page.

**Independent Test**: Navigate to the SoundBites page (`/sb`), select any sound bite. Observe the "Delete" and "Edit" buttons in the top-right of the detail panel — they should look visually quiet and consistent with similar action buttons on the Contact detail page.

**Acceptance Scenarios**:

1. **Given** a sound bite is selected, **When** the user views the detail panel, **Then** the "Delete" button does NOT use a prominent red color but uses a subtle muted style matching Contact page patterns
2. **Given** a sound bite is selected, **When** the user views the detail panel, **Then** the "Edit" button does NOT use a prominent blue/outlined color but uses a subtle muted style matching Contact page patterns
3. **Given** the user hovers over either button, **When** viewed, **Then** the hover state is subtle and consistent with the overall dark UI theme

---

### Edge Cases

- The Delete confirmation dialog's "Delete" button MAY retain its red/warning styling — this is intentional UX for a destructive action confirmation
- If a user's theme or sidebar highlight changes, the `#444791` color must remain for the Success icon regardless of theme state

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The "Success" sidebar nav icon MUST render using the color `#444791` in the default (unselected) state
- **FR-002**: The "Success" sidebar nav item selected-state background MUST use `#444791` as the highlight color
- **FR-003**: The SoundBites detail view "Delete" button MUST use subtle, muted styling — no red color
- **FR-004**: The SoundBites detail view "Edit" button MUST use subtle, muted styling — no prominent blue/teal outline color
- **FR-005**: All button changes MUST remain consistent with the existing dark teams theme CSS variables
- **FR-006**: The delete confirmation dialog's "Delete" button is explicitly excluded — it MAY retain warning styling

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The "Success" sidebar icon uses exactly `#444791` in all non-selected states (verifiable by visual inspection)
- **SC-002**: The "Success" sidebar selected background uses `#444791` (verifiable by visual inspection)
- **SC-003**: The SoundBites "Delete" and "Edit" buttons are visually consistent in style with equivalent action buttons on the Contact detail page
- **SC-004**: No eye-catching colors (red, bright blue, bright green) appear on the SoundBites detail view action buttons in the view (non-editing) state
- **SC-005**: Delete and Edit button functionality remains intact after styling changes

## Assumptions

- The Contact detail page uses subtle ghost-style or muted action buttons without destructive color variants for its top-level buttons
- The fix is purely cosmetic — no API, state, or logic changes required
- The delete confirmation dialog's red "Delete" button is intentional and out of scope
