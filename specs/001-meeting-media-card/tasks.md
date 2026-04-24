# Tasks: Meeting Media Card — Transcript, Audio & Video Player

**Input**: Design documents from `/specs/001-meeting-media-card/`
**Prerequisites**: plan.md ✓ spec.md ✓ research.md ✓ data-model.md ✓ contracts/ ✓ quickstart.md ✓
**Branch**: `001-meeting-media-card`
**Jira**: SAL-131 Stage 2

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Tests: Not explicitly requested — omitted

---

## Phase 1: Setup

**Purpose**: Branch is already created. Verify build is clean before writing any code.

- [ ] T001 Verify `npx tsc --noEmit` passes with no errors on branch `001-meeting-media-card`
- [ ] T002 Verify `npm run build` completes successfully with no errors

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: TypeScript types and data structures needed by all phases.

- [ ] T003 Add `MeetingMediaStatus` type and `MeetingMediaData` interface to `src/types/index.ts`

  ```typescript
  // Add to src/types/index.ts
  export type MeetingMediaStatus = "ready" | "processing" | "unavailable";

  export interface MeetingMediaData {
    transcriptUrl: string | null;
    audioUrl: string | null;
    videoUrl: string | null;
    status: MeetingMediaStatus;
  }
  ```

---

## Phase 3: US1 — View Media Links Card

**Story Goal**: A sales rep opens a meeting detail page and sees the Recording & Transcript card with a transcript link and recording row.

**Independent Test**: Open any past meeting detail page → the "Recording & Transcript" card appears in the grid. If transcript URL is present, clicking it opens a new tab. If absent, it shows "Not available".

- [ ] T004 [US1] Create `src/components/meetings/MeetingMediaCard.tsx` — component shell with `MeetingMediaCardProps` interface and `useState` for fetch state (`loading`, `data`, `error`)
- [ ] T005 [US1] In `MeetingMediaCard.tsx` — implement `fetchMediaData` using `GET {MEETINGS_DATA_API_BASE_URL}/api/v1/A7F2C913?callID={meetingId}` with `authToken` header from localStorage; handle 200, non-200, and thrown errors
- [ ] T006 [US1] In `MeetingMediaCard.tsx` — implement loading state: render 2 `<Skeleton>` rows (transcript row + recording row) from `@/components/ui/skeleton`
- [ ] T007 [US1] In `MeetingMediaCard.tsx` — implement card header with Lucide `Video` icon and "Recording & Transcript" title using `bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT` classes (matching `MeetingSummaryCard` style)
- [ ] T008 [US1] In `MeetingMediaCard.tsx` — implement Transcript row: when `transcriptUrl` is set show a `<a href={transcriptUrl} target="_blank" rel="noopener noreferrer">` link with `FileText` icon; when null show muted "Not available" text
- [ ] T009 [US1] In `MeetingMediaCard.tsx` — implement Recording row: show label with `Headphones` icon + `ChevronDown`/`ChevronUp` expand button when `audioUrl` or `videoUrl` is set; show muted "Not available" when both are null
- [ ] T010 [US1] In `MeetingDetail.tsx` — import `MeetingMediaCard` and insert `<div className="break-inside-avoid mb-4"><MeetingMediaCard meetingId={id} /></div>` above the `MeetingSummaryCard` block in column 1

---

## Phase 4: US2 — Expand Inline Media Players

**Story Goal**: Clicking the expand button opens an inline panel with streaming video and audio players.

**Independent Test**: Click the expand/collapse icon on the Recording row → inline panel opens with video player (if videoUrl) and audio player (if audioUrl). Click again → panel closes and playback stops.

- [ ] T011 [US2] In `MeetingMediaCard.tsx` — add `expanded` state (`useState(false)`); wire the expand button `onClick` to toggle it; rotate `ChevronDown` → `ChevronUp` when expanded
- [ ] T012 [US2] In `MeetingMediaCard.tsx` — implement expanded panel: conditionally render `{expanded && ( ... )}` below the Recording row containing the video and audio players
- [ ] T013 [US2] In `MeetingMediaCard.tsx` — inside expanded panel: when `videoUrl` is set, render `<video key={videoUrl} controls preload="metadata" className="w-full rounded-md bg-black"><source src={videoUrl} /></video>`
- [ ] T014 [US2] In `MeetingMediaCard.tsx` — inside expanded panel: when `audioUrl` is set, render `<audio key={audioUrl} controls preload="metadata" className="w-full"><source src={audioUrl} /></audio>`
- [ ] T015 [US2] In `MeetingMediaCard.tsx` — when both `videoUrl` and `audioUrl` are null and panel is expanded, show "No recording available" muted message instead of players
- [ ] T016 [US2] In `MeetingMediaCard.tsx` — add smooth open/close visual: wrap expanded panel in `<div className="mt-3 space-y-3 border-t border-input pt-3">` for visual separation; unmounting via `{expanded && ...}` stops playback automatically

---

## Phase 5: US3 — Processing / Unavailable / Error States

**Story Goal**: Card correctly handles all non-ready states — processing, unavailable, and API errors.

**Independent Test**: Mock API response with `status: "processing"` → both rows show "Processing" badge. Mock error → error message shown, no crash.

- [ ] T017 [US3] In `MeetingMediaCard.tsx` — implement `status === "processing"` branch: render both transcript and recording rows with a `<span className="text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full">Processing</span>` badge and no links/buttons
- [ ] T018 [US3] In `MeetingMediaCard.tsx` — implement `status === "unavailable"` branch: render both rows showing muted "Not available" text (non-interactive)
- [ ] T019 [US3] In `MeetingMediaCard.tsx` — implement error state: when `error !== null`, render a muted inline message `<p className="text-xs text-muted-foreground">Recording data unavailable</p>` — no toast, no crash, card still renders
- [ ] T020 [US3] In `MeetingMediaCard.tsx` — guard against `meetingId` being undefined: if `!meetingId`, skip fetch and show unavailable state immediately

---

## Phase 6: US4 — Light & Dark Mode

**Story Goal**: Card renders correctly in both light and dark themes.

**Independent Test**: Toggle app theme → card and expanded panel update correctly with no hardcoded colors visible.

- [ ] T021 [US4] In `MeetingMediaCard.tsx` — audit all className strings: replace any hardcoded color values with Tailwind design tokens (`bg-card`, `border-input`, `text-foreground`, `text-muted-foreground`)
- [ ] T022 [US4] In `MeetingMediaCard.tsx` — add `dark:` variants to Processing badge and any status-specific colors (e.g., `bg-amber-100 dark:bg-amber-900/30`, `text-amber-700 dark:text-amber-400`)
- [ ] T023 [US4] In `MeetingMediaCard.tsx` — wrap video player in `<div className="rounded-md overflow-hidden bg-black dark:bg-black">` to ensure consistent video background in both modes; ensure audio player uses `w-full` with no hardcoded background

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final quality pass — type check, build, and consistency review.

- [ ] T024 Run `npx tsc --noEmit` — fix any TypeScript errors in `MeetingMediaCard.tsx` and `MeetingDetail.tsx`
- [ ] T025 Run `npm run build` — fix any build errors
- [ ] T026 [P] Verify `MeetingMediaCard.tsx` uses `cn()` from `@/lib/utils` for all conditional classNames (not inline ternaries concatenating strings)
- [ ] T027 [P] Verify existing meeting detail cards are unaffected: check `MeetingSummaryCard`, `PlaybookAnswersCard`, `PastMeetingsCard` still render normally
- [ ] T028 Commit: `git add src/components/meetings/MeetingMediaCard.tsx src/components/meetings/MeetingDetail.tsx src/types/index.ts && git commit -m "[subir] SAL-131: add MeetingMediaCard with transcript, audio, video player"`

---

## Dependency Graph

```
T001 → T002                     # Setup: type check before build
T003                            # Foundation: types (unblocks T004+)
T003 → T004 → T005 → T006 → T007 → T008 → T009 → T010    # US1
T010 → T011 → T012 → T013 → T014 → T015 → T016           # US2 (needs US1 card)
T016 → T017 → T018 → T019 → T020                          # US3 (needs card shell)
T020 → T021 → T022 → T023                                 # US4 (needs full component)
T023 → T024 → T025 → T026 → T027 → T028                  # Polish
```

## Parallel Execution Opportunities

| Story | Tasks that can run in parallel |
|-------|-------------------------------|
| US1 | T007, T008, T009 can be written in parallel (separate render blocks in same component) |
| US2 | T013, T014 (video player, audio player — separate elements) |
| US4 | T021, T022, T023 (styling passes on different elements) |
| Polish | T026, T027 (independent verification checks) |

## Implementation Strategy (MVP First)

| MVP | Phases | Delivers |
|-----|--------|---------|
| MVP 1 | Phase 1–3 (T001–T010) | Card visible in meeting detail with transcript link and recording row |
| MVP 2 | + Phase 4 (T011–T016) | Inline video + audio players on expand |
| Full | + Phases 5–7 (T017–T028) | All states, dark mode, polish, committed |

**Suggested MVP scope**: Phases 1–4 (US1 + US2) deliver the core user value. Phases 5–7 can follow immediately after.

---

**Total tasks**: 28
**Per story**: Setup 2 | Foundation 1 | US1 7 | US2 6 | US3 4 | US4 3 | Polish 5
