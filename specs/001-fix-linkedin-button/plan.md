# Implementation Plan: Fix LinkedIn Button Secondary Styling

**Branch**: `001-fix-linkedin-button` | **Date**: 2026-03-30 | **Spec**: [spec.md](./spec.md)

## Summary

The "Wrong LinkedIn Match?" button in `WrongProfileCard.tsx` uses `FluentButton` with `appearance="primary"` and hardcoded inline styles (`backgroundColor: "#444791"`, `color: "white"`) that force it to render as a primary button. The fix removes those overrides and changes the appearance to `"secondary"` so it renders with Fluent UI's default secondary styling.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, `@fluentui/react-components` (FluentButton)
**Storage**: N/A
**Testing**: Manual visual verification on the contact page
**Target Platform**: Web (Vite + React SPA)
**Project Type**: Web application
**Performance Goals**: N/A — UI-only change
**Constraints**: No behavior changes; only appearance prop and inline style overrides change
**Scale/Scope**: Single component, single button

## Constitution Check

Constitution file is a blank template — no project-specific principles configured. No gate violations applicable.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-linkedin-button/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── spec.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/components/contact/cards/
└── WrongProfileCard.tsx   ← single file to change
```

**Structure Decision**: Single-file change. No new files, no new directories.

## Phase 0: Research

### Finding

The trigger button is rendered at [WrongProfileCard.tsx:115-130](../../src/components/contact/cards/WrongProfileCard.tsx#L115-L130):

```tsx
<FluentButton
  appearance="primary"
  size="medium"
  icon={<Warning20Regular />}
  onClick={() => setIsOpen(true)}
  style={{
    backgroundColor: "#444791",
    color: "white",
    width: "100%",
    height: "36px",
    borderRadius: "6px",
    fontSize: "13px",
  }}
>
  Wrong LinkedIn Match?
</FluentButton>
```

**Root cause**: `appearance="primary"` + hardcoded `backgroundColor`/`color` styles combine to produce a solid purple primary button.

**Fix**: Change `appearance` to `"secondary"` and remove `backgroundColor` and `color` from the inline style. Retain `width`, `height`, `borderRadius`, and `fontSize` since they control layout/size, not color.

### Decision

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Component to use | Keep existing `FluentButton` | Already used in this component; no need to swap to shadcn Button |
| Appearance value | `"secondary"` | Standard Fluent UI secondary appearance — muted/outlined style |
| Inline styles to remove | `backgroundColor`, `color` | These override the appearance; removing them lets the secondary token apply |
| Inline styles to keep | `width`, `height`, `borderRadius`, `fontSize` | Layout/sizing only — not related to color theming |

## Phase 1: Design

### Change Specification

**File**: `src/components/contact/cards/WrongProfileCard.tsx`

**Before** (lines 115–130):
```tsx
<FluentButton
  appearance="primary"
  size="medium"
  icon={<Warning20Regular />}
  onClick={() => setIsOpen(true)}
  style={{
    backgroundColor: "#444791",
    color: "white",
    width: "100%",
    height: "36px",
    borderRadius: "6px",
    fontSize: "13px",
  }}
>
  Wrong LinkedIn Match?
</FluentButton>
```

**After**:
```tsx
<FluentButton
  appearance="secondary"
  size="medium"
  icon={<Warning20Regular />}
  onClick={() => setIsOpen(true)}
  style={{
    width: "100%",
    height: "36px",
    borderRadius: "6px",
    fontSize: "13px",
  }}
>
  Wrong LinkedIn Match?
</FluentButton>
```

### Contracts

N/A — no API or external interface changes.

### Data Model

N/A — no data changes.
