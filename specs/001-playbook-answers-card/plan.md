# Implementation Plan: Playbook Answers Card

**Branch**: `001-playbook-answers-card` | **Date**: 2026-02-09 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-playbook-answers-card/spec.md`

## Summary

Add a "Playbook Answers" card to the Meeting Detail page, positioned after the Meeting Summary card. The card displays playbook questions grouped by stage via a dropdown, shows answers from the `/735CBBE5` analysis API with visual indicators (strikethrough + green checkbox for answered questions), and renders three placeholder chip buttons for future status tracking. The implementation is entirely frontend — a new React component consuming existing API endpoints and playbook data already available in MeetingDetail state.

## Technical Context

**Language/Version**: TypeScript 5.x (Vite + React 18)  
**Primary Dependencies**: React, Lucide React (icons), TailwindCSS, shadcn/ui, react-spinners  
**Storage**: N/A (data from API; no local persistence needed for this card)  
**Testing**: Manual testing (no automated test framework configured in project)  
**Target Platform**: Web (modern browsers)  
**Project Type**: Web application (single SPA)  
**Performance Goals**: Card renders within 3s of page load; stage switching < 200ms  
**Constraints**: Must not regress existing MeetingDetail functionality; must follow Teams design system  
**Scale/Scope**: Single card component; 0–100+ questions per playbook; integrates into existing 4700-line MeetingDetail.tsx

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project constitution is not yet configured (template placeholders only). No gates to evaluate. **PASS** — proceeding with standard best practices:

- ✅ New component follows existing patterns in `src/components/meetings/`
- ✅ Uses existing type definitions from `src/types/index.ts`
- ✅ Reuses existing API infrastructure (`API_BASE_URL`, auth token pattern)
- ✅ Follows Teams design system styling conventions
- ✅ No new dependencies required

## Project Structure

### Documentation (this feature)

```text
specs/001-playbook-answers-card/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── playbook-answers-api.md
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── meetings/
│       ├── MeetingDetail.tsx          # Modified: add PlaybookAnswersCard below MeetingSummaryCard
│       └── PlaybookAnswersCard.tsx    # NEW: standalone card component
└── types/
    └── index.ts                       # No changes needed (types already exist)
```

**Structure Decision**: Single new component file `PlaybookAnswersCard.tsx` in the existing `src/components/meetings/` directory. The component is imported and rendered inside `MeetingDetail.tsx` after the `<MeetingSummaryCard>`. This follows the same pattern as `MeetingSummaryCard`, `SuccessStoriesCard`, and `SoundBitesCard` which are all separate files rendered within MeetingDetail.
