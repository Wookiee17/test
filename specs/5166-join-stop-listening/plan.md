# Implementation Plan: Meetings Join Button — Stop Listening State & Persistence

**Branch**: `5166-join-stop-listening` | **Date**: 2026-05-07 | **Spec**: [spec.md](spec.md)  
**Jira**: SAL-272

## Summary

Fix the meetings agenda card Join button on the home page so that after clicking "Join" it transitions to a clickable "Stop Listening" state, allows the user to stop recording from the same button, and persists that state across page refreshes via localStorage. The implementation is a focused refactor of `MeetingsPanel.tsx` — button state moves from the parent into each `MeetingCard`, backed by a `ButtonState` enum (`idle` / `joining` / `listening`) hydrated from localStorage on mount.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)  
**Primary Dependencies**: React 18, Tailwind CSS 3, shadcn/ui, Lucide React  
**Storage**: localStorage (`recording_{meetingId}`, `callId`)  
**Testing**: Playwright E2E  
**Target Platform**: Web browser (React SPA, Vite 5 + SWC)  
**Project Type**: Web application (frontend only)  
**Performance Goals**: Button state transition <200ms (SC-002); "Stop Listening" restored on refresh within initial render (SC-003)  
**Constraints**: No new dependencies; single file change (`MeetingsPanel.tsx`); no backend API call for stop action  
**Scale/Scope**: Affects one component; one meeting active at a time in practice

## Constitution Check

*Constitution.md is a blank template (not yet filled in for this project). No gates to check.*

## Project Structure

### Documentation (this feature)

```text
specs/5166-join-stop-listening/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (only file changed)

```text
src/components/askVivi/home/
└── MeetingsPanel.tsx    # Refactored: ButtonState enum, per-card state, stop handler
```

**Structure Decision**: Single-file frontend change. No new files, no new routes, no new components. All changes are scoped to `MeetingsPanel.tsx`.
