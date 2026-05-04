# Tasks: Deal Page Past Activities — Provider Icon on Hover

**Input**: Design documents from `specs/001-activity-provider-icon/`
**Branch**: `001-activity-provider-icon`

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths included in every description

---

## Phase 1: Setup

**Purpose**: Verify shared UI primitive is available before implementation begins.

- [x] T001 Verify `src/components/ui/tooltip.tsx` exists in the project; if missing, add it via `npx shadcn@latest add tooltip`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Type layer changes that both the data pipeline and UI depend on. Must complete before any user story work begins.

**⚠️ CRITICAL**: T002 and T003 must be complete before T004–T010 can start.

- [x] T002 [P] Add `providerId?: string` to the `RawTimelineItem` interface in `src/components/deal/hooks/usePastActivities.ts` (lines 35–50)
- [x] T003 [P] Add `providerId?: string` to the `ContactTimelineItem` interface in `src/types/index.ts`

**Checkpoint**: Type layer ready — data pipeline and UI tasks can now proceed.

---

## Phase 3: User Story 1 — Provider Badge Visible on Hover (Priority: P1) 🎯 MVP

**Goal**: Activity items with a `providerId` show a small provider badge (Plug2 icon) on the activity icon circle when the user hovers the row. Badge is hidden by default and appears via CSS group-hover.

**Independent Test**: Open the deal page, find a Past Activities item, hover over it — a small badge icon should appear on the activity icon circle. Move cursor away — badge disappears. Hover the badge — a tooltip shows the providerId UUID.

- [x] T004 [US1] In `mapRawItem()` in `src/components/deal/hooks/usePastActivities.ts`, add `providerId: item.providerId` to the returned `ContactTimelineItem` object (after `typeEnum: item.type`)
- [x] T005 [US1] In `TimelineList` in `src/components/deal/ActivityDrawer.tsx`: ensure the outer row `<div>` already has `group` class unconditionally
- [x] T006 [US1] In `TimelineList` in `src/components/deal/ActivityDrawer.tsx`: add absolutely-positioned provider icon badge using Azure Blob URL `https://wcst01.blob.core.windows.net/provider/{providerId}.png`; visible on group-hover; guarded by `!!item.providerId`
- [x] T007 [US1] Provider icon image renders with onError fallback (hides image on broken src)
- [x] T008 [US1] No Plug2/Tooltip imports needed — uses provider image directly

**Checkpoint**: User Story 1 complete — provider badge visible on hover for items with `providerId`.

---

## Phase 4: User Story 2 — No Badge When Provider ID Is Absent (Priority: P2)

**Goal**: Activity items without a `providerId` (CRM activities, etc.) show no badge, no tooltip, and no visual change on hover — identical to pre-feature behaviour.

**Independent Test**: Find a CRM activity (source=1) in the timeline. Hover over it. Confirm no badge or extra icon appears on the activity icon circle.

- [x] T009 [US2] In `src/components/deal/ActivityDrawer.tsx`: audit the provider badge render guard from T006 — confirm it uses `{item.providerId && <badge>}` (falsy check covering null, undefined, and empty string `""`); update to `{!!item.providerId && <badge>}` if needed to be explicit

**Checkpoint**: User Story 2 complete — no badge shown for items without providerId.

---

## Phase 5: User Story 3 — Provider Icon in Full Modal (Priority: P3)

**Goal**: The provider badge behaviour works identically in `PastActivitiesFullModal` as in the inline `PastActivitiesCard`.

**Independent Test**: Click "Show all activities" to open the full modal. Hover over an activity item with a `providerId`. Badge must appear. Hover over a CRM item. No badge.

- [x] T010 [US3] Read `src/components/deal/cards/PastActivitiesFullModal.tsx` — verified it uses `TimelineList` from `ActivityDrawer.tsx` (line 7+110); badge works automatically
- [x] T011 [US3] No changes needed to `PastActivitiesFullModal.tsx` — `TimelineList` is already used

**Checkpoint**: User Story 3 complete — provider badge works in both inline card and full modal.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T012 Run `npx tsc --noEmit` — no new errors from feature changes (pre-existing TS6305/TS6306 unrelated)
- [ ] T013 [P] Manual smoke test: verify badge appears on hover for Event activities (`source=3`, has `providerId`) and does not appear for CRM activities (`source=1`, no `providerId`)
- [ ] T014 Commit all changes: `[subir] deal past activities provider icon on hover`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 — T002 and T003 must be complete
- **US2 (Phase 4)**: Depends on Phase 3 (T006 must exist to audit the guard)
- **US3 (Phase 5)**: Depends on Phase 3 (badge implementation must exist before verifying modal parity)
- **Polish (Phase 6)**: Depends on all story phases

### User Story Dependencies

- **US1 (P1)**: Start after Phase 2 — no story dependencies
- **US2 (P2)**: Start after US1 implementation — audits existing guard
- **US3 (P3)**: Start after US1 implementation — verifies shared component usage

### Parallel Opportunities

- T002 and T003 (Phase 2) run in parallel — different files
- T005, T006, T007, T008 (Phase 3) are sequential on `ActivityDrawer.tsx`
- T012 and T013 (Phase 6) run in parallel

---

## Implementation Strategy

### MVP (User Story 1 Only) — 5 tasks

1. Complete Phase 1 (T001)
2. Complete Phase 2 (T002 + T003 in parallel)
3. Complete Phase 3 (T004 → T005 → T006 → T007 → T008)
4. **VALIDATE**: Hover an activity item in the deal page — badge appears with tooltip

### Full Feature — 14 tasks

1. MVP above
2. Phase 4: T009 (guard audit)
3. Phase 5: T010 + T011 (modal parity)
4. Phase 6: T012 + T013 + T014

---

## Notes

- [P] = parallelizable (different files, no incomplete task dependency)
- All US1 tasks touch `ActivityDrawer.tsx` — must run sequentially
- T010 may make T011 unnecessary if `PastActivitiesFullModal` already uses `TimelineList`
- No new API calls, no new routes, no schema migrations
