# Tasks: Fix UI Encoding Corruption and Empty State Icon

**Input**: Design documents from `/specs/001-fix-ui-bugs/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓

**Tests**: No test tasks — not requested in spec. Verification is visual (browser) + TypeScript compile check.

**Organization**: 2 user stories, 2 files, minimum-line changes. No setup or foundational phase required — all changes are isolated, targeted replacements in existing components.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Exact file paths included in all descriptions

---

## Dependency Graph

```
T001 (US1) ──┐
              ├── T003 (verify)
T002 (US2) ──┘
```

Both T001 and T002 are **fully independent** — they touch different files with no shared state.

---

## Phase 3: User Story 1 — Clean Separator in Versions Panel (Priority: P1) 🎯 MVP

**Goal**: Replace the double-encoded bullet bytes in `VersionsPanel.tsx` with a JSX Unicode escape so the author/timestamp separator renders correctly.

**Independent Test**: Open Prompts page → expand any prompt → open Versions panel → confirm each version entry shows `[author] • [timestamp]` with no garbled characters.

### Implementation for User Story 1

- [x] T001 [P] [US1] In `src/components/prompts/VersionsPanel.tsx` line 63, replace `<span>â€¢</span>` (corrupted bytes `c3 a2 e2 82 ac c2 a2`) with `<span>{'\u2022'}</span>`

**Checkpoint**: Versions panel entries render `System • 2 months ago` with clean separator. TypeScript compiles with no errors.

---

## Phase 4: User Story 2 — Correct Icon in DM Templates Empty State (Priority: P2)

**Goal**: Replace the double-encoded emoji bytes in `DMManager.tsx` empty state with a proper `MessageSquare` lucide-react icon component.

**Independent Test**: Open DM Templates page with no template selected → confirm the empty state shows a recognizable `MessageSquare` icon inside the circular placeholder, with no garbled characters.

### Implementation for User Story 2

- [x] T002 [P] [US2] In `src/components/dms/DMManager.tsx`: add `MessageSquare` to the existing lucide-react import (currently none — check imports at top of file and add `import { MessageSquare } from 'lucide-react'` if not present)
- [x] T003 [US2] In `src/components/dms/DMManager.tsx` line 281, replace `<span className="text-xs">ðŸ"§</span>` (corrupted bytes `c3 b0 c5 b8 e2 80 9c c2 a7`) with `<MessageSquare className="w-8 h-8 text-muted-foreground" />` (depends on T002)

**Checkpoint**: DM Templates empty state shows a clean `MessageSquare` icon. TypeScript compiles with no errors (`npx tsc --noEmit`).

---

## Final Phase: Polish & Verification

**Purpose**: Confirm both fixes are correct, no regressions introduced, build passes.

- [x] T004 Run `npx tsc --noEmit` and confirm zero type errors introduced by the changes
- [x] T005 Run `npm run build` and confirm clean production build

---

## Dependencies

| Task | Depends On | Reason |
|------|-----------|--------|
| T001 | — | No dependencies, standalone replacement |
| T002 | — | No dependencies, adds import |
| T003 | T002 | Needs `MessageSquare` import to exist first |
| T004 | T001, T003 | Type check after all changes |
| T005 | T004 | Build after type check passes |

## Parallel Execution

T001 and T002 can execute simultaneously (different files):

```
Parallel track A: T001 → T004
Parallel track B: T002 → T003 → T004
Final: T005
```

## Implementation Strategy

**MVP** (User Story 1 only): Complete T001 → T004 → T005
- Fixes the most pervasive issue (affects every Versions panel view)
- Safe to ship independently

**Full fix**: All tasks T001–T005
- Both corrupted sequences resolved
- Verified via type check and build
