# Implementation Plan: Remove "Google" from Upcoming Meeting Toast

**Branch**: `5159-remove-google-label` | **Date**: 2026-03-17 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/5159-remove-google-label/spec.md`

## Summary

Remove the word "Google" from the loading message "Checking Google Calendar..." in the Ask Vivi home page component. The text appears in a `loadingMessages` array at `src/components/askVivi/AskVivi.tsx:928`. Change it to "Checking Calendar..." to make the label provider-agnostic.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Tailwind CSS 3, shadcn/ui
**Storage**: N/A (no data changes)
**Testing**: Manual verification (no automated test framework configured for this component)
**Target Platform**: Web (Vite 5 SPA)
**Project Type**: Web application (React SPA)
**Performance Goals**: N/A (text-only change)
**Constraints**: None
**Scale/Scope**: Single line change in one file

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains template placeholders only — no project-specific gates defined. No violations possible. **PASS.**

## Project Structure

### Documentation (this feature)

```text
specs/5159-remove-google-label/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── spec.md              # Feature specification
└── checklists/
    └── requirements.md  # Specification quality checklist
```

### Source Code (repository root)

```text
src/
└── components/
    └── askVivi/
        └── AskVivi.tsx  # Line 928 — target file for the change
```

**Structure Decision**: Single file edit in the existing `src/components/askVivi/` directory. No new files, directories, or dependencies required.

## Affected Files

| File | Line | Current Text | New Text |
|------|------|-------------|----------|
| `src/components/askVivi/AskVivi.tsx` | 928 | `"Checking Google Calendar..."` | `"Checking Calendar..."` |

## Complexity Tracking

No constitution violations to justify. This is a single-line text replacement with zero architectural impact.
