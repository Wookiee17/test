# Implementation Plan: Dynamic Email Prompt

**Branch**: `001-dynamic-email-prompt` | **Date**: 2026-03-17 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-dynamic-email-prompt/spec.md`

## Summary

Replace the free-form `<Textarea>` in `DynamicEmailCard.tsx` with a shadcn/ui `<Select>` dropdown that fetches predefined email prompt options from `API_BASE_URL/F3A82C1D` (GET). The selected prompt is sent to the existing generate endpoint (`Person_enrichment_GoLang_API_BASE_URL/359E695A` POST) to produce a personalized email. Follow the established pattern from `EmailPersonalizationCard.tsx`.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui (Select, Button), Lucide icons, native fetch API
**Storage**: N/A (no local persistence needed; prompts fetched fresh on mount)
**Testing**: Manual (no automated test framework configured in project)
**Target Platform**: Web (Teams extension / browser)
**Project Type**: Web application (SPA)
**Performance Goals**: Dropdown loads within 2 seconds, email generation under 10 seconds
**Constraints**: Must use `API_BASE_URL` (not golang) for prompt fetching; must use `authToken` header pattern
**Scale/Scope**: Single component modification (`DynamicEmailCard.tsx`), no new files required

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is unconfigured (template placeholders only). No gates to enforce. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-dynamic-email-prompt/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── api-contracts.md
└── tasks.md             # Phase 2 output (via /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── ui/
│   │   └── select.tsx           # Existing shadcn/ui Select (already available)
│   └── contact/
│       └── cards/
│           └── DynamicEmailCard.tsx  # PRIMARY FILE TO MODIFY
├── lib/
│   └── utils.ts                 # API_BASE_URL export (already available)
└── types/
    └── index.ts                 # DynamicEmailResponse type (already defined)
```

**Structure Decision**: Single-file modification within existing project structure. No new files or directories needed in `src/`. The change is entirely contained within `DynamicEmailCard.tsx`, importing existing `Select` components from `@/components/ui/select` and `API_BASE_URL` from `@/lib/utils`.

## Complexity Tracking

No complexity violations. This is a straightforward UI swap within one component.
