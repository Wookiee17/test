# Implementation Plan: Knowledge Base Upload/Submit Feedback

**Branch**: `001-kb-upload-toast` | **Date**: 2026-04-04 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-kb-upload-toast/spec.md`

## Summary

Add toast notifications to the knowledge base upload and URL submit flows so users receive immediate "Processing your data..." feedback and a subsequent "Processing completed" confirmation. The "in progress" toast persists until the operation resolves; the success toast auto-dismisses after ~3 seconds. Error states also show a toast. Additionally, remove the existing `scrollIntoView` behavior that auto-scrolls the page on upload/submit actions.

All changes are confined to a single file: `src/components/knowledge/KnowledgeDetailView.tsx`.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui toast system (`@/components/ui/use-toast`), native `fetch`
**Storage**: N/A (no data model changes)
**Testing**: Playwright E2E
**Target Platform**: Web (Vite 5 + SWC, served on port 3000)
**Project Type**: Web application (React SPA)
**Performance Goals**: Toast appears within 200ms of action trigger
**Constraints**: Use existing `toast()` from `@/components/ui/use-toast` — no new libraries
**Scale/Scope**: Single component modification (KnowledgeDetailView.tsx)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Constitution file is a blank template — no active principles defined.
- No gate violations. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-kb-upload-toast/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (N/A — no data model)
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (N/A — no external contracts)
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
└── components/
    └── knowledge/
        └── KnowledgeDetailView.tsx   ← only file modified
```

**Structure Decision**: Single-file change. No new files, no new components, no new abstractions. The existing `toast()` import pattern from `@/components/ui/use-toast` (already used across the codebase) is added to `KnowledgeDetailView.tsx`.

## Phase Roadmap

### Phase 1 — Toast + Scroll Fix (single phase, all P1+P2)

**Scope**: All user stories are implemented in one atomic change to `KnowledgeDetailView.tsx`.

| Task | Description | Story |
|------|-------------|-------|
| 1.1 | Add `toast` import from `@/components/ui/use-toast` | US1, US2 |
| 1.2 | In `handleFileUpload`: show "Processing your data..." toast on start, show "Processing completed" (auto-dismiss 3s) on success, show error toast on failure | US1 |
| 1.3 | In `handleUrlSubmit`: same toast pattern as 1.2 | US2 |
| 1.4 | Remove/guard the `scrollIntoView` `useEffect` that fires on group selection to prevent auto-scroll after upload/submit triggers a re-render | US3 |

**Exit criteria**: All 4 user stories' acceptance scenarios pass manually and via Playwright.
