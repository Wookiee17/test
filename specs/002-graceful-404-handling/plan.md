# Implementation Plan: Graceful 404 Error Handling

**Branch**: `002-graceful-404-handling` | **Date**: 2026-03-06 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-graceful-404-handling/spec.md`

## Summary

Add consistent 404 handling across all GET/read API calls so that 404 responses are treated as "no data found" (returning null or empty arrays) rather than errors. This prevents error toasts and error UI states from appearing when the backend returns 404 for expected scenarios. Existing special-case 404 logic (G010 detection, deal cache clearing) is preserved. Mutation endpoints continue to show 404 feedback to users.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, TanStack Query v5, shadcn/ui, Tailwind CSS 3
**Storage**: IndexedDB (custom wrapper at `src/utils/indexedDB.ts`) for client-side caching
**Testing**: Manual browser testing + Playwright (end of phase)
**Target Platform**: Web browser (SPA)
**Project Type**: Web application (React SPA)
**Performance Goals**: N/A — behavioral change only, no performance impact
**Constraints**: Must not break existing special-case 404 handlers; must not suppress real errors (5xx, network failures)
**Scale/Scope**: ~40+ files with `!response.ok` checks; ~15 files need 404-specific handling added

## Constitution Check

*Constitution not configured (template only). No gates to enforce.*

## Project Structure

### Documentation (this feature)

```text
specs/002-graceful-404-handling/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 research findings
├── data-model.md        # Error classification model
├── quickstart.md        # Developer quick reference
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (from /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── api/
│   ├── chatApi.ts          # Already handles 404 gracefully (line 138)
│   ├── filesApi.ts         # Needs 404 handling for GET operations
│   ├── promptsApi.ts       # Has 404 message mapping; callers need update
│   └── downloadApi.ts      # Needs 404 handling for download fetches
├── components/
│   ├── contact/
│   │   ├── ContactDetailPanel.tsx    # Needs 404 handling (3 fetch calls)
│   │   ├── cards/
│   │   │   ├── ContactDMsCard.tsx    # Already handles 404 (line 95)
│   │   │   ├── InteractionHistoryCard.tsx  # Already handles 404 (line 236)
│   │   │   └── EmailTemplatesCard.tsx      # Already handles 404/G010
│   │   └── hooks/
│   │       └── useContactCardData.ts  # Already preserves cache on error
│   ├── company/
│   │   ├── CompanyDetailsPanel.tsx   # Needs 404 handling
│   │   ├── CompanyMeetingsTab.tsx    # Needs 404 handling
│   │   ├── CompanyListSimple.tsx     # Already uses fallback (graceful)
│   │   └── orgChartComponents/
│   │       └── OrgChart.tsx          # Already handles 404/G010
│   ├── deal/
│   │   ├── DealView.tsx             # Keep error toast (mutation only)
│   │   └── hooks/
│   │       └── useDealCache.ts      # Already handles 404 (cache clearing)
│   ├── meetings/
│   │   ├── SoundBitesCard.tsx       # Needs 404 handling for reads
│   │   ├── PlaybookAnswersCard.tsx   # Needs 404 handling
│   │   └── hooks/
│   │       └── useMeetingCache.ts   # Needs review
│   ├── files/
│   │   └── FilesPageView.tsx        # Needs 404 handling for file list fetch
│   └── prompts/
│       └── PromptsPageView.tsx      # Needs 404 handling
├── pages/
│   └── Dashboard.tsx                # Already handles 404/G010; stock graph needs update
└── services/
    └── versionService.ts            # Needs 404 handling
```

**Structure Decision**: No new files or directories needed. All changes are modifications to existing fetch call sites, adding `if (response.status === 404) return null/[]` before the generic `!response.ok` check.

## Complexity Tracking

No constitution violations to justify.
