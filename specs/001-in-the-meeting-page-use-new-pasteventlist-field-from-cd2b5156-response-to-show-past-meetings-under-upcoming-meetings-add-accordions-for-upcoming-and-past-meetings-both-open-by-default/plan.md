# Implementation Plan: Meeting List Past & Upcoming Accordions
 
**Branch**: `001-in-the-meeting-page-use-new-pasteventlist-field-from-cd2b5156-response-to-show-past-meetings-under-upcoming-meetings-add-accordions-for-upcoming-and-past-meetings-both-open-by-default` | **Date**: 2026-01-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/001-in-the-meeting-page-use-new-pasteventlist-field-from-cd2b5156-response-to-show-past-meetings-under-upcoming-meetings-add-accordions-for-upcoming-and-past-meetings-both-open-by-default/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add a second meeting group (Past meetings) to the meeting list page, using the new `pastEventList` field returned by the `/CD2B5156` API. Render two accordions (Upcoming meetings and Past meetings), both expanded by default, with independent expand/collapse behavior and safe empty states.

## Technical Context

**Language/Version**: TypeScript (React)  
**Primary Dependencies**: React 18, Vite, Radix UI (Accordion), shadcn/ui-style components  
**Storage**: N/A (no new persistence for this feature)  
**Testing**: NEEDS CLARIFICATION (no explicit test framework found in scripts; lint available via ESLint)  
**Target Platform**: Web application (browser)  
**Project Type**: Web application (single frontend under `src/`)  
**Performance Goals**: Keep meeting list responsive for typical volumes (no noticeable UI lag when toggling accordions)  
**Constraints**: Must not change existing meeting selection/navigation behavior; must not crash if `pastEventList` is missing/empty  
**Scale/Scope**: Meeting list sidebar rendering (Meetings page)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project constitution file currently contains placeholders (no concrete gates are defined). For this change, apply standard quality gates:
 
- No breaking changes to existing meeting list behavior
- UI remains stable under missing/empty `pastEventList`
- No new secrets or sensitive data added

## Project Structure

### Documentation (this feature)

```text
specs/001-in-the-meeting-page-use-new-pasteventlist-field-from-cd2b5156-response-to-show-past-meetings-under-upcoming-meetings-add-accordions-for-upcoming-and-past-meetings-both-open-by-default/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── meetings/
│   │   └── MeetingList.tsx
│   └── ui/
│       └── accordion.tsx
├── lib/
│   └── eventCache.ts
├── pages/
│   └── Dashboard.tsx
└── types/
    └── index.ts
```

**Structure Decision**: Single frontend web application under `src/`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
