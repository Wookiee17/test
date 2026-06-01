# Implementation Plan: Deal Meeting Intelligence — Aggregated Meeting Synthesis on Deal Page

**Branch**: `feature/SAL-317-deal-meeting-intelligence` | **Date**: 2026-05-12 | **Spec**: [spec.md](./spec.md)
**Jira**: [SAL-317](https://saleslifejira.atlassian.net/browse/SAL-317)
**Input**: Feature specification from `specs/001-deal-meeting-intelligence/spec.md`

## Summary

Add a full-width **Meeting Intelligence** section to the Deal Detail page that calls the existing `B2E4C812` endpoint (already used today by the meeting page for upcoming-meeting prep summaries) and renders the returned `PrepSummary` payload. The work is mostly **refactor + integrate**: extract the inline meeting-prep JSX from `MeetingDetail.tsx` (lines ~3047–3264) into a standalone, prop-driven `MeetingPreparationCard` component, swap the meeting page over to it (verify no regression), then mount it on `DealView.tsx` with `title="Meeting Intelligence"` and a TanStack Query-backed fetch keyed on `["dealMeetingSynthesis", dealId]`. Two `trackEvent` calls instrument adoption.

## Technical Context

**Language/Version**: TypeScript 5 (`strict: false`)
**Primary Dependencies**: React 18, TanStack Query v5, shadcn/ui (Radix `Dialog`, `Skeleton`), Lucide React icons (`FileText`, `BookOpen`, `ListChecks`, `HelpCircle`, `MessageSquare`, `AlertTriangle`, `Maximize2`), Tailwind 3
**Storage**: TanStack Query in-memory cache (no IndexedDB persistence for this story)
**Testing**: Manual smoke + Playwright E2E at phase end (project convention)
**Target Platform**: Modern desktop browsers (Chromium / WebKit / Gecko). Mobile out of scope for this story.
**Project Type**: Web application (Vite + React SPA), single project root.
**Performance Goals**: Section visible on first paint within 3 s of Deal page becoming interactive (SC-001).
**Constraints**: Native `fetch` only (no axios), `authToken` header pattern, project base URL from `src/config/env.ts` (`CORE_API_BASE_URL`), no new context providers.
**Scale/Scope**: Single new component, one new hook, one DealView edit. Spec: 4 user stories, 15 functional requirements, 5 success criteria.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**No project-specific constitution exists** (`.specify/memory/constitution.md` is the unfilled template). The de facto governance document is `CLAUDE.md` at the project root, which the plan adheres to:

| Project Rule (CLAUDE.md) | Plan Compliance |
|--------------------------|-----------------|
| Native `fetch` with `authToken` header | ✅ Uses pattern from existing `B2E4C812` call in MeetingDetail. |
| TanStack Query v5 for server state | ✅ New query hook `useDealMeetingSynthesis`. |
| No new Context providers unless necessary | ✅ None introduced. |
| Use `cn()` for class names; shadcn/ui components | ✅ Existing inline JSX already uses both; extraction preserves them. |
| Co-locate hooks/utils inside feature folders | ✅ New hook lives under `src/components/deal/hooks/`; new card lives under `src/components/meetings/`. |
| `trackEvent()` for analytics | ✅ Two events specified in FR-015. |
| Use `API_ENDPOINTS` and env config | ✅ Existing endpoint ID `B2E4C812`; `CORE_API_BASE_URL` from `src/config/env.ts`. |
| Co-located cards/skeletons/utils | ✅ Card + its hook live next to its peers. |
| Don't strict-type the project | ✅ No `strict: true` flags introduced. |

**Result**: PASS (initial). Re-check after Phase 1 → PASS.

## Project Structure

### Documentation (this feature)

```text
specs/001-deal-meeting-intelligence/
├── plan.md              # This file
├── spec.md              # Feature spec (already finalized)
├── research.md          # Phase 0 output (this command)
├── data-model.md        # Phase 1 output (this command)
├── quickstart.md        # Phase 1 output (this command)
├── contracts/
│   └── B2E4C812.md      # Endpoint contract for the synthesis API
├── checklists/
│   └── requirements.md  # Spec quality checklist (from /specify)
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT in this command)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── meetings/
│   │   ├── MeetingDetail.tsx                  # MODIFIED — inline prep JSX removed, replaced with <MeetingPreparationCard />
│   │   └── MeetingPreparationCard.tsx         # NEW — extracted standalone card
│   ├── deal/
│   │   ├── DealView.tsx                       # MODIFIED — full-width row inserted below DealHeader, above 3-col grid
│   │   └── hooks/
│   │       └── useDealMeetingSynthesis.ts     # NEW — TanStack Query hook for B2E4C812 keyed by dealId
│   └── ui/                                    # (no changes; reuse Dialog, Skeleton)
├── types/
│   └── index.ts                               # MODIFIED — export PrepSummary, PrepActionItem types
├── utils/
│   └── tracking.ts                            # (no changes; consume existing trackEvent)
└── config/
    └── env.ts                                 # (no changes; CORE_API_BASE_URL exists)
```

**Structure Decision**: Single Vite-React SPA project. New component and hook are co-located with their domain peers per project convention. The card lives under `src/components/meetings/` (not under `deal/`) because it's a meetings-domain primitive used by both pages — the meeting page is the original owner, and physically locating the card in `meetings/` makes the symmetry obvious. The deal-specific query hook lives under `src/components/deal/hooks/` because it's a deal-page concern (its query key includes `dealId`).

## Phase Sequencing

Phase numbering matches [tasks.md](./tasks.md):

| Phase | Goal | Acceptance |
|-------|------|------------|
| Phase 1 — Setup | Verify clean baseline; locate Playwright suite path. | `npx tsc --noEmit` + `npm run build` clean on `develop`; Playwright path identified or scaffolding deferred. |
| Phase 2 — Foundational (Extract) | Pull the inline meeting-prep JSX out of `MeetingDetail.tsx` into a new `MeetingPreparationCard.tsx`. MeetingDetail switches to `<MeetingPreparationCard />`. | Meeting page renders identically (visual diff = none) for past, upcoming, and edge-case meetings. |
| Phase 3 — US1 (MVP — Deal hook + mount) | Add `useDealMeetingSynthesis(dealId)` — TanStack Query keyed by `["dealMeetingSynthesis", dealId]`, fetches `GET {CORE_API_BASE_URL}/B2E4C812?deal_id={dealId}`. Mount full-width row on DealView. | Deal page shows the section. Populated / loading / error states behave per FR-009, FR-010, FR-014. SC-001 (≤3 s) verified. |
| Phase 4 — US2 (Empty-state CTA) | Wire `emptyAction={{ label: "Schedule a meeting", onClick: <existing meeting-creation trigger> }}` on the DealView usage. Card shows text + CTA in empty state. | Jira AC5 satisfied — empty state prompts the user to schedule a meeting. |
| Phase 5 — US3 (Freshness) | Verify stale-while-revalidate, focus-refetch, mount-after-stale-refetch. | No loading flash on re-entry; Network refetch fires on focus. |
| Phase 6 — US4 (Access) | Verify the section inherits the deal's read-access gate; no new permission code. | Non-owner with read access sees the section identically. |
| Phase 7 — Analytics & Polish | Fire `deal_meeting_intelligence_viewed` and `deal_meeting_intelligence_expanded`. Cross-browser smoke, a11y, Playwright E2E. | Events visible in PostHog. SC-001 / SC-003 / SC-004 met. |

## Complexity Tracking

No constitutional violations to justify.

## Open Items (carried into implementation, not blocking)

- **`data.source` shape**: Spec (FR-004) treats this as the source of meeting count. Final mapping is confirmed at implementation time by hitting the live endpoint. If `data.source` is unsuitable, the "Based on N meetings" label is omitted rather than fabricated — no plan changes required.
- **Retry affordance** on error state: FR-009 calls it OPTIONAL. Not included in v1; can be added in a follow-up if QA / reps request it.
