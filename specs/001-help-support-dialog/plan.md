# Implementation Plan: Help & Support Dialog

**Branch**: `001-help-support-dialog` | **Date**: 2026-03-10 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-help-support-dialog/spec.md`

## Summary

Add a help/support icon (question mark) to the AppHeader, immediately right of the dark mode toggle. Clicking it opens a shadcn/ui Dialog styled as an email-to-support form with recipient (fixed), subject (pre-filled with user name), message body, file attachment, and send button. Supports both light and dark mode using existing Teams theme variables. URL updates to `/support` when dialog opens. API endpoint is a placeholder to be swapped later.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, shadcn/ui (Radix Dialog), lucide-react, Tailwind CSS 3, next-themes
**Storage**: N/A (no persistent storage — form is ephemeral)
**Testing**: Manual testing (project does not use automated test runner)
**Target Platform**: Web browser (modern Chrome, Edge, Firefox, Safari)
**Project Type**: Single-page web application (React SPA)
**Performance Goals**: Dialog opens within 500ms, send feedback within 3s
**Constraints**: Must use native `fetch` (no axios), `authToken` header pattern, existing Teams color palette
**Scale/Scope**: Single dialog component, ~3 files touched (AppHeader, new SupportDialog component, App.tsx route)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains only template placeholders — no project-specific principles defined. No gates to evaluate. **PASS**.

## Project Structure

### Documentation (this feature)

```text
specs/001-help-support-dialog/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── AppHeader.tsx                    # MODIFY — add HelpCircle icon button after theme toggle
│   └── support/
│       └── SupportDialog.tsx            # NEW — support dialog component
├── App.tsx                              # MODIFY — add /support route
└── hooks/
    └── use-toast.ts                     # EXISTING — used for success/error notifications
```

**Structure Decision**: Co-locate the SupportDialog component in a new `support/` feature folder under `components/`, following the project's domain-based component organization pattern (e.g., `contact/`, `company/`, `deal/`). The dialog is self-contained with its own state management — no new context providers, hooks, or utilities needed.

## Complexity Tracking

> No constitution violations to justify.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |
