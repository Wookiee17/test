# Research: Fix LinkedIn Button Secondary Styling

**Date**: 2026-03-30

## Finding: Button Location

- **File**: `src/components/contact/cards/WrongProfileCard.tsx`
- **Lines**: 115–130
- **Component**: `FluentButton` from `@fluentui/react-components`

## Decision: appearance="secondary"

- **Decision**: Change `appearance="primary"` → `appearance="secondary"`
- **Rationale**: Fluent UI's `secondary` appearance renders as an outlined/muted button with no filled background — exactly the secondary visual treatment needed
- **Alternatives considered**: Replacing with shadcn/ui `Button variant="secondary"` — rejected as unnecessary; the existing `FluentButton` supports secondary appearance natively

## Decision: Remove backgroundColor / color overrides

- **Decision**: Remove `backgroundColor: "#444791"` and `color: "white"` from inline styles
- **Rationale**: These hardcoded values override Fluent UI's appearance token system and force primary coloring regardless of the `appearance` prop
- **Alternatives considered**: Keeping them with secondary colors — rejected in favor of letting Fluent UI tokens handle theming automatically
