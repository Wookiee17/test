# Tasks: Timeline Activity Drawer UI (SAL-232)

**Input**: Design documents from `specs/001-activity-drawer-ui/`
**Branch**: `001-activity-drawer-ui`
**Tests**: Not requested — no test tasks generated

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete task)
- **[Story]**: User story label (US1–US4)
- Exact file paths included in every task description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: New types and cache helpers that all user stories depend on

- [ ] T001 Add `ActivityType`, `ActivityDrawerSelection`, and `ContactTimelineItem` types to `src/types/index.ts`
- [ ] T002 [P] Add `saveContactTimelineCache` and `getContactTimelineCache` helpers to `src/utils/indexedDB.ts` using existing `deal_cache` store with key pattern `contact_timeline_{contactId}_{activityType}` and 30-min TTL
- [ ] T003 [P] Add `Send` and `Inbox` to Lucide React imports in `src/components/deal/DealView.tsx` (alongside existing `Mail`, `MessageSquare`, `CalendarIcon` — remove `Mail` after icon swap tasks complete)

**Checkpoint**: Types defined, cache helpers available, icons imported — user story work can begin

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared state and data hook that all interactive stories require

**⚠️ CRITICAL**: Phases 4–6 depend on this phase being complete

- [ ] T004 Add `activityDrawerSelection` state (`ActivityDrawerSelection | null`, default `null`) to `src/components/deal/DealView.tsx` component body
- [ ] T005 [P] Create `src/components/deal/hooks/useActivityDrawerData.ts` — export `useActivityDrawerData(selection, dealId)` hook skeleton returning `{ items: [], isLoading: false, error: null, hasMore: false }`
- [ ] T006 Create `src/components/deal/ActivityDrawer.tsx` — skeleton component that renders a closed `Sheet side="left"` with `w-[400px]`; imports `Sheet, SheetContent, SheetHeader, SheetTitle` from `@/components/ui/sheet`

**Checkpoint**: State slot exists, hook scaffold ready, drawer shell exists — stories 2–4 can now build on this

---

## Phase 3: User Story 1 — Refreshed Activity Badge Icons (Priority: P1) 🎯 MVP

**Goal**: Email sent shows `Send` (blue), email received shows `Inbox` (amber) in People You Know card

**Independent Test**: Open any deal page with contacts — confirm `Send` icon (blue) for sent count and `Inbox` icon (amber) for received count render correctly. No drawer interaction needed.

- [ ] T007 [US1] In `src/components/deal/DealView.tsx` ~line 1034: replace `<Mail className="w-3 h-3 text-blue-500" />` (email sent badge) with `<Send className="w-3 h-3 text-blue-500" />`
- [ ] T008 [US1] In `src/components/deal/DealView.tsx` ~line 1038: replace `<Mail className="w-3 h-3 text-emerald-500" />` (email received badge) with `<Inbox className="w-3 h-3 text-amber-500" />`
- [ ] T009 [US1] Remove `Mail` from Lucide import in `src/components/deal/DealView.tsx` (no longer used after T007+T008; confirm `Send` and `Inbox` are imported from T003)

**Checkpoint**: Icon swap complete — email badges are visually distinct by shape and color. US1 independently deliverable.

---

## Phase 4: User Story 2 — Left-Side Activity Drawer on Badge Click (Priority: P1)

**Goal**: Clicking any activity badge opens a left Sheet drawer headed `{Name} — {ActivityType}` with a vertical timeline of items

**Independent Test**: Click an email-sent badge on a People You Know contact → left drawer opens with correct heading and timeline (or loading state). Click X → closes. Click a different badge → drawer updates in place.

### Implementation

- [ ] T010 [US2] In `src/components/deal/DealView.tsx` People You Know stats row (~line 1032): wrap each badge `<div>` with `onClick={(e) => { e.stopPropagation(); setActivityDrawerSelection({ contactId: person.id!, contactName: person.name || person.email || 'Contact', contactEmail: person.email, activityType: 'email-sent' }); }}` and add `cursor-pointer hover:opacity-80 transition-opacity` — do this for all 4 badges (email-sent, email-received, dm, meetings)
- [ ] T011 [US2] Implement `useActivityDrawerData` fetch logic in `src/components/deal/hooks/useActivityDrawerData.ts`:
  - On `selection` change: check IndexedDB cache via `getContactTimelineCache`; if miss, fetch from correct endpoint (`F9F0A1B2` for email-sent/received, `B9C4E2A7` for dm, `ADF2E767` for meetings); normalize response to `ContactTimelineItem[]`; save via `saveContactTimelineCache`; set `hasMore = items.length > 5`
  - Use `useEffect` with `[selection?.contactId, selection?.activityType]` deps; manage `isLoading`, `error`, `items` state
- [ ] T012 [P] [US2] Build `ActivityDrawer` component body in `src/components/deal/ActivityDrawer.tsx`:
  - Props: `{ selection: ActivityDrawerSelection | null; onClose: () => void; dealId: string }`
  - Use `useActivityDrawerData(selection, dealId)` hook
  - Render `<Sheet open={selection !== null} onOpenChange={(open) => !open && onClose()}>` with `SheetContent side="left" className="w-[400px] p-0 flex flex-col"`
  - `SheetHeader`: title = `{selection.contactName} — {ACTIVITY_LABELS[selection.activityType]}`
  - Body: loading skeleton (3 skeleton rows) when `isLoading`; error message when `error`; empty state `"No {label} recorded yet."` when `items.length === 0`; vertical timeline when items exist
- [ ] T013 [P] [US2] Implement vertical timeline item render inside `ActivityDrawer.tsx`: for each `item` in `items.slice(0, 5)` render — activity icon (Send/Inbox/MessageSquare/CalendarIcon based on type), formatted date, `subject` or `preview` (line-clamp-2), optional `link` anchor ("Open →"); add connecting line between items using `w-px bg-border` divider
- [ ] T014 [US2] Add `"View All"` button in `ActivityDrawer.tsx` below timeline list when `hasMore === true`; clicking opens a `Dialog` (shadcn/ui) showing all `items` in the same timeline format — import `Dialog, DialogContent, DialogHeader, DialogTitle` from `@/components/ui/dialog`
- [ ] T015 [US2] In `src/components/deal/DealView.tsx`, render `<ActivityDrawer selection={activityDrawerSelection} onClose={() => setActivityDrawerSelection(null)} dealId={dealId} />` just before the closing `</>` of the component's return JSX
- [ ] T016 [US2] Define `ACTIVITY_LABELS` constant in `src/components/deal/ActivityDrawer.tsx`: `{ "email-sent": "Emails Sent", "email-received": "Emails Received", "dm": "Direct Messages", "meetings": "Meetings" }`

**Checkpoint**: Drawer fully functional for People You Know card. US2 independently deliverable.

---

## Phase 5: User Story 3 — Activity Badges on ELT Card (Priority: P2)

**Goal**: Same four activity badge stats row added to each contact in the "People You Should Know (ELT)" card

**Independent Test**: Open deal page with ELT contacts — each ELT person row shows email-sent, email-received, DM, events badges. Click any ELT badge → same left drawer opens with correct heading.

- [ ] T017 [US3] In `src/components/deal/DealView.tsx` ELT card person row (~line 1126), after the person name/title block: add the same activity stats row used in People You Know — guard with `{person.id && contactActivities[person.id] && (() => { ... })()}` to avoid render when no data
- [ ] T018 [US3] In the ELT activity stats row (T017), add identical badge `onClick` handlers as T010 — use `person.id`, `person.name`, `person.email` from `KeyPersonnel` type; same `e.stopPropagation()` pattern to prevent `handlePersonClick` from firing

**Checkpoint**: ELT card has full badge + drawer parity with People You Know card. US3 independently deliverable.

---

## Phase 6: User Story 4 — "Past Activity" Rename + Contact Filter (Priority: P2)

**Goal**: "Events" card renamed to "Past Activity"; badge click activates a filter chip; X clears filter

**Independent Test**: Deal page shows "Past Activity" heading (not "Events"). Click a contact badge → heading becomes "Past Activity — {Name}" with X chip. Click X → heading resets to "Past Activity", filter clears.

- [ ] T019 [US4] In `src/components/deal/DealView.tsx` Events card header (~line 801): change heading text from `"Events"` to `"Past Activity"`
- [ ] T020 [US4] In `src/components/deal/DealView.tsx` Events card `CardHeader`: replace simple `<h3>` with a flex row — left side keeps the `CalendarIcon` + dynamic heading (`activityDrawerSelection ? \`Past Activity — ${activityDrawerSelection.contactName}\` : "Past Activity"`); right side renders filter chip when `activityDrawerSelection !== null`: `<button onClick={() => setActivityDrawerSelection(null)} className="flex items-center gap-1 text-xs bg-teams-accent/10 text-teams-accent px-2 py-0.5 rounded-full hover:bg-teams-accent/20">{activityDrawerSelection.contactName} <X className="w-3 h-3" /></button>`
- [ ] T021 [US4] Add `X` to Lucide imports in `src/components/deal/DealView.tsx` (for filter chip close icon in T020)
- [ ] T022 [US4] In `src/components/deal/DealView.tsx` Events card content: derive `filteredDealEvents` — when `activityDrawerSelection` is set, filter `dealEvents` to events where `event.subject` includes `activityDrawerSelection.contactName` (case-insensitive, best-effort); replace `dealEvents` with `filteredDealEvents` in the `.slice()` and `.map()` render (preserving `visibleEventsCount` pagination)

**Checkpoint**: Events card renamed + contact filter chip working. US4 independently deliverable.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Loading states, edge cases, and final cleanup

- [ ] T023 In `src/components/deal/DealView.tsx` People You Know stats row: when `contactActivities` map is being loaded (`isPeopleYouKnowLoading`), render `<div className="mt-2 flex gap-4"><Skeleton className="h-3 w-32" /></div>` as badge placeholder; badges should not be clickable during loading
- [ ] T024 [P] In `src/components/deal/ActivityDrawer.tsx`: add 3-row skeleton loader for `isLoading` state — `<div className="space-y-3">{[0,1,2].map(i => <Skeleton key={i} className="h-14 w-full" />)}</div>`
- [ ] T025 [P] In `src/components/deal/DealView.tsx`: ensure contacts with no `id` field (`!person.id`) do NOT render the activity stats row in either People You Know or ELT card (edge case guard already assumed in T010/T017 — verify and add explicit guard)
- [ ] T026 Review and clean up `Mail` import removal from `src/components/deal/DealView.tsx` — confirm `Mail` is fully removed and no other usage remains in the file
- [ ] T027 [P] Verify `activityDrawerSelection` closes cleanly when drawer is dismissed via Sheet overlay click or Escape key — `onOpenChange` handler in `ActivityDrawer.tsx` already covers this (T012); smoke-test only

**Checkpoint**: All 4 user stories complete, edge cases handled, no stale imports.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS Phases 4–6
- **Phase 3 (US1 — Icons)**: Depends on Phase 1 only (T003). Can run alongside Phase 2.
- **Phase 4 (US2 — Drawer)**: Depends on Phase 2 complete (T004, T005, T006)
- **Phase 5 (US3 — ELT)**: Depends on Phase 2 + Phase 4 (needs `setActivityDrawerSelection` and `ActivityDrawer` rendered)
- **Phase 6 (US4 — Past Activity)**: Depends on Phase 2 only (needs `activityDrawerSelection` state from T004)
- **Phase 7 (Polish)**: Depends on Phases 3–6 complete

### User Story Dependencies

- **US1**: Independent — only needs Phase 1 icon imports (T003)
- **US2**: Depends on Phase 2 (state + hook + drawer shell)
- **US3**: Depends on Phase 2 + US2 drawer being rendered (T015)
- **US4**: Depends on Phase 2 state only — can be built independently of US2/US3

### Parallel Opportunities Within Phases

- T002 + T003 (Phase 1) — parallel, different files
- T005 + T006 (Phase 2) — parallel, different files
- T012 + T013 (Phase 4) — parallel, both in ActivityDrawer.tsx but non-overlapping sections
- T023 + T024 + T025 (Phase 7) — all parallel, different files

---

## Parallel Example: Phase 4 (US2 — Drawer)

```text
# Can run in parallel:
Task T012: Build ActivityDrawer component body (ActivityDrawer.tsx)
Task T013: Implement timeline item render (ActivityDrawer.tsx — separate render section)

# Must sequence:
T010 (badge click handlers) → T011 (hook fetch logic) → T015 (render drawer in DealView)
T016 (ACTIVITY_LABELS constant) → T012 (uses it in heading)
T014 (View All dialog) → after T012+T013 are done
```

---

## Implementation Strategy

### MVP First (US1 + US2 only — Icons + Drawer)

1. Complete **Phase 1** (Setup — T001–T003)
2. Complete **Phase 2** (Foundational — T004–T006)
3. Complete **Phase 3** (US1 icons — T007–T009) — *immediately visible win*
4. Complete **Phase 4** (US2 drawer — T010–T016)
5. **STOP and VALIDATE**: Drawer opens, timeline loads, heading correct, X closes
6. Ship if approved — US1+US2 deliver the full core value

### Incremental Delivery

1. Phase 1 + 2 → Foundation ready
2. Phase 3 → ✅ New icons visible (no behaviour change, safe to ship)
3. Phase 4 → ✅ Drawer works for People You Know
4. Phase 5 → ✅ ELT card parity
5. Phase 6 → ✅ Past Activity rename + filter
6. Phase 7 → ✅ Polish

---

## Task Summary

| Phase | User Story | Tasks | Parallelizable |
|-------|-----------|-------|---------------|
| Phase 1: Setup | — | T001–T003 | T002, T003 |
| Phase 2: Foundational | — | T004–T006 | T005, T006 |
| Phase 3: Icons | US1 (P1) | T007–T009 | — |
| Phase 4: Drawer | US2 (P1) | T010–T016 | T012, T013 |
| Phase 5: ELT Badges | US3 (P2) | T017–T018 | — |
| Phase 6: Past Activity | US4 (P2) | T019–T022 | — |
| Phase 7: Polish | — | T023–T027 | T024, T025, T027 |

**Total tasks**: 27
**P1 tasks (MVP)**: T001–T016 (16 tasks across Phases 1–4)
**P2 tasks**: T017–T022 (6 tasks across Phases 5–6)
**Polish**: T023–T027 (5 tasks)
