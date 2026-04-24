# Research: Log Activity Dialog — Remove DM Tab & Notes Fields

**Date**: 2026-04-18
**Status**: Complete (no unknowns)

## Overview

This feature is a straightforward code commenting task with no technical unknowns. All files, patterns, and integration points have been identified through codebase exploration.

## Decision Log

### D1: Comment style for temporarily disabled code

- **Decision**: Use JSX block comments `{/* TEMPORARILY DISABLED: [reason] ... */}` for JSX and `// TEMPORARILY DISABLED: [reason]` for non-JSX lines
- **Rationale**: JSX requires `{/* */}` syntax for comments. Using a consistent prefix ("TEMPORARILY DISABLED") makes it easy to grep and re-enable all disabled code at once
- **Alternatives considered**:
  - Feature flags (boolean toggle): Overkill for a simple comment-out; adds runtime complexity
  - Delete code entirely: Violates FR-006 (must be re-enableable)
  - Conditional rendering with `false &&`: Looks like a bug; comments are clearer

### D2: Tab memory fallback for removed DM tab

- **Decision**: Add a guard in `LogActivityDialog.tsx` that resets `lastSelectedTab` to `'CALL'` if it equals `'DM'` when the dialog opens
- **Rationale**: The session-scoped `lastSelectedTab` variable persists across dialog open/close cycles. If a user had DM selected before this change, the dialog would try to open on a non-existent tab
- **Alternatives considered**:
  - Remove DM from `ActivityType` union: Too invasive; the API and type system still support DM
  - Default to first tab always: Loses the tab memory feature for valid tabs

### D3: RichTextEditor import cleanup in tab forms

- **Decision**: Comment out the `import { RichTextEditor }` lines in each tab form file alongside the JSX usage
- **Rationale**: Leaving unused imports causes linter warnings and confuses developers. Commenting (not deleting) preserves re-enablement intent
- **Alternatives considered**:
  - Leave imports active: Would trigger ESLint unused-import warnings
  - Delete imports: Violates the "comment out, don't delete" requirement

### D4: API payload fields for notes/body

- **Decision**: In `buildPayload()`, remove the lines that set `callNotes`, `emailBody`, `meetingNotes`, and `body` fields. Since the form state no longer populates these (rich text editors are hidden), the fields would always be empty strings → `undefined` anyway. Comment them out for clarity.
- **Rationale**: Clean payload, no empty strings sent. Matches FR-008.
- **Alternatives considered**:
  - Leave payload lines active: Would send `undefined` values (harmless but messy)
  - Null out explicitly: Unnecessary; `undefined` fields are omitted by `JSON.stringify`

### D5: SimpleTabForm body field vs Message tab

- **Decision**: Comment out the body/Notes `<div>` + `RichTextEditor` in `SimpleTabForm.tsx`. The Message tab will still show Subject + Date & Time but no body field.
- **Rationale**: SimpleTabForm is shared by DM and Message. Since the DM tab is fully commented out, the only consumer of SimpleTabForm is Message. Commenting out the body field affects only Message.
- **Alternatives considered**:
  - Add a prop `showBody?: boolean` to conditionally render: Over-engineered for a temporary disable
  - Create a separate MessageTabForm without body: Unnecessary duplication

## Files Identified for Modification

| File | Lines Changed | What |
|------|--------------|------|
| `LogActivityDialog.tsx` | ~20 lines | DM tab trigger, content, state, payload, validation, grid cols |
| `CallTabForm.tsx` | ~8 lines | Notes div + RichTextEditor import |
| `EmailTabForm.tsx` | ~8 lines | Email Body div + RichTextEditor import |
| `MeetingTabForm.tsx` | ~8 lines | Notes div + RichTextEditor import |
| `SimpleTabForm.tsx` | ~8 lines | Body/Notes div + RichTextEditor import |

**Total**: ~52 lines commented out across 5 files
