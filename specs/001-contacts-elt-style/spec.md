# Feature Specification: Contacts Card — ELT Style Alignment

**Feature Branch**: `001-contacts-elt-style`
**Created**: 2026-03-26
**Status**: Draft
**Input**: User description: "Align the Contacts Card in the Company page to match the ELT Card style. This is a pure UI restyling task — no functional changes, no search logic changes. Only visual/styling updates to make the Contacts Card look consistent with the ELT Card design pattern used elsewhere in the company page."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Aligned Contacts Card (Priority: P1)

A user opens the Company detail page and sees the Contacts Card visually consistent with the ELT Card — same card padding, same avatar size, same row hover behavior, same typography scale, and same color token usage — while the search bar remains fully functional and unchanged.

**Why this priority**: This is the core deliverable. All other stories are subsets of this.

**Independent Test**: Navigate to any Company detail page and visually compare the Contacts Card against the ELT Card. The two cards should look like they belong to the same design system without opening any dialogs.

**Acceptance Scenarios**:

1. **Given** the Company page is loaded, **When** the user views the Contacts Card, **Then** the card container uses uniform padding matching the ELT Card — not split header/row padding.
2. **Given** the Company page is loaded, **When** the user views the Contacts Card, **Then** contact avatars are the same size as ELT personnel avatars.
3. **Given** the Company page is loaded, **When** the user hovers over a contact row, **Then** the hover effect matches the ELT item hover pattern.
4. **Given** the Company page is loaded, **When** the user views the Contacts Card, **Then** there are no border dividers between contact rows — spacing between items matches ELT layout.
5. **Given** the Company page is loaded, **When** the user views the Contacts Card header, **Then** the header icon and title use the same color tokens as the ELT Card header.

---

### User Story 2 - Search Remains Functional and Styled (Priority: P2)

The search bar (toggle button + input field) keeps its existing behavior but adopts the visual language of the ELT Card for its surrounding chrome (padding, spacing, color tokens).

**Why this priority**: Search is the one differentiator the Contacts Card has over ELT. It must remain working while visually fitting in.

**Independent Test**: Click the search icon on the Contacts Card, type a name, confirm results filter correctly — and confirm the search area padding and input styling uses the same spacing tokens as the rest of the restyled card.

**Acceptance Scenarios**:

1. **Given** the restyled card, **When** the user clicks the search toggle, **Then** the search input appears and functions identically to before.
2. **Given** the search input is visible, **When** the user types, **Then** the contact list filters exactly as before — no functional regression.
3. **Given** the search area, **When** visually inspected, **Then** the search container uses ELT-aligned spacing — not the old split padding.

---

### Edge Cases

- What happens when there are 0 contacts? → Empty state styling should also match ELT visual language (icon + muted message, consistent padding).
- What happens when a contact has no avatar image? → Fallback must use the ELT pattern (icon centered in a teams-hover circle) — not the old colored-initial circles.
- What happens on a small/mobile screen? → ELT layout wraps gracefully; Contacts Card must do the same after restyling.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Contacts Card container MUST use uniform padding matching the ELT Card — replacing the current split padding on header, search, and rows.
- **FR-002**: Contact avatars MUST be the same size as ELT personnel avatars — replacing the current smaller size.
- **FR-003**: Contact rows MUST use a group hover wrapper with the same background token as ELT item hover — replacing the current muted hover pattern.
- **FR-004**: Border-bottom dividers between contact rows MUST be removed — replaced by consistent vertical spacing between items matching ELT layout.
- **FR-005**: The card header icon MUST use the accent color token — replacing the current muted-foreground color.
- **FR-006**: The card header title MUST use the teams-foreground color token — matching ELT heading style.
- **FR-007**: Contact name typography MUST match ELT personnel name style (size, weight, color token, word-breaking).
- **FR-008**: Contact designation/title typography MUST match ELT personnel title style (size, muted color, truncation).
- **FR-009**: All search behavior (toggle, input, filtering logic) MUST remain unchanged — this is a styling-only task.
- **FR-009a**: The email address column MUST remain in place — hidden on mobile, visible on tablet and desktop — with no changes to its visibility logic or content. Only color token styling may be updated to match ELT patterns.
- **FR-010**: Avatar fallback (when no image is available) MUST display a centered user icon inside a teams-hover rounded container — matching ELT's fallback pattern instead of colored-initial circles.
- **FR-011**: The LinkedIn icon hover color MUST match ELT's LinkedIn hover style.
- **FR-012**: Empty state, loading skeleton, and error state MUST use consistent padding to match the new card spacing.

### Key Entities

- **Contacts Card** (`src/components/company/CompanyContactsCard.tsx`): The component being restyled. Contains card container, header (icon + title + search toggle + count badge), search input bar, and scrollable contact list.
- **ELT Card** (`src/components/company/CompanyTabularView.tsx`, ELT section ~lines 240–372): The visual reference. Defines the target design pattern: uniform padding, teams-hover hover, space-y-2 item spacing, teams-* color tokens, larger avatars with icon fallback.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A visual side-by-side comparison of the Contacts Card and ELT Card shows no discernible difference in card chrome (padding, border, shadow, spacing tokens) — reviewable by any team member without tooling.
- **SC-002**: Zero functional regressions — search filtering, contact count badge, LinkedIn links, and email display all behave identically before and after the change.
- **SC-003**: All mismatched spacing classes, muted hover tokens, and colored-initial avatar patterns are eliminated from the Contacts Card and replaced by their ELT-equivalent tokens.
- **SC-004**: The restyled card passes a visual review on both desktop and a narrow (tablet-width) viewport without layout breakage.

---

## Clarifications

### Session 2026-03-26

- Q: Should the email column in contact rows be kept, removed, or restyled after the ELT alignment? → A: Keep email display exactly as-is (hidden on mobile, visible on md+). No content change — styling only.
- Q: Should the scrollable list (max-height + overflow scroll) be kept or replaced with ELT's "Show All" button + dialog pattern? → A: Keep scrollable list as-is — same max-height, same overflow scroll. No interaction change.
- Q: Should avatar fallback keep colored-initial circles, use a generic icon (ELT pattern), or use a hybrid (initials + ELT background)? → A: Replace with generic user icon in `bg-teams-hover` circle — exact ELT parity. Colored initials removed.

---

## Assumptions

- The ELT Card in `CompanyTabularView.tsx` (lines ~240–372) is the definitive visual reference — any ambiguity resolves in favor of matching that component.
- The search bar toggle and filtering logic are out of scope — only the visual shell (padding, spacing) of the search area is updated.
- The contact count badge in the header is kept but restyled to match ELT typography tokens.
- `bg-teams-secondary`, `border-teams-border`, `shadow-md` on the outer card container remain unchanged — these already match ELT.
- No new data is fetched and no props/API contracts change — purely class-level restyling.
- The scrollable list (`max-h-72`, `overflow-y-auto`) is kept unchanged — no "Show All" dialog pattern is introduced.
