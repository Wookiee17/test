# Feature Specification: PYK/ELT/PYSK Card UI Fixes

**Feature Branch**: `001-pyk-ui-fixes`
**Created**: 2026-05-01
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Remove Owner Pill from People You Know (Priority: P1)

A sales rep viewing a Deal page should not see the owner name badge in the People You Know section. The badge is noise for the rep and clutters the compact card layout.

**Why this priority**: Visual clutter removal with direct user request — simplest, safest change.

**Independent Test**: Open any Deal page, navigate to the People You Know section. Confirm no blue owner-name badge appears on any contact card.

**Acceptance Scenarios**:

1. **Given** a contact in PYK has an `owner_name` value, **When** the deal page loads, **Then** the blue owner pill badge is NOT visible on that contact's card.
2. **Given** a contact in PYK has no `owner_name`, **When** the deal page loads, **Then** no change in appearance (badge was already hidden).

---

### User Story 2 — Activity Badge Click Does Not Open Modal (Priority: P2)

When a sales rep clicks an activity count badge (emails sent, emails received, DMs, meetings) beneath a contact in the People You Know section, no modal or drawer should open. The badge should remain visually unchanged.

**Why this priority**: Prevents accidental context switches — user sees counts but doesn't trigger unwanted navigation.

**Independent Test**: Click any activity count badge (e.g. email count) under a PYK contact. Confirm the past-activities modal does NOT open.

**Acceptance Scenarios**:

1. **Given** a PYK contact with activity counts, **When** the user clicks an activity badge, **Then** no modal or drawer opens.
2. **Given** a PYK contact with activity counts, **When** the user clicks an activity badge, **Then** the badge styling and count remain unchanged.

---

### User Story 3 — Activity Badge Counter Visible for All Contacts (Priority: P2)

Activity count badges (emails sent, emails received, DMs, meetings) must appear for every PYK contact where the count is greater than zero. Currently some contacts show no badge even when they have activity data.

**Why this priority**: Data visibility issue — sales reps may miss important engagement signals.

**Independent Test**: Identify a PYK contact known to have activity data but showing no badge. After fix, the badge appears with the correct count.

**Acceptance Scenarios**:

1. **Given** a PYK contact with email sent count > 0, **When** the deal page loads, **Then** the email-sent badge shows the correct count.
2. **Given** a PYK contact with all zero counts, **When** the deal page loads, **Then** no activity badge is shown (zero badges remain hidden).
3. **Given** a PYK contact missing activity fields entirely, **When** the deal page loads, **Then** badges treat missing values as zero and are hidden.

---

### User Story 4 — "No Name" Fallback in PYK, ELT, PYSK Cards (Priority: P3)

When a contact has no name (null, empty string, undefined, or whitespace-only) in the People You Know, ELT, or People You Should Know sections — including their "View more" modals — the name field should display "No name" in grey text rather than a blank.

**Why this priority**: Prevents confusing blank name slots; improves data quality perception.

**Independent Test**: Identify a contact with no name value. Open a Deal page containing that contact in any of the three sections. Confirm "No name" appears in grey.

**Acceptance Scenarios**:

1. **Given** a PYK contact with `name = ""` or `null`, **When** rendered in the PYK list, **Then** "No name" appears in grey text in place of the name.
2. **Given** an ELT contact with no name, **When** rendered in the ELT list or ELT modal, **Then** "No name" appears in grey text.
3. **Given** a PYSK contact with no name, **When** rendered in the PYSK list or PYSK modal, **Then** "No name" appears in grey text.
4. **Given** a contact with a valid name, **When** rendered in any section, **Then** the name renders normally with no change.

---

### Edge Cases

- Contact has `name = " "` (whitespace only) — should also show "No name" in grey (treat as blank after trimming).
- Activity count fields are undefined vs. zero — both should result in hidden badges (not show "0").
- Owner pill removal must not introduce any visual gap or layout shift where the badge was.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The owner name badge (blue pill) MUST NOT be visible on any PYK contact card.
- **FR-002**: Clicking an activity count badge in the PYK section MUST NOT open any modal or drawer. Badge appearance and count remain unchanged.
- **FR-003**: Activity count badges in PYK MUST appear for all contacts where the count is greater than zero, regardless of whether activity fields are present or absent in the data.
- **FR-004**: In PYK, ELT, and PYSK sections (inline lists and "View more" modals), when a contact's name is empty, null, undefined, or whitespace-only, the display MUST show "No name" styled in grey text.
- **FR-005**: Contacts with a valid non-empty name MUST display that name without any change.
- **FR-006**: Activity badges with a count of zero or with missing count data MUST remain hidden.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero owner pill badges are visible in the PYK section across all deal pages.
- **SC-002**: Clicking any activity badge in PYK produces no modal open — verified across all four badge types (email sent, email received, DMs, meetings).
- **SC-003**: Every PYK contact with at least one non-zero activity count shows the corresponding badge with the correct number.
- **SC-004**: Every nameless contact in PYK, ELT, and PYSK (inline and modal views) shows "No name" in grey text — no blank name slots remain.
- **SC-005**: No visual regressions introduced to existing card layout, badge styling, or navigation behavior.
