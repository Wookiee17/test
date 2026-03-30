# Feature Specification: Fix LinkedIn Button Secondary Styling

**Feature Branch**: `001-fix-linkedin-button`
**Created**: 2026-03-30
**Status**: Draft
**Input**: User description: "Bug fix: On the contact page, the Wrong LinkedIn Match? button should be styled as a secondary button (not primary). Currently it appears with incorrect/primary styling and needs to be updated to use the secondary button variant from shadcn/ui."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Contact Page with Correctly Styled LinkedIn Button (Priority: P1)

A user navigating to a contact detail page sees the "Wrong LinkedIn Match?" button displayed in a visually subdued secondary style, clearly distinguishing it from primary actions on the page.

**Why this priority**: This is the only change required. The button's appearance needs to communicate a secondary/destructive-optional action rather than a primary call-to-action, reducing accidental clicks and improving visual hierarchy.

**Independent Test**: Navigate to any contact detail page that shows a LinkedIn match section and verify the button appears with secondary styling.

**Acceptance Scenarios**:

1. **Given** a contact page with a LinkedIn match displayed, **When** the user views the page, **Then** the "Wrong LinkedIn Match?" button appears with secondary button styling (muted/outlined, not filled/primary color).
2. **Given** the contact page, **When** the user hovers over the "Wrong LinkedIn Match?" button, **Then** the hover state reflects secondary button behavior (not primary button hover color).
3. **Given** the contact page, **When** the user clicks the "Wrong LinkedIn Match?" button, **Then** the button responds normally and the existing click handler fires without any change in behavior.

---

### Edge Cases

- Button must retain its existing click handler and functionality — only the visual style changes.
- If the button is conditionally rendered, the secondary styling must apply in all render states.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The "Wrong LinkedIn Match?" button on the contact page MUST use the secondary button variant.
- **FR-002**: The button MUST retain all existing click behavior and functionality unchanged.
- **FR-003**: The button MUST NOT use primary, destructive, or ghost variants — only secondary.
- **FR-004**: The fix MUST apply consistently wherever the "Wrong LinkedIn Match?" button is rendered on the contact page.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The "Wrong LinkedIn Match?" button is visually distinct from primary action buttons on the contact page.
- **SC-002**: No regression in button click behavior — all existing handlers continue to work after the style change.
- **SC-003**: The button style is consistent across all contact pages that display a LinkedIn match.

## Assumptions

- The button component uses the shadcn/ui `Button` component with a `variant` prop.
- Changing `variant` to `"secondary"` is sufficient — no layout, size, or icon changes are needed.
- No other pages outside the contact page scope are affected by this change.
