# Feature Specification: Fix Owner Pill Hover Color

**Feature Branch**: `001-fix-pill-hover`
**Created**: 2026-05-02
**Status**: Draft
**Input**: User description: "Fix owner pill hover color regression across deal, contact, and company views. On hover, the pill background color changes unexpectedly from blue to the default theme color. The pill should retain its blue background on hover."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Stable Pill Hover in Deal Views (Priority: P1)

A sales rep is viewing a deal detail page and sees owner name pills (e.g., "Danika McHugh") displayed with a blue background. When the rep hovers over the pill, the blue background must remain unchanged. Currently, hovering causes the pill to flash to a dark primary theme color, creating a jarring visual experience.

**Why this priority**: Deal views are the most frequently used screens. The hover color change is visually disruptive and affects perceived quality of the application.

**Independent Test**: Can be fully tested by hovering over any owner pill in DealView or DealList and verifying the blue background color remains consistent.

**Acceptance Scenarios**:

1. **Given** a deal detail page with an owner pill displayed in blue, **When** the user hovers over the pill, **Then** the pill background remains blue (no color change).
2. **Given** a deal list with owner name pills, **When** the user hovers over any owner pill, **Then** the pill background remains blue.
3. **Given** a deal detail page viewed in dark mode, **When** the user hovers over an owner pill, **Then** the dark-mode blue background remains unchanged.

---

### User Story 2 - Stable Pill Hover in Contact List (Priority: P2)

A sales rep is browsing the contact list and sees owner name pills. When the rep hovers over a pill, the blue background must remain unchanged.

**Why this priority**: Contact list is a high-traffic view. Same visual regression applies here.

**Independent Test**: Can be tested by hovering over any owner pill in the contact list and verifying the background stays blue.

**Acceptance Scenarios**:

1. **Given** a contact list with owner pills displayed in blue, **When** the user hovers over a pill, **Then** the pill background remains blue.

---

### User Story 3 - Stable Pill Hover in Company List (Priority: P3)

A sales rep is browsing the company list and sees owner name pills. When the rep hovers over a pill, the blue background must remain unchanged.

**Why this priority**: Company list has the same pattern. Consistency across all list views is important.

**Independent Test**: Can be tested by hovering over any owner pill in the company list and verifying the background stays blue.

**Acceptance Scenarios**:

1. **Given** a company list with owner pills displayed in blue, **When** the user hovers over a pill, **Then** the pill background remains blue.

---

### Edge Cases

- What happens when a pill has no owner name (empty or null)? The existing fallback behavior must be preserved — this fix only targets hover styling.
- What happens in dark mode? The dark-mode blue variant must also remain stable on hover.
- What happens with other Badge usages (e.g., activity type badges)? Only owner pills are affected; other badges that intentionally change on hover must not be impacted.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Owner pills in deal detail views MUST retain their blue background color on hover in light mode.
- **FR-002**: Owner pills in deal detail views MUST retain their dark-mode background color on hover in dark mode.
- **FR-003**: Owner pills in the deal list MUST retain their blue background on hover in both light and dark modes.
- **FR-004**: Owner pills in the contact list MUST retain their blue background on hover in both light and dark modes.
- **FR-005**: Owner pills in the company list MUST retain their blue background on hover in both light and dark modes.
- **FR-006**: The fix MUST NOT affect other Badge component usages that intentionally use hover color transitions (e.g., activity type badges in DealView).
- **FR-007**: The fix MUST NOT alter the Badge component's default variant behavior for other consumers.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of owner pills across deal, contact, and company views retain their blue background on hover — zero visual color shift observed.
- **SC-002**: All existing Badge usages outside the owner pill context continue to behave as before (no regressions).
- **SC-003**: Both light mode and dark mode hover states are visually consistent with the non-hover state.

## Assumptions

- The fix is applied at the individual pill className level (adding explicit hover classes) rather than modifying the shared Badge component, to avoid unintended side effects.
- Only 5 specific Badge instances are affected (DealView x2, DealList x1, ContactListSimple x1, CompanyListSimple x1).
- The existing blue color scheme (light blue background with blue text and border for light mode, dark blue for dark mode) is the intended design and should not change.
