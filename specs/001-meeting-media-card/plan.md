# Implementation Plan: Meeting Media Card

**Branch**: `001-meeting-media-card` | **Date**: 2026-04-24 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-meeting-media-card/spec.md`

## Summary

Add a `MeetingMediaCard` React component to the Meeting Detail page that fetches transcript, audio, and video URLs from the `A7F2C913` API endpoint and renders a compact card with an expandable inline media player. The card supports streaming video/audio via native HTML5 players and adapts to light/dark theme via Tailwind CSS design tokens.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Tailwind CSS 3, shadcn/ui (Radix), Lucide React icons, native fetch
**Storage**: N/A (no caching — media URLs are signed and may expire)
**Testing**: Playwright E2E (end of phase)
**Target Platform**: Web browser (Chrome/Firefox/Safari)
**Project Type**: React web application — single new component + MeetingDetail integration
**Performance Goals**: Card appears within the same page load as other meeting detail cards; media streams without full file download
**Constraints**: No new Context providers; no axios; no IndexedDB caching; use MEETINGS_DATA_API_BASE_URL from `src/lib/utils.ts`
**Scale/Scope**: 1 new file, 1 modified file

## Constitution Check

*No project-specific constitution is defined — applying CLAUDE.md standards as guardrails.*

| Gate | Status | Notes |
|------|--------|-------|
| No axios — use native fetch | PASS | native fetch with authToken header |
| No new Context providers | PASS | Local useState only |
| Use MEETINGS_DATA_API_BASE_URL | PASS | Imported from src/lib/utils.ts |
| Use cn() for Tailwind classes | PASS | Imported from @/lib/utils |
| shadcn/ui components | PASS | Card, Button from src/components/ui/ |
| No hardcoded API URLs | PASS | Config-driven via MEETINGS_DATA_API_BASE_URL |
| Light + dark mode | PASS | Tailwind dark: variants + CSS design tokens |

## Project Structure

### Documentation (this feature)

```text
specs/001-meeting-media-card/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── api-contract.md  # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/components/meetings/
├── MeetingMediaCard.tsx     # NEW: Media card component
└── MeetingDetail.tsx        # MODIFIED: import + render MeetingMediaCard
```

**Structure Decision**: Single new component co-located with other meeting components. No new subdirectories, hooks, or context needed.

## Complexity Tracking

No constitution violations. No complexity justification required.