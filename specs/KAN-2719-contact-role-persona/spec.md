# Feature Specification: People You Know — Role & Persona Display

**Feature Branch**: `KAN-2719-bug-fix-for-mails-sent-received`  
**Created**: 2026-04-29  
**Status**: Draft  
**Input**: User description: "in the /d deal page for detail page we are showing one card named 'People you know' where we are listing the contacts which are coming from the api. now we are getting additional fields as 'role' and 'persona' where we need to show the role under the name and persona as pill"

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Contact Role in People You Know Card (Priority: P1)

A sales rep opens a deal detail page and sees the "People you know" card. For each contact listed, they can now see the contact's **role** displayed directly beneath the contact's name, giving immediate context about their organisational function without needing to open the contact profile.

**Why this priority**: Role is text-level information that directly supplements the existing name/title display. It is the most straightforward enhancement and delivers immediate value to the user's ability to quickly identify relevant contacts.

**Independent Test**: Can be tested by loading the deal detail page and verifying that the role text appears below the contact name for any contact where the API returns a `role` value.

**Acceptance Scenarios**:

1. **Given** a deal detail page is open and the API returns contacts with a `role` value, **When** the "People you know" card renders, **Then** the role is displayed below the contact's name in a visually subdued style (smaller, muted text).
2. **Given** a contact record where `role` is empty or null, **When** the card renders, **Then** no role line is shown for that contact (no blank space rendered).
3. **Given** a contact with a long role string, **When** the card renders, **Then** the role text truncates gracefully and does not overflow the card layout.

---

### User Story 2 — View Contact Persona as a Pill Badge (Priority: P2)

A sales rep views the "People you know" card and sees a colour-neutral pill/badge showing each contact's **persona** label (e.g., "Champion", "Decision Maker", "Blocker"). This lets the rep immediately understand the stakeholder type at a glance.

**Why this priority**: The persona pill is a higher-prominence UI element that signals stakeholder type. It depends on the layout established by Story 1 (role row) but adds distinct visual treatment.

**Independent Test**: Can be tested by loading the deal detail page and verifying that the persona pill appears for any contact where the API returns a `persona` value.

**Acceptance Scenarios**:

1. **Given** a deal detail page is open and the API returns contacts with a `persona` value, **When** the "People you know" card renders, **Then** a pill badge showing the persona label is displayed below the role text (stacked: name → role → persona pill).
2. **Given** a contact record where `persona` is empty or null, **When** the card renders, **Then** no pill is shown for that contact.
3. **Given** a contact with both `role` and `persona` present, **When** the card renders, **Then** both the role text and the persona pill are visible and do not overlap or crowd each other.
4. **Given** a persona value with a long string, **When** the card renders, **Then** the pill truncates or wraps without breaking the card layout.

---

### Edge Cases

- What happens when both `role` and `persona` are absent for every contact in the list?
- What happens when only some contacts have `role` or `persona` (mixed data)?
- How does the layout handle very long persona strings inside a pill?
- What happens when `role` and `title` contain the same value (duplicate display)?

---

## Clarifications

### Session 2026-04-29

- Q: Where should the persona pill appear within each contact row? → A: Below the role text, as its own line (stacked layout): avatar → name → role text → persona pill.
- Q: When both `role` and `title` are present, should both be shown or should `role` replace `title`? → A: Show both — `title` remains in its current position; `role` appears as a new line below `title`.
- Q: Which pill/badge visual style should be used for the persona? → A: Use the existing shadcn/ui `Badge` component with the `secondary` variant.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The "People you know" card MUST display the `role` value below the existing `title` line when the API provides a non-empty `role` for that contact. The stacked order within the text area is: **name → title → role → persona pill**.
- **FR-002**: The `role` field MUST be visually subordinate to the contact name (smaller, muted styling consistent with existing subtitle patterns in the card).
- **FR-003**: The "People you know" card MUST display the `persona` value as a pill/badge element **below the role text** (stacked order: name → role → persona pill) within the contact row when the API provides a non-empty `persona` for that contact.
- **FR-004**: The persona pill MUST use the project's existing shadcn/ui `Badge` component with the `secondary` variant, ensuring visual consistency with other badge usage across the application.
- **FR-005**: When `role` is null, undefined, or empty string, the role line MUST NOT be rendered (no blank space).
- **FR-006**: When `persona` is null, undefined, or empty string, the persona pill MUST NOT be rendered.
- **FR-007**: The `Personnel` data type MUST be extended to include optional `role` and `persona` fields so the card can consume them from the API response.
- **FR-008**: The layout of the existing contact row (avatar, name, title, actions) MUST remain intact; `role` and `persona` are additive elements that do not displace existing content.

### Key Entities

- **Personnel**: A contact record returned by the "People you know" API. Currently contains `id`, `name`, `email`, `linked_in`, `title`, `profile_pic`, `is_contact`. Will gain optional `role: string` and `persona: string` fields.
- **Persona Pill**: A badge/chip UI element that visually encapsulates the persona label for a contact. Rendered conditionally only when a persona value is present.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For every contact in the "People you know" card that has a non-empty `role`, the role is visible to the user in the rendered card without any additional interaction.
- **SC-002**: For every contact that has a non-empty `persona`, a pill badge is visible in the rendered card without any additional interaction.
- **SC-003**: Contacts with absent `role` or `persona` values render without visible blank space or layout shifts.
- **SC-004**: The updated card layout passes visual review with no regression to the existing name, avatar, title, or action elements.
- **SC-005**: The feature renders correctly across the existing supported viewport sizes used by the deal detail page.

---

## Assumptions

- The API already returns `role` and `persona` in the contacts payload for the "People you know" endpoint; no backend changes are required.
- `role` and `persona` are both free-text string fields (not enums); no colour-coding by persona type is required unless separately specified.
- The persona pill uses the shadcn/ui `Badge` component with the `secondary` variant — no custom styles or colour mapping needed.
- `title` and `role` are always both shown when present — they represent different things (`title` = job title, `role` = deal-specific function). If values happen to be identical, displaying both is acceptable; disambiguation is the API's responsibility.
- No sorting, filtering, or grouping by `role` or `persona` is in scope for this feature.
