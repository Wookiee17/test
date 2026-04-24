# Tasks: Daily Agenda Phase 2 Enhancements

**Input**: Design documents from `/specs/001-agenda-phase2/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅, quickstart.md ✅

**Organization**: Tasks grouped by user story — each story independently implementable and testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story label (US1, US2, US3)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing codebase structure and confirm files to be modified exist as expected.

- [X] T001 Verify `src/components/askVivi/home/` folder structure matches plan.md (types.ts, MeetingsPanel.tsx, CrmPanel.tsx all present)
- [X] T002 Verify `src/components/askVivi/AskViviHome.tsx` exists and contains the 4 panel grid with `min-h-[200px]`
- [X] T003 Verify API response shape matches data-model.md — contacts/accounts/deals each have `meeting_times` array in live response

**Checkpoint**: All 5 source files confirmed present and matching expected structure — proceed to Phase 2.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add `meeting_times` to TypeScript types + create shared filter utility. MUST complete before all user story phases.

**⚠️ CRITICAL**: All user story phases depend on these types and utilities being in place first.

- [X] T004 Add `meeting_times?: { start: string; end: string }[]` field to `AgendaContact` interface in `src/components/askVivi/home/types.ts`
- [X] T005 [P] Add `meeting_times?: { start: string; end: string }[]` field to `AgendaAccount` interface in `src/components/askVivi/home/types.ts`
- [X] T006 [P] Add `meeting_times?: { start: string; end: string }[]` field to `AgendaDeal` interface in `src/components/askVivi/home/types.ts`
- [X] T007 Create `src/components/askVivi/home/agendaUtils.ts` with exported function `isPastMeeting(end: string | undefined): boolean` — returns `false` (show) if end is missing or unparseable (`isNaN`), returns `true` (hide) if `new Date(end).getTime() < Date.now()`
- [X] T008 Add exported function `hasActiveMeetingTime(meetingTimes: { start: string; end: string }[] | undefined): boolean` to `src/components/askVivi/home/agendaUtils.ts` — returns `false` (hide) if array is empty/undefined or all slot ends have passed, returns `true` (show) if any slot end >= now

**Checkpoint**: `agendaUtils.ts` created, both functions exported, all three CRM types updated with `meeting_times`. Run `npx tsc --noEmit` — no type errors.

---

## Phase 3: User Story 1 — Hide Past Meetings & CRM Items (Priority: P1) 🎯 MVP

**Goal**: Meeting cards and their linked CRM items (contacts, accounts, deals) disappear from the agenda once the meeting's end time has passed.

**Independent Test**: Set current time mentally past all meetings' end times, open agenda — all meetings panel and all CRM panels show empty state.

### Implementation for User Story 1

- [X] T009 [US1] Import `isPastMeeting` from `./agendaUtils` in `src/components/askVivi/home/MeetingsPanel.tsx`
- [X] T010 [US1] Filter meetings array in `MeetingsPanel.tsx` before render: `const meetings = data?.meetings?.filter((m) => !isPastMeeting(m.end))` — replace existing `const meetings = data?.meetings` line
- [X] T011 [US1] Import `hasActiveMeetingTime` from `./agendaUtils` in `src/components/askVivi/home/CrmPanel.tsx`
- [X] T012 [US1] After building `records` array in `CrmPanel.tsx`, add filter for `type === 'people'`: filter contacts using `hasActiveMeetingTime(data?.contacts.find(c => c.id === record.id)?.meeting_times)` — store result as `filteredRecords`
- [X] T013 [US1] Extend `filteredRecords` filter in `CrmPanel.tsx` for `type === 'accounts'`: use `hasActiveMeetingTime((data?.accounts.find(a => a.id === record.id) as any)?.meeting_times)`
- [X] T014 [US1] Extend `filteredRecords` filter in `CrmPanel.tsx` for `type === 'deals'`: use `hasActiveMeetingTime((data?.deals.find(d => d.id === record.id) as any)?.meeting_times)`
- [X] T015 [US1] Replace all uses of `records` with `filteredRecords` in `CrmPanel.tsx` — empty state check, list render

**Checkpoint**: With a past meeting's data, meetings panel and all three CRM panels show empty state. With a future meeting, all items remain visible. Run `npx tsc --noEmit`.

---

## Phase 4: User Story 2 — 5-Item Scrollable Cap & Dynamic Card Height (Priority: P2)

**Goal**: Each panel list shows max 5 items; card height shrinks to fit fewer items; overflow items accessible via scroll.

**Independent Test**: Load an agenda with 7 meetings (all upcoming). Only 5 are visible without scrolling; scrolling reveals meetings 6 and 7. A 3-item list card is visually shorter than a 5-item list card.

### Implementation for User Story 2

- [X] T016 [US2] In `src/components/askVivi/home/MeetingsPanel.tsx`, replace the list wrapper `div` className from `"flex flex-col gap-2 overflow-y-auto flex-1 min-h-0 scrollbar-none"` to `"flex flex-col gap-2 overflow-y-auto max-h-[312px] scrollbar-none"` (312px = 5 × 56px item + 4 × 8px gap)
- [X] T017 [US2] In `src/components/askVivi/home/CrmPanel.tsx`, replace the list wrapper `div` className from `"flex flex-col gap-1 overflow-y-auto flex-1 min-h-0 scrollbar-none"` to `"flex flex-col gap-1 overflow-y-auto max-h-[176px] scrollbar-none"` (176px = 5 × 32px row + 4 × 4px gap)
- [X] T018 [US2] In `src/components/askVivi/AskViviHome.tsx`, remove `min-h-[200px]` from all 4 panel card container divs (Accounts, People, Deals, Meetings) — keep all other classes unchanged

**Checkpoint**: With 7 meetings, card stops growing after 5; scroll within list reveals remaining items. With 2 meetings, card is visibly shorter. Run `npx tsc --noEmit`.

---

## Phase 5: User Story 3 — Deal Logo Display (Priority: P3)

**Goal**: Deal rows in the agenda CRM panel display the logo from the API response; null/missing logos show a fallback icon.

**Independent Test**: Load agenda with at least one deal that has a `logo` URL in the API response — circular logo image appears left of the deal name. For a deal with null logo, the Handshake fallback icon appears.

### Implementation for User Story 3

- [X] T019 [US3] Verify in `src/components/askVivi/home/CrmPanel.tsx` that deals mapping already sets `pic: (d.logo as string) || null` (line ~90) — confirm no change needed in the mapping
- [X] T020 [US3] Verify in `CrmPanel.tsx` that `CrmRow` renders `<img src={pic}>` when `pic` is truthy and fallback `icon` when `pic` is null/falsy — confirm this already covers the deal logo requirement
- [X] T021 [US3] Add `onError` handler to the `<img>` element in `CrmRow` in `src/components/askVivi/home/CrmPanel.tsx` to hide the broken image and show fallback icon when logo URL fails to load: `onError={(e) => { e.currentTarget.style.display = 'none'; }}`

> Note: T019 and T020 are verification-only tasks. If the mapping and render are confirmed as-is, only T021 requires a code change.

**Checkpoint**: Deal with valid logo URL shows circular logo. Deal with null logo shows Handshake icon. Deal with broken URL shows Handshake icon (no broken image placeholder). Run `npx tsc --noEmit`.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, edge case verification, and commit.

- [X] T022 [P] Run `npx tsc --noEmit` — confirm zero type errors across all modified files
- [X] T023 [P] Run `npm run build` — confirm clean production build
- [ ] T024 Manually test edge case: meeting with missing `end` field — confirm meeting stays visible (fail-safe from FR-004)
- [ ] T025 [P] Manually test edge case: contact linked to 2 meetings (1 past, 1 upcoming) — confirm contact stays visible (has 1 active slot per FR-002)
- [ ] T026 Manually test all 9 scenarios from `specs/001-agenda-phase2/quickstart.md` test scenarios table
- [X] T027 Commit all changes: `[subir] agenda phase2: hide past items, scroll cap, deal logo`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user story phases
- **Phase 3 (US1)**: Depends on Phase 2 — no dependency on US2 or US3
- **Phase 4 (US2)**: Depends on Phase 2 — no dependency on US1 or US3
- **Phase 5 (US3)**: Depends on Phase 2 — no dependency on US1 or US2
- **Phase 6 (Polish)**: Depends on all desired user story phases complete

### User Story Dependencies

- **US1 (P1)**: Independent after Phase 2 — touches `MeetingsPanel.tsx`, `CrmPanel.tsx`
- **US2 (P2)**: Independent after Phase 2 — touches `MeetingsPanel.tsx`, `CrmPanel.tsx`, `AskViviHome.tsx`
- **US3 (P3)**: Independent after Phase 2 — touches `CrmPanel.tsx` only

> ⚠️ US1 and US2 both modify `MeetingsPanel.tsx` and `CrmPanel.tsx`. If parallelising, assign both to the same developer or coordinate carefully to avoid merge conflicts.

### Within Each User Story

- Type utility (Phase 2) before filter usage (Phase 3/4)
- Filter implementation before scroll cap (both modify same files but different concerns)
- All user stories before polish

### Parallel Opportunities

- T004, T005, T006 can run in parallel (same file, but non-overlapping lines — coordinate)
- T007 and T004–T006 can run in parallel (different files)
- T009–T010 (US1 meetings) and T011–T015 (US1 CRM) can run in sequence within US1
- T016 (US2 meetings cap) and T017 (US2 CRM cap) can run in parallel
- T022 and T023 can run in parallel in Phase 6

---

## Parallel Example: Phase 2 (Foundational)

```
Parallel: T004 + T005 + T006  → update types.ts (coordinate on same file)
Parallel: T007 + T008          → build agendaUtils.ts (sequential — T008 adds to T007's file)
```

## Parallel Example: Phase 4 (US2 — Scroll Cap)

```
Parallel: T016 (MeetingsPanel cap) + T017 (CrmPanel cap)  → different components
Sequential: T018 (AskViviHome height)                      → after T016/T017 confirmed
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification
2. Complete Phase 2: Foundational — types + utilities
3. Complete Phase 3: US1 — hide past meetings + CRM items
4. **STOP and VALIDATE**: Empty agenda after all meetings end, items reappear for future meetings
5. Deploy/demo if approved

### Incremental Delivery

1. Phase 1 + Phase 2 → utilities and types ready
2. Phase 3 (US1) → hide past items working ✅
3. Phase 4 (US2) → scroll cap + dynamic height ✅
4. Phase 5 (US3) → deal logos confirmed/hardened ✅
5. Phase 6 → final QA + commit

### Single Developer Sequence

```
T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008
→ T009 → T010 → T011 → T012 → T013 → T014 → T015   (US1)
→ T016 → T017 → T018                                  (US2)
→ T019 → T020 → T021                                  (US3)
→ T022 → T023 → T024 → T025 → T026 → T027            (Polish)
```

---

## Notes

- **[P]** tasks = different files or non-conflicting changes, can run in parallel
- **[Story]** label maps each task to its user story for traceability
- US1 and US2 both touch `CrmPanel.tsx` — coordinate if parallelising
- Deal logo (US3) is largely a verification task — the mapping already exists in `CrmPanel.tsx`
- Run `npx tsc --noEmit` after each phase as a quick sanity check
- Commit after Phase 6 only (or after each phase if preferred)
