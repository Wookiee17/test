# Tasks: Log Manual Activity from Contact Timeline Card

**Input**: Design documents from `specs/001-log-manual-activity/`
**Branch**: `001-log-manual-activity`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅ quickstart.md ✅

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks grouped by user story for independent implementation.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing structure before adding new files.

- [ ] T001 Confirm `src/components/contact/cards/ContactTimelineFeed.tsx` exists and note its card header JSX structure for icon placement
- [ ] T002 Confirm TanStack Query key used in `useContactTimelineData` hook (check `src/components/contact/cards/hooks/useContactTimelineData.ts` or equivalent) and record it for invalidation in T015

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create `activityApi.ts` — required by ALL user stories. No US work can begin until T007 passes.

**⚠️ CRITICAL**: This phase BLOCKS all user story phases.

- [ ] T003 Create `src/api/activityApi.ts` — add file with `authHeaders()` helper, `ActivityType` union type, `LogActivityRequest` interface, `LogActivityResponse` interface, and empty `activityApi` object export (see `src/api/releaseNotesApi.ts` for the exact pattern)
- [ ] T004 [P] Implement `activityApi.getEntityTypes()` in `src/api/activityApi.ts` — GET `{config.apis.main}/D8F4A291`, return `string[]`; catch all errors and return static fallback `['EMAIL', 'CALL', 'DM', 'MESSAGE']`
- [ ] T005 [P] Implement `activityApi.logActivity(data: LogActivityRequest)` in `src/api/activityApi.ts` — POST `{config.apis.main}/api/LinkedinOutreach/F3A1B290?appVersion={encodedVersion}`, include `authHeaders()`, `JSON.stringify(data)`, throw on `!res.ok`, return `LogActivityResponse`
- [ ] T006 [P] Implement `activityApi.searchActivityLogs(params: Record<string, string>)` in `src/api/activityApi.ts` — GET `{config.apis.main}/D4E5F6A7` with `URLSearchParams(params)` as query string, `authToken` header only (no Content-Type), throw on `!res.ok`, return `any`
- [ ] T007 Run `npx tsc --noEmit` and confirm `src/api/activityApi.ts` compiles with zero errors before proceeding

**Checkpoint**: `activityApi.ts` compiles — all user story phases can now begin.

---

## Phase 3: User Story 1 — Log Manual Activity from Timeline (Priority: P1) 🎯 MVP

**Goal**: Icon button in timeline card header opens dialog; user fills form and logs a manual activity; timeline refreshes on success.

**Independent Test**: Navigate to any contact page → click PlusCircle icon in timeline card → fill activityType + subject → submit → verify success toast appears and timeline card updates.

### Implementation for User Story 1

- [ ] T008 [P] [US1] Create `src/components/contact/cards/LogActivityDialog.tsx` — scaffold component with `LogActivityDialogProps` interface (`open: boolean`, `onOpenChange: (open: boolean) => void`, `contactId: string`, `onSuccess: () => void`); import shadcn/ui `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter`, `Button` from `@/components/ui/`
- [ ] T009 [US1] Add form state to `LogActivityDialog` in `src/components/contact/cards/LogActivityDialog.tsx` — `useState` for: `activityType` (default `'CALL'`), `subject` (default `''`), `body` (default `''`), `timeValue` (default current `HH:MM`), `isSubmitting` (default `false`), `subjectError` (default `''`); define `ACTIVITY_TYPES = ['EMAIL', 'CALL', 'DM', 'MESSAGE'] as const`
- [ ] T010 [US1] Implement subject validation in `LogActivityDialog` in `src/components/contact/cards/LogActivityDialog.tsx` — in submit handler, if `subject.trim() === ''` set `subjectError` to `'Subject is required'` and return early; clear `subjectError` on subject field change; render error text below subject input with `text-destructive text-sm` class
- [ ] T011 [US1] Implement `occurredAt` time picker in `LogActivityDialog` in `src/components/contact/cards/LogActivityDialog.tsx` — render `<input type="time">` bound to `timeValue`; display today's date as fixed read-only text beside it; build ISO string as `` `${new Date().toISOString().split('T')[0]}T${timeValue}:00Z` `` for submission; omit `occurredAt` from payload if timeValue is empty
- [ ] T012 [US1] Implement submit handler in `LogActivityDialog` in `src/components/contact/cards/LogActivityDialog.tsx` — call `activityApi.logActivity({ contactId, activityType, subject: subject.trim(), body: body || undefined, occurredAt })` inside `try/catch` with `isSubmitting` guard; on success: call `onSuccess()`, call `onOpenChange(false)`, show success toast via `useToast()`; on error: show error toast, keep dialog open, reset `isSubmitting` to `false`
- [ ] T013 [US1] Implement submit button loading state in `LogActivityDialog` in `src/components/contact/cards/LogActivityDialog.tsx` — set `disabled={isSubmitting}` and show `'Saving...'` text while `isSubmitting` is true; also add Cancel `Button` with `variant="outline"` that calls `onOpenChange(false)`
- [ ] T014 [US1] Add Log Activity icon button to `src/components/contact/cards/ContactTimelineFeed.tsx` — import `PlusCircle` from `lucide-react`; add `useState<boolean>` for `logDialogOpen`; render `<button onClick={() => setLogDialogOpen(true)} title="Log Activity" className="text-muted-foreground hover:text-foreground transition-colors"><PlusCircle className="h-4 w-4" /></button>` in the card header top-right area (alongside any existing header actions)
- [ ] T015 [US1] Wire `LogActivityDialog` in `src/components/contact/cards/ContactTimelineFeed.tsx` — import `LogActivityDialog` and `useQueryClient` from `@tanstack/react-query`; render `<LogActivityDialog open={logDialogOpen} onOpenChange={setLogDialogOpen} contactId={contactId} onSuccess={() => queryClient.invalidateQueries({ queryKey: [/* timeline key from T002 */] })} />`; reset dialog form state on close by adding `key={logDialogOpen ? 'open' : 'closed'}` to dialog or resetting state in `onOpenChange`

**Checkpoint**: US1 fully functional — icon visible, dialog opens/closes, form validates, activity logs, timeline refreshes, toasts appear.

---

## Phase 4: User Story 2 — Search and Filter Activity Logs (Priority: P2)

**Goal**: Filter controls inside timeline card let users narrow activity log results by type, date range, or keyword.

**Independent Test**: Navigate to a contact with existing activity logs → click Filter toggle → select activityType "CALL" → verify only CALL entries shown; clear filter → verify all entries return.

### Implementation for User Story 2

- [ ] T016 [US2] Add filter state to `src/components/contact/cards/ContactTimelineFeed.tsx` — add `useState` for: `filtersVisible` (boolean, default `false`), `filterType` (string, default `''`), `filterStart` (string, default `''`), `filterEnd` (string, default `''`), `filterSearch` (string, default `''`); import `Filter` icon from `lucide-react` for toggle button
- [ ] T017 [US2] Add collapsible filter row UI to `src/components/contact/cards/ContactTimelineFeed.tsx` — render a Filter icon button in card header (next to Log Activity icon) that toggles `filtersVisible`; when visible, render a row with: activityType `<select>` (options: All + EMAIL/CALL/DM/MESSAGE), start date `<input type="date">`, end date `<input type="date">`, keyword `<input type="text" placeholder="Search...">`, all bound to their filter state vars
- [ ] T018 [US2] Wire filter changes to call `activityApi.searchActivityLogs()` in `src/components/contact/cards/ContactTimelineFeed.tsx` — add `useEffect` (or onChange handlers) that calls `activityApi.searchActivityLogs({ entityType: filterType, startDate: filterStart, endDate: filterEnd, search: filterSearch, pageSize: '20', page: '1' })` whenever any filter value changes; store results in `filteredResults` state; only call when at least one filter is non-empty
- [ ] T019 [US2] Render filtered results and empty state in `src/components/contact/cards/ContactTimelineFeed.tsx` — when `filteredResults` is set, render them instead of the default timeline entries; when filtered results are empty array, render `<p className="text-muted-foreground text-sm text-center py-4">No activity logs match your filters.</p>` instead of blank
- [ ] T020 [US2] Add "Clear" button to filter row in `src/components/contact/cards/ContactTimelineFeed.tsx` — renders when any filter is non-empty; on click resets all filter state to `''` and clears `filteredResults` to restore default timeline view

**Checkpoint**: US1 + US2 both functional — filters narrow timeline, empty state shows when no matches, clear resets view.

---

## Phase 5: User Story 3 — Entity Types Surfaced (Priority: P3)

**Goal**: The Log Activity dialog always shows valid activity type options, falling back to static list if endpoint unavailable.

**Independent Test**: Open Log Activity dialog → verify activityType dropdown shows exactly EMAIL, CALL, DM, MESSAGE → simulate endpoint failure → verify same 4 options still appear.

### Implementation for User Story 3

- [ ] T021 [P] [US3] Verify static fallback in `src/api/activityApi.ts` — confirm `ACTIVITY_TYPES_FALLBACK = ['EMAIL', 'CALL', 'DM', 'MESSAGE']` is returned on any error from `getEntityTypes()`; confirm the type is `readonly string[]` or equivalent
- [ ] T022 [US3] Optionally load entity types on dialog open in `src/components/contact/cards/LogActivityDialog.tsx` — add `useEffect` that calls `activityApi.getEntityTypes()` when `open === true`; store result in `activityTypeOptions` state (default to `ACTIVITY_TYPES_FALLBACK`); render `activityTypeOptions` in the activityType `<select>` instead of the hardcoded array (fallback already guaranteed by API layer)

**Checkpoint**: All 3 user stories functional and independently testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final quality checks before merge.

- [ ] T023 [P] Run `npx tsc --noEmit` from repo root — verify zero new TypeScript errors introduced by this feature
- [ ] T024 [P] Verify accessibility of Log Activity button in `src/components/contact/cards/ContactTimelineFeed.tsx` — confirm `title="Log Activity"` attribute present on icon button and `aria-label="Log Activity"` is set for screen reader support
- [ ] T025 Verify dialog keyboard behavior in `src/components/contact/cards/LogActivityDialog.tsx` — confirm shadcn/ui Dialog handles focus trap automatically; confirm Escape key closes dialog (shadcn/ui built-in via `onOpenChange`); confirm first focusable element (activityType select) receives focus on open
- [ ] T026 Run `npm run build` from repo root — verify production build succeeds with zero errors or warnings from new files

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user story phases
- **US1 (Phase 3)**: Depends on Phase 2 completion
- **US2 (Phase 4)**: Depends on Phase 2 completion; may run in parallel with US1 (different state, same file — coordinate to avoid conflicts)
- **US3 (Phase 5)**: Depends on Phase 2 (T021 is independent; T022 depends on T008)
- **Polish (Phase 6)**: Depends on all desired stories complete

### User Story Dependencies

- **US1 (P1)**: Requires Phase 2 (activityApi.ts) — no other story dependency
- **US2 (P2)**: Requires Phase 2 (activityApi.searchActivityLogs) — can develop in parallel with US1 on separate state branch
- **US3 (P3)**: Requires T003 (activityApi.ts scaffolded) and T008 (dialog exists) — low effort add-on

### Within US1 (critical path)

```
T008 → T009 → T010 → T011 → T012 → T013   (dialog implementation chain)
T014                                         (icon button — parallel to dialog)
T015                                         (wiring — depends on T008-T014 all done)
```

### Parallel Opportunities

- T004, T005, T006 can all run in parallel (different functions in same file — write sequentially or assign to different devs)
- T008 (create dialog) and T014 (add icon to timeline) can run in parallel (different files)
- T021 (verify fallback) can run any time after T004
- T023 and T024 can run in parallel (different checks)

---

## Parallel Example: Phase 2

```
# Three devs can each implement one API function simultaneously:
Dev A: T004 — activityApi.getEntityTypes()
Dev B: T005 — activityApi.logActivity()
Dev C: T006 — activityApi.searchActivityLogs()
# Then T007 (compile check) after all three complete
```

## Parallel Example: US1

```
# Two devs can split the US1 work:
Dev A: T008 → T009 → T010 → T011 → T012 → T013  (dialog component)
Dev B: T014                                        (icon button in timeline card)
# Then T015 (wiring) after both complete
```

---

## Implementation Strategy

### MVP First (US1 only — ~2 hours single dev)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T007)
3. Complete Phase 3: US1 (T008–T015)
4. **STOP and VALIDATE**: Test log activity happy path + validation + cancel
5. Ship — delivers core value immediately

### Incremental Delivery

1. Phase 1 + 2 → API layer ready
2. Phase 3 → Log activity works → **Demo/merge as MVP**
3. Phase 4 → Search/filter works → **Demo/merge**
4. Phase 5 → Entity types fallback hardened → **Done**
5. Phase 6 → Polish → **Ready for production**

### Parallel Team Strategy (2 devs)

1. Both complete Phase 1 + 2 together
2. Dev A: Phase 3 (US1 dialog + wiring)
3. Dev B: Phase 4 (US2 filter controls — uses same file, coordinate edits)
4. Together: Phase 5 + 6

---

## Notes

- Tasks T004–T006 modify the same file — if solo dev, do sequentially; if team, coordinate
- T015 is the integration task for US1 — do LAST in US1 after T008–T014 all complete
- Exact timeline query key from T002 is required before T015 can be completed
- `[P]` tasks = different files or independent operations, no shared state dependencies
- `[Story]` label maps each task to its user story for traceability
- Commit after each phase checkpoint
