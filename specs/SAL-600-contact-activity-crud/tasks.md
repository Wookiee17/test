# Tasks: SAL-600 Contact Activity CRUD

**Feature**: Contact Activity CRUD — Create / Edit / Delete across all six activity types
**Branch**: `feature/SAL-600-contact-activity-crud`
**Spec**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Data model**: [data-model.md](./data-model.md) · **Contracts**: [contracts/activity-crud.md](./contracts/activity-crud.md)

**Tests**: Unit tests requested for payload/mapping logic only (project policy: **no automated test may exercise the delete path**).

---

## Phase 1: Setup

- [x] T001 In `src/api/activityApi.ts`: keep `'MESSAGE'` in the `ACTIVITY_TYPES` union (synced sources may still emit it; avoids type-errors in `getValidTab`/timeline) and add a separate `CREATE_ACTIVITY_TABS = ['CALL','EMAIL','MEETING','DM','NOTE','TASK']` constant for the create UI. Confirm `ActivityType` covers all seven literals.
- [x] T002 Add `dueDate?: string` and `isCompleted?: boolean` (and ensure `body?`, `subject?`, `callDurationSeconds?`, `meetingDurationSeconds?`) to `LogActivityRequest` in `src/api/activityApi.ts`.
- [x] T003 [P] Add `ContactActivity` and `UpdateActivityRequest` interfaces to `src/api/activityApi.ts` (per [data-model.md](./data-model.md)).
- [x] T004 [P] Create unit-test folder `tests/tickets/SAL-600/` with a placeholder spec so `npx vitest run tests/tickets/SAL-600` resolves.

---

## Phase 2: Foundational (blocks all user stories)

- [x] T005 Add `getActivity(activityId)` (GET `/C3D4E5F6/{id}`) and `listContactActivities(contactId, {page?,pageSize?,type?})` (GET `/B2C3D4E5/contacts/{id}/activities`) to `activityApi` in `src/api/activityApi.ts` — native fetch + `authHeaders()`, `captureApiError` + throw on non-ok.
- [x] T006 Add `updateActivity(activityId, body: UpdateActivityRequest)` (PATCH `/D4E5F6A7/{id}`) and `deleteActivity(activityId)` (DELETE `/E5F6A7B8/{id}`) to `activityApi` in `src/api/activityApi.ts` (PATCH coexists with the existing GET `searchActivityLogs` on the same ID).
- [x] T007 Create `src/components/contact/cards/activityFormMapping.ts` with: per-type form-data interfaces, `requiredFields[type]`, `buildCreatePayload(type, data, contactId, contactEmail)`, `buildEditPatch(type, data)` → `{ note, metadata }` (always full field set), and `formDataFromActivity(activity)` for edit pre-fill.
- [x] T008 Create `src/components/contact/hooks/useActivityMutations.ts` exposing `updateActivity(id, patch)` and `deleteActivity(id)` (thin wrappers over `activityApi`, surface loading + throw).
- [x] T009 Add optional `activityId?: string` and `isManual?: boolean` to `InteractionPayload` in `src/components/contact/timeline/types.ts`.
- [x] T010 In `src/components/contact/hooks/useContactTimelineData.ts` B9C4E2A7 normaliser, surface `activityId` and `isManual` onto the interaction payload (check candidate raw keys `activityId`/`id`/`activity_id` and source `MANUAL`/`LOCAL` vs `CRM`; see research R1). Include the B2C3D4E5 fallback path stub if the feed lacks the id.

**Checkpoint**: API client + mutations hook + mutable-id plumbing ready; no UI change yet.

---

## Phase 3: User Story 1 — Log an activity of any of the six types (P1) 🎯 MVP

**Goal**: Reps can create all six activity types from the contact view; new activity appears in the timeline.
**Independent test**: Open Log Activity → pick "Note" → enter body → save → note appears at top of timeline.

- [x] T011 [P] [US1] Create `src/components/contact/cards/NoteTabForm.tsx` (body textarea + `occurredAt`), mirroring `CallTabForm` props shape (`data`, `onChange`).
- [x] T012 [P] [US1] Create `src/components/contact/cards/TaskTabForm.tsx` (body, dueDate date input, isCompleted checkbox).
- [x] T013 [US1] Re-enable `src/components/contact/cards/SimpleTabForm.tsx` (subject + body) for the DM tab.
- [x] T014 [P] [US1] Re-enable the disabled notes/body fields in `CallTabForm.tsx`, `EmailTabForm.tsx`, `MeetingTabForm.tsx`, and add duration inputs (`callDurationSeconds`, `meetingDurationSeconds`).
- [x] T015 [US1] In `src/components/contact/cards/LogActivityDialog.tsx`: drive tabs from `CREATE_ACTIVITY_TABS` (no `'MESSAGE'` tab); re-enable DM tab + add Note and Task tabs (icons MessageSquare/StickyNote/CheckSquare); widen `TabsList` to six (responsive wrap); restore DM state and make `getValidTab` no longer downgrade DM (still excludes MESSAGE from tabs).
- [x] T016 [US1] Replace the inline `buildPayload` switch in `LogActivityDialog.tsx` with `buildCreatePayload` from `activityFormMapping.ts`; wire per-type required-field validation from `requiredFields`.
- [x] T017 [US1] Verify create submit still calls `activityApi.logActivity` and `onSuccess()` → timeline `refresh()`; add success/error toasts already present.
- [x] T018 [P] [US1] Unit test `tests/tickets/SAL-600/createPayload.test.ts`: `buildCreatePayload` produces correct body for all six types.

**Checkpoint**: All six create tabs functional and refresh the timeline.

---

## Phase 4: User Story 2 — Edit an existing activity (P1)

**Goal**: Reps edit a rep-logged activity via a pre-filled form; changes persist.
**Independent test**: Hover a logged activity → pencil → form pre-filled → change note → save → timeline shows new value.

- [x] T019 [US2] Generalise `LogActivityDialog.tsx` with `mode: "create" | "edit"`, optional `activity?: ContactActivity`, and dynamic title ("Log Activity" / "Edit Activity"); lock the type tab to the activity's type in edit mode.
- [x] T020 [US2] In edit mode, pre-fill form state via `formDataFromActivity(activity)` and submit through `useActivityMutations.updateActivity` with `buildEditPatch(type, data)`; refresh + toast on success/error.
- [x] T021 [US2] Add a hover-revealed pencil button to `src/components/contact/timeline/TimelineInteractionItem.tsx` (shown only when `payload.isManual && payload.activityId`); accept `onEdit(payload)` prop. Style per Contacts/Deals (`opacity-0 group-hover:opacity-100`, `bg-teams-hover`, `hover:bg-teams-icon-hover`).
- [x] T022 [US2] In `src/components/contact/cards/ContactTimelineFeed.tsx`: hold `editingActivity` state, pass `onEdit` to interaction items, render `LogActivityDialog` in edit mode, call `refresh()` on success.
- [x] T023 [P] [US2] Unit test `tests/tickets/SAL-600/editPatch.test.ts`: `buildEditPatch` maps primary text→`note` and full field set→`metadata`; `formDataFromActivity` round-trips.

**Checkpoint**: Edit works end-to-end for rep-logged activities.

---

## Phase 5: User Story 3 — Delete an activity (P2)

**Goal**: Reps delete a rep-logged activity after confirming.
**Independent test**: Hover logged activity → trash → confirm → entry disappears; cancel = no request.

- [x] T024 [US3] Create `src/components/contact/cards/DeleteActivityDialog.tsx` — shadcn `AlertDialog`, names the activity (type + text snippet), delete spinner, calls `useActivityMutations.deleteActivity`. Mirror `DeleteDealDialog`.
- [x] T025 [US3] Add a hover-revealed trash button to `TimelineInteractionItem.tsx` (same gating as pencil), `hover:bg-red-500`; accept `onDelete(payload)` prop.
- [x] T026 [US3] In `ContactTimelineFeed.tsx`: hold `deletingActivity` state, pass `onDelete`, render `DeleteActivityDialog`, `refresh()` on success. **No automated test for this path (policy).**

**Checkpoint**: Delete works with confirmation; cancel is a no-op.

---

## Phase 6: User Story 4 — Recognise every activity type at a glance (P2)

**Goal**: All six types render with distinct icons + labels; Task shows due/completion; affordances only on mutable rows.
**Independent test**: Create one of each type → verify icons + labels; confirm synced items show no affordances.

- [x] T027 [US4] Extend `getInteractionDetails` in `TimelineInteractionItem.tsx` to map `note` → StickyNote/Note icon and `task` → checkbox/clipboard icon (Call/Email/Meeting/DM already mapped); pick distinct colors.
- [x] T028 [US4] Render Task-specific fields (due date + completion state) in the interaction item when `interactionType === 'task'`.
- [x] T029 [US4] Confirm affordance gating: pencil/trash render only when `isManual && activityId`; verify synced email-card/meeting-card components expose no affordances (FR-009).

**Checkpoint**: Timeline is type-legible; mutability boundary enforced.

---

## Phase 7: Polish & Cross-Cutting

- [x] T030 [P] Accessibility: aria-labels on pencil/trash buttons; keyboard focus + Enter on hover affordances; dialog focus trap intact.
- [x] T031 [P] Edge cases: empty required field disables save; save failure keeps dialog open with edits (FR-010); long note truncation in timeline preserved.
- [x] T032 Run `npx tsc -p tsconfig.app.json --noEmit` → resolve any new type errors.
- [x] T033 Run `npm run build` → confirm clean.
- [x] T034 Run `npx vitest run tests/tickets/SAL-600` → all pass (create/edit/mapping only).
- [ ] T035 Manual verification per [quickstart.md](./quickstart.md) in demo then prod: six creates, edit round-trip (verify PATCH body), delete confirm + cancel, icon legibility, affordance gating, error toast.

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** block everything.
- **US1 (P1)** is the MVP; depends on Phase 2 (mapping module T007, API/types).
- **US2 (P1)** depends on US1 (shared dialog + mapping) and Phase 2 (mutations hook T008, payload plumbing T009–T010).
- **US3 (P2)** depends on Phase 2 (T008) and the timeline affordance scaffolding from US2 (T021/T022) for consistent hover UI.
- ⚠️ **Gate before US2/US3**: complete the runtime verification in [quickstart.md](./quickstart.md) step 1 (confirm the `activityId` raw field + rep-logged discriminator from B9C4E2A7, or the B2C3D4E5 fallback) **before** wiring T021/T025 affordances — they depend on T010 surfacing real values.
- **US4 (P2)** depends on US1 (types creatable) and the affordance gating from US2/US3.
- **Phase 7** last.

## Parallel Opportunities

- Phase 1: T003, T004 in parallel.
- US1: T011, T012, T014 in parallel (separate form files); T018 after T016.
- US2: T023 in parallel once T020 lands.
- Phase 7: T030, T031 in parallel.

## Implementation Strategy

- **MVP = Phase 1 + 2 + US1** (create all six types) — independently shippable and the ticket's primary requirement.
- Add **US2 (edit)** next (P1), then **US3 (delete)** and **US4 (legibility)** (P2), then polish.

## Summary

- **Total tasks**: 35 across 7 phases.
- **Per story**: US1 = 8 (T011–T018), US2 = 5 (T019–T023), US3 = 3 (T024–T026), US4 = 3 (T027–T029). Setup 4, Foundational 6, Polish 6.
- **Independent tests**: stated per phase checkpoint.
- **MVP scope**: Phases 1–3 (US1).
