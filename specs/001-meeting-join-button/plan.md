# Implementation Plan: Homepage Meeting Join Button

**Branch**: `001-meeting-join-button` | **Date**: 2026-04-21 | **Spec**: [spec.md](spec.md)
**Jira**: KAN-2704
**Input**: Feature specification from `specs/001-meeting-join-button/spec.md`

## Summary

Add a "Join" button to each meeting card in the homepage's Today's Agenda section. Clicking Join opens the meeting link (if available), launches the Mac recorder via `saleslifeaiapp://start` deep link, and calls the backend recording setup API with a playbook. If the user has one playbook it auto-selects; if multiple, a dropdown picker appears first.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, Lucide React (icons), shadcn/ui, native `fetch`
**Storage**: localStorage (recording state, playbook selection, callId)
**Testing**: Playwright E2E
**Target Platform**: Web (Vite 5 + SWC)
**Project Type**: SPA (Single Page Application)
**Performance Goals**: Under 2 seconds from click to meeting tab + recorder launch
**Constraints**: No new npm packages; reuse existing patterns from MeetingDetail.tsx
**Scale/Scope**: 4 files modified, 1 new utility file extracted

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file is an unfilled template — no active gates to enforce. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-meeting-join-button/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (empty — no external contracts)
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── askVivi/
│       └── home/
│           ├── MeetingsPanel.tsx     # MODIFY — add Join button to MeetingCard, fetch playbooks
│           ├── meetingUtils.ts       # NEW — extracted extractMeetingUrl(), getMeetingProviderInfo()
│           ├── useAgendaQuery.ts     # READ ONLY — existing agenda data hook
│           ├── agendaUtils.ts        # READ ONLY — existing utility
│           └── types.ts             # READ ONLY — AgendaMeeting type already has onlinemeetinglink
├── components/
│   └── meetings/
│       └── MeetingDetail.tsx        # READ ONLY — reference for extractMeetingUrl, deep link, API patterns
├── config/
│   └── env.ts                       # READ ONLY — API_BASE_URL, environment config
├── lib/
│   └── utils.ts                     # READ ONLY — API_ENDPOINTS, cn()
├── types/
│   └── index.ts                     # READ ONLY — PlaybookModel, PlaybookResponseModel types
└── utils/
    └── tracking.ts                  # READ ONLY — trackEvent() for analytics
```

**Structure Decision**: All new code lives in `src/components/askVivi/home/`. One new utility file (`meetingUtils.ts`) extracts shared functions from MeetingDetail.tsx. MeetingsPanel.tsx is the primary file modified.

## Phase Roadmap

### Phase 1: Extract Shared Utilities
- Extract `extractMeetingUrl()` and `getMeetingProviderInfo()` from MeetingDetail.tsx into `meetingUtils.ts`
- Update MeetingDetail.tsx to import from the new utility file (no behavior change)

### Phase 2: Add Join Button to MeetingCard
- Add playbook fetch logic inside MeetingsPanel (using existing API pattern from Dashboard)
- Add "Join" button to each MeetingCard with `e.stopPropagation()` to prevent card navigation
- Implement click handler: extract meeting URL → open in new tab → build deep link → fire `saleslifeaiapp://start` → call backend API `/36946D9B`
- Handle single playbook (auto-select) vs multiple playbooks (show picker dropdown)
- Disable button after click, re-enable on failure
- Track analytics event via `trackEvent()`

### Phase 3: Polish & Edge Cases
- Handle no-playbook case (toast warning, still launch recorder)
- Handle no-meeting-link case (skip window.open, still launch recorder)
- Verify button doesn't break card layout in 280px container
- Persist recording state to localStorage

## Complexity Tracking

No constitution violations — no complexity justification needed.
