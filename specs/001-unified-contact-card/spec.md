# Feature Specification: Unified Contact Card Component (PYK/ELT/PYSK)

**Feature Branch**: `001-unified-contact-card`
**Created**: 2026-05-01
**Status**: Draft
**Input**: User description: "Unify PYK/PYSK/ELT contact cards into a single shared component for the Deals page"

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Consistent Contact Display Across Deal Sections (Priority: P1)

As a sales rep viewing the Deals page, I see contact cards for People You Know, ELT, and People You Should Know that all look visually identical in structure — consistent avatar size, spacing, and layout regardless of which section the card appears in.

**Why this priority**: This is the core deliverable. Inconsistent card layouts make the UI feel fragmented. Unifying them is the primary goal.

**Independent Test**: Open the Deals page for any deal with data in all three sections. Verify all three contact card sections render using a visually consistent layout (same avatar size, same gap between avatar and text, same padding).

**Acceptance Scenarios**:

1. **Given** the Deals page is open with PYK, ELT, and PYSK data, **When** the user views all three sections, **Then** all contact cards share the same avatar size, the same gap between avatar and text content, and the same card padding.
2. **Given** a contact card in any section, **When** the avatar and name are displayed, **Then** the left-side spacing between the avatar and the name/title area is uniform and matches across PYK, ELT, and PYSK.

---

### User Story 2 — Empty Fields Render No Space (Priority: P1)

As a sales rep, when a contact has incomplete data (no title, no email, no role, no persona, no LinkedIn), the card shows only the fields that have values — no empty rows, no placeholder gaps, no blank lines.

**Why this priority**: The current layout can show blank space where optional fields are missing, making cards look broken. This affects readability for every contact with incomplete data.

**Independent Test**: Find a contact with only a name and email (no title, role, persona, or LinkedIn). Verify the card renders compactly with only the name and email — no empty rows above or below.

**Acceptance Scenarios**:

1. **Given** a contact with no title, **When** the card renders, **Then** no empty row or blank space appears where the title would be.
2. **Given** a contact with no LinkedIn URL, **When** the card renders, **Then** the LinkedIn button does not appear and no space is reserved for it.
3. **Given** a contact with a role value of "none" or an empty persona, **When** the card renders, **Then** no badge is shown for that field and the badge row collapses if both role and persona are absent.
4. **Given** a contact with no conversation stats (no emails, DMs, or meetings), **When** the card renders in the PYK section, **Then** the stats row does not appear.

---

### User Story 3 — Section-Specific Fields Display Correctly (Priority: P2)

As a sales rep, PYK-specific data (conversation stats) and ELT-specific data (alumni badge) still display correctly in their respective sections when data is present.

**Why this priority**: The unified component must not lose section-specific functionality while providing a shared structure.

**Independent Test**: View a PYK card for a contact with email/DM/meeting activity — verify stats row shows. View an ELT card for an alumni contact — verify the alumni badge shows. View a PYSK card — verify neither stats nor alumni badge shows.

**Acceptance Scenarios**:

1. **Given** a PYK contact with emails sent/received, DM count, and meetings, **When** the card renders, **Then** the stats row shows with all four stat indicators.
2. **Given** a PYK contact with no conversation activity at all, **When** the card renders, **Then** the stats row is absent.
3. **Given** an ELT contact with `isAlumni` set to true or "Yes", **When** the card renders, **Then** an alumni badge appears on the card.
4. **Given** a PYSK contact, **When** the card renders, **Then** no stats row and no alumni badge appear regardless of data.

---

### User Story 4 — Card Works in Modals (Priority: P2)

As a sales rep, when I click "View X more" to open the full-list modal for any of the three sections, the same unified contact card is used in the modal list as in the abbreviated inline view.

**Why this priority**: Modals currently use the same inline card JSX. They must also adopt the unified component to maintain consistency.

**Independent Test**: Open the "View all" modal for each section and verify card layout matches the inline cards.

**Acceptance Scenarios**:

1. **Given** a deal with more than 2 contacts in any section, **When** the user opens the "View X more" modal, **Then** the cards in the modal use the same unified layout as the inline cards.
2. **Given** a modal card with missing fields, **When** the modal renders, **Then** empty fields produce no space (same collapse behavior as inline cards).

---

### Edge Cases

- What happens when a contact has only a name (no email, title, role, persona, LinkedIn, or stats)? The card shows just the avatar and name with no empty rows.
- What happens when both role and persona are absent? The badge row does not render at all — no empty line.
- What happens when `isAlumni` is `false`, `"No"`, `"no"`, or `undefined`? The alumni badge does not appear.
- What happens when the LinkedIn URL is an empty string vs. `undefined`? Both must suppress the LinkedIn button.
- What happens when all stats (emails sent, emails received, DMs, meetings) are `0`? The stats row still shows (zero is meaningful); if all are `undefined`/absent, the row does not render.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A single shared contact card component MUST exist and be used by PYK, ELT, and PYSK sections (both inline list view and modal full-list view).
- **FR-002**: The contact card component MUST accept a normalized data shape covering all fields from both `PeopleYouKnowPerson` and `KeyPersonnel` types.
- **FR-003**: Any field that is `undefined`, `null`, or empty string MUST NOT produce any visible space, blank line, or reserved placeholder in the rendered card.
- **FR-004**: Role and persona badges MUST NOT render when their value is `undefined`, empty string, or the literal string `"none"` (case-insensitive).
- **FR-005**: The LinkedIn button MUST render only when a non-empty LinkedIn URL is present; it MUST NOT appear if the URL is absent or an empty string.
- **FR-006**: Conversation stats row (emails sent, emails received, DMs, meetings) MUST render only when at least one stat value is defined; if all are absent/undefined, the entire stats row MUST NOT render.
- **FR-007**: The alumni badge MUST render only when `isAlumni` is `true` or the string `"Yes"` / `"yes"`; it MUST NOT render for `false`, `"No"`, `"no"`, or `undefined`.
- **FR-008**: Avatar size MUST be consistent across all three sections (32px × 32px — matching the existing ELT/PYSK size).
- **FR-009**: Left-side spacing between avatar and text content MUST use a single consistent approach (`gap-3` flex gap) across all three sections, replacing the current inconsistency (`ml-3` in PYK vs. `space-x-3` in ELT/PYSK).
- **FR-010**: Existing utility functions (`getInitials`, `getAvatarColor`, `getRoleColor`, `getPersonaColor`) MUST be reused — not duplicated — inside the unified component.
- **FR-011**: The component MUST support a click handler prop for navigating to the contact/person detail view, consistent with existing `handlePersonClick` / `onContactClick` behavior.

### Key Entities

- **ContactCard**: Unified display component. Accepts a normalized contact prop and optional callbacks. Renders avatar, name, optional badges (role, persona, alumni), optional title, optional email, optional stats row, optional LinkedIn button.
- **Normalized Contact**: A merged data shape covering fields from `PeopleYouKnowPerson` and `KeyPersonnel`: `id`, `name`, `email`, `title`/`designation`, `role`, `persona`, `linkedin`/`linked_in`, `avatar`/`profile_pic`, `isAlumni`, and PYK-specific stats fields (`emailsSent`, `emailsReceived`, `dmsSent`, `meetingsScheduled`).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All three sections (PYK, ELT, PYSK) — both inline and in modals — render using a single shared component with zero duplicated card JSX remaining in `DealView.tsx`.
- **SC-002**: A contact card for a person with only name and email renders with no visible empty rows, blank lines, or reserved space for absent fields.
- **SC-003**: Avatar size and avatar-to-content gap are visually identical across PYK, ELT, and PYSK cards.
- **SC-004**: PYK conversation stats appear on PYK cards when data is present; ELT alumni badge appears on ELT cards when `isAlumni` is true; neither appears on PYSK cards.
- **SC-005**: The Deals page builds without TypeScript errors after the refactor.

---

## Assumptions

- Avatar size will be standardized to **32px** (w-8 h-8) — already used by ELT and PYSK — since 40px in PYK appears oversized for the compact card layout.
- Stats row is PYK-only and will never appear for ELT or PYSK contacts.
- Alumni badge is ELT-only and will never appear for PYK or PYSK contacts.
- The component will be purely presentational — no data-fetching logic.
- The `onContactClick` callback is passed from parent sections, consistent with existing behavior.
- Component will be placed at `src/components/deal/cards/ContactCard.tsx`.
