# Implementation Plan: Contact Card Indicators

**Branch**: `001-contact-card-indicators` | **Date**: 2026-02-18 | **Spec**: [/specs/001-contact-card-indicators/spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-contact-card-indicators/spec.md`

## Summary

Modernize the contact list cards in the React/Vite frontend so that they show a stage-colored latest-interaction pill and a Fluent UI tooltip summarizing all interaction channels. The work is UI-only: derive interaction data from the existing `lastActivityTime` structure, remove obsolete header buttons, keep the LinkedIn icon, and make the hover experience match the provided Fluent reference.

## Technical Context

**Language/Version**: TypeScript 5.5 on React 18.3 + Vite 5.4  
**Primary Dependencies**: `lucide-react`, `@fluentui/react-icons`, `date-fns`, `shadcn/ui` primitives, internal `@/lib/colors`  
**Storage**: N/A (read-only data from existing REST APIs via `GetContacts*` utilities)  
**Testing**: Existing Jest/Vitest + React Testing Library setup (extend if new logic requires coverage)  
**Target Platform**: Web (desktop-first responsive layout)  
**Project Type**: Single-page web application (src/ driven)  
**Performance Goals**: Keep contact list interactions 60fps; tooltip render ≤16ms per card  
**Constraints**: Maintain current bundle size (no new heavy deps), keep indicator accessible (focus + keyboard), preserve outreach-cooldown logic  
**Scale/Scope**: Impacts `ContactListSimple` component, supporting types, and optional helper modules

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Constitution file is still template-only (no enforceable principles). Gate automatically passes but note that governance should be defined later.

## Project Structure

### Documentation (feature directory)

```text
specs/001-contact-card-indicators/
├── plan.md          # This file
├── research.md      # Phase 0 findings
├── data-model.md    # Derived entities/structures
├── quickstart.md    # How to run/verify branch
├── contracts/       # (optional) document interaction payload assumptions
└── tasks.md         # Created by /speckit.tasks
```

### Source Code (repository root)

```text
src/
├── components/
│   └── contact/
│       ├── ContactListSimple.tsx      # primary implementation target
│       └── cards/ContactDMsCard.tsx   # ensure consistency
├── lib/colors.ts                      # outreach color helpers
├── types/index.ts                     # Contact interface additions
└── utils/indexedDB.ts                 # no change but referenced for context

tests/
└── components/contact/*.test.tsx      # add regression coverage for formatter helpers
```

**Structure Decision**: The feature is confined to the existing React SPA (`src/`). No new packages or backends are needed; we will adjust components, shared helpers, and TypeScript types in-place.

## Phase 0 – Research & Clarifications

1. Confirm available interaction channels in `lastActivityTime` (email, dm, meeting, call, videoNote, voiceNote) and ensure backend populates them as ISO strings.
2. Identify Fluent UI icon mapping + color tokens that align with stage colors (green/yellow/red). Document fallback behavior when data missing.
3. Accessibility: define keyboard/focus behavior for the pill + tooltip (use existing Popover primitives with `asChild`).

**Deliverable**: `research.md` (see file for decisions and alternatives).

## Phase 1 – Design & Contracts

1. **Data model**: Describe the derived `ContactInteractionSummary` and `StageIndicator` helpers plus any additions to the `Contact` type.
2. **Contracts**: No new backend endpoints; document expected shape of `lastActivityTime` in `/contracts/contact-interactions.md` for future backend alignment.
3. **Quickstart**: Provide steps to checkout branch, install deps, run `npm run dev`, and validate the hover UI.
4. **Agent Context**: Run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType windsurf` after documentation is written so the AI context includes the new plan.

## Phase 2 – Implementation Overview (preps for /speckit.tasks)

- Update `ContactListSimple.tsx` to derive stage color + interaction list, render pill, and build tooltip.
- Ensure `Contact` type (`src/types/index.ts`) has optional `lastActivityTime` object.
- Add helpers for time formatting, icon mapping, and stage indicator logic; consider extracting into `src/components/contact/utils.ts` if logic grows.
- Write unit tests for interaction formatting helpers (e.g., convert ISO string to relative label + absolute time).
- Manual QA checklist: verify stage filters, hover tooltip, keyboard support, responsive layout.

## Complexity Tracking

No constitution violations. Feature stays within existing component tree; no extra projects or patterns introduced.
