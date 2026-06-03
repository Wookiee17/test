---
description: "Task list for SAL-597 Manual Contact Stage Override"
---

# Tasks: Manual Contact Stage Override

**Input**: Design documents from `/specs/SAL-597-manual-contact-stages/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/contact-stage.md, quickstart.md
**Jira**: [SAL-597](https://saleslifejira.atlassian.net/browse/SAL-597)

**Tests**: E2E (Playwright) tasks are included as a final phase per project convention. They contain **no deletes and no DB migrations** (project hard rules).

**Scope note**: User Story 3 (outreach-task attachment) is **deferred** per the 2026-06-03 clarification and is NOT in this task list. Shipped scope = US1 + US2 + US4.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1 / US2 / US4 (US3 deferred)

## Path Conventions

Single-project web frontend: source under `src/`, tests under `tests/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add the shared constants and types every later task builds on.

- [ ] T001 [P] Add `export const UpdateContactStage = "F7C3A291";` to the additional-endpoints block in `src/lib/utils.ts` (near `SearchContacts` / `GetContactsPaginated`).
- [ ] T002 [P] Add a neutral grey to `src/lib/colors.ts`: `NEUTRAL: '#9CA3AF'` in `STATUS_COLORS`, and a `STAGE` map `{ green: SUCCESS, yellow: WARNING, red: ERROR, grey: NEUTRAL }` under `COLORS`.
- [ ] T003 Verify (R2) against a live dev contacts response which fields carry the persisted stage + override flag (expected `stage`, `manualOverride`); record the actual names in `specs/SAL-597-manual-contact-stages/research.md` and decide if a normalizer mapping is needed.

**Checkpoint**: Shared constants/colours exist; response field names confirmed.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The type and the single effective-stage helper that ALL stories depend on.

**⚠️ CRITICAL**: No user-story work can begin until this phase is complete.

- [ ] T004 Add `export type ContactStage = 'green' | 'yellow' | 'red' | 'grey';` to `src/types/index.ts`.
- [ ] T005 Add optional `stage?: ContactStage;` and `manualOverride?: boolean;` to the `Contact` type in `src/types/index.ts` (additive; do not change existing fields).
- [ ] T006 Create `src/components/contact/utils/contactStage.ts` exporting: `getContactActivityStage(contact)` (moved/centralized from `Dashboard.tsx:274` logic), `getContactStage(contact)` (manual `stage` wins, else activity-derived), and `STAGE_META: Record<ContactStage,{label;color}>` (colours from `COLORS.STAGE`).
- [ ] T007 If T003 found different response field names, add the stage/override mapping into the existing contact-normalization path so the rest of the app only sees `Contact.stage` / `Contact.manualOverride`.

**Checkpoint**: `getContactStage` is the one source of truth for a contact's effective stage.

---

## Phase 3: User Story 1 - Manually set a contact's stage (Priority: P1) 🎯 MVP

**Goal**: A rep can set a contact's stage (green/yellow/red/grey) from the card and detail view; it persists, survives reload, beats automation, and is not pushed to CRM.

**Independent Test**: Open a contact (auto red), pick green via the swatch group → dot turns green instantly; reload → still green; confirm only the SalesLife PATCH fired (no CRM call).

### Implementation for User Story 1

- [ ] T008 [US1] Create `src/components/contact/ContactStageControl.tsx`: a segmented button group of 4 colour swatches (green/yellow/red/grey from `STAGE_META`), props `{ contact, onStageChanged }`. Highlights the current effective stage via `getContactStage(contact)`. Accessible (aria-pressed, titles), uses `cn()`.
- [ ] T009 [US1] In `ContactStageControl.tsx`, add `buildStageBody(currentStage, picked)` per the state-transition table in data-model.md (no-op on same stage; `{stage:'grey'}`; grey→active `{stage,manualOverride:false}`; else `{stage}`). Never include `outreachTypeId`.
- [ ] T010 [US1] In `ContactStageControl.tsx`, implement the PATCH call to `${API_BASE_URL}/${UpdateContactStage}/${contact.id}?${getAppVersionParam()}` (method PATCH, `authToken` + JSON headers) modelled on the Edit-contact fetch at `ContactListSimple.tsx:1769`. Disable the control while in flight.
- [ ] T011 [US1] In `ContactStageControl.tsx`, apply the change optimistically (call `onStageChanged` with the new `{stage, manualOverride}`); on non-OK/error revert to the prior stage and show a destructive `toast` (FR-012). Fire `trackEvent()` on success.
- [ ] T012 [US1] Persist the change: on success, call `updateContactInCache` + `updateContactObject` (`src/utils/indexedDB.ts`) so it survives reload (reuse the pattern at `ContactListSimple.tsx:1818-1826`).
- [ ] T013 [US1] Render `ContactStageControl` in the contact detail view — wire it into `src/components/contact/ContactTabularView.tsx` (host it in `cards/ContactBasicInfoCard.tsx` header area), passing the selected contact and an `onStageChanged` that updates detail-view state.
- [ ] T014 [US1] Replace the colour derivation in `getStageIndicator` (`src/components/contact/ContactListSimple.tsx:136`) to use `getContactStage` + `STAGE_META` so the card dot reflects the manual stage (incl. grey) instead of only `lastActivityTime`.
- [ ] T015 [US1] Render `ContactStageControl` on the contact card in `src/components/contact/ContactListSimple.tsx`, wiring `onStageChanged` to the existing `onContactUpdated` callback so the parent list updates without refetch (FR-010, FR-014).

**Checkpoint**: Stage can be set from list and detail; persists; manual beats derived; no CRM push. MVP complete.

---

## Phase 4: User Story 2 - Mark grey / re-engage from grey (Priority: P1)

**Goal**: Grey parks a contact (visually distinct, tasks removed server-side); picking an active colour while grey hands it back to automation.

**Independent Test**: Set an active contact to grey → grey style + appears under grey filter; from grey pick yellow → leaves grey, shows yellow, override cleared.

### Implementation for User Story 2

- [ ] T016 [US2] Verify the grey swatch renders distinctly (gray-400) in `ContactStageControl` against light/dark card backgrounds; adjust `STAGE_META.grey` contrast if needed (no inline hex — edit `colors.ts`).
- [ ] T017 [US2] Confirm the grey→active transition sends `manualOverride:false` (from T009) and that picking grey sends `{stage:'grey'}`; add a brief inline comment referencing the re-engage rule.
- [ ] T018 [US2] Ensure the grey effective stage propagates to the card dot and detail view (covered by `getContactStage` in T006/T014) — visually confirm a grey contact shows the neutral dot in both places.

**Checkpoint**: Grey + implicit re-engage work end-to-end; relies on US1 control.

---

## Phase 5: User Story 4 - Filter contact list by stage incl. grey (Priority: P2)

**Goal**: The "By Stage" filter includes grey; filtering uses the effective stage.

**Independent Test**: With ≥1 grey contact, select Grey → only grey contacts show; clear → grey contacts included again.

### Implementation for User Story 4

- [ ] T019 [P] [US4] Widen the stage-filter types from `'green' | 'yellow' | 'red' | null` to `ContactStage | null` in `ContactListSimple.tsx` props (`selectedStageFilter`, `onStageFilterChange`) and in `Dashboard.tsx` (`contactsStageFilter` state + `handleContactStageFilterChange`).
- [ ] T020 [US4] Add a `{ value: 'grey', label: 'Grey', color: COLORS.STAGE.grey }` row to the "By Stage" filter list in `src/components/contact/ContactListSimple.tsx:1005` (and use the colour constant for the existing three instead of inline hex if trivial).
- [ ] T021 [US4] Change `stageFilteredContacts` in `src/pages/Dashboard.tsx:9480` to filter by `getContactStage(c) === contactsStageFilter` (so grey + manual overrides filter correctly).
- [ ] T022 [US4] Verify (R6) whether the active stage filter routes through the client-side `stageFilteredContacts` or the server `DFE44EAD?stage=` path (`Dashboard.tsx:6285`); if server-side is live, pass `grey` through it and confirm the backend accepts `stage=grey` (otherwise keep client-side filtering for grey).

**Checkpoint**: Grey appears in the filter and filters correctly; active filters still work.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T023 [P] Run `npx tsc --noEmit` and fix any type errors introduced by the widened filter types / new fields.
- [ ] T024 [P] Run `npm run build` and `npm run lint`; resolve issues.
- [ ] T025 Remove the now-dead duplicate derivation if `getContactActivityStage` in `Dashboard.tsx:274` is fully superseded by `utils/contactStage.ts` (import the shared one; avoid two copies).
- [ ] T026 Manual pass through `specs/SAL-597-manual-contact-stages/quickstart.md` "Verify it works" steps (incl. simulated PATCH failure → revert + toast).

---

## Phase 7: E2E Tests (Playwright) — no deletes, no migrations

> Ask env (local/staging/prod) + email + OTP and refresh auth tokens before running (per project rules). Tests assert UI/network behaviour only.

- [ ] T027 [P] [US1] E2E: set a contact from red→green via the card swatch group; assert dot colour changes without refresh and persists after reload. `tests/tickets/SAL-597/`
- [ ] T028 [P] [US1] E2E: assert the stage PATCH hits `F7C3A291` and that no CRM endpoint is called on stage change. `tests/tickets/SAL-597/`
- [ ] T029 [P] [US1] E2E: simulate a failed PATCH (route intercept → 500); assert dot reverts to prior stage and an error toast appears. `tests/tickets/SAL-597/`
- [ ] T030 [P] [US2] E2E: set a contact to grey; assert neutral style and that it appears under the Grey filter; from grey pick yellow and assert it leaves grey. `tests/tickets/SAL-597/`
- [ ] T031 [P] [US4] E2E: with mixed stages loaded, apply the Grey filter and assert only grey contacts show; clear and assert grey contacts reappear. `tests/tickets/SAL-597/`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (P1)**: no deps — start immediately. T001/T002 parallel; T003 can run alongside.
- **Foundational (P2)**: depends on Setup. T004→T005 (same file, sequential); T006 depends on T004; T007 depends on T003.
- **US1 (P3)**: depends on Foundational. The MVP.
- **US2 (P4)**: depends on US1 (reuses `ContactStageControl` + `getContactStage`).
- **US4 (P5)**: depends on Foundational (T006) for `getContactStage`; independent of US1/US2 UI but best after US1 so grey contacts exist to filter.
- **Polish (P6)** and **E2E (P7)**: after the stories they cover are complete.

### Within User Story 1

- T008→T009→T010→T011→T012 are sequential (same file `ContactStageControl.tsx`, building the component).
- T013 (detail view) and T014/T015 (list) can proceed in parallel once T008–T012 exist (different files), but both consume the finished control.

### Parallel Opportunities

- T001, T002 (different files) in parallel.
- T019 (types) touches two files but is a single logical change; T020/T021 in parallel after T019.
- All E2E tasks T027–T031 [P] are independent specs.

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 Setup → 2. Phase 2 Foundational → 3. Phase 3 US1 → **STOP & VALIDATE** (set/persist/no-CRM). Demo-able MVP.

### Incremental Delivery

US1 (MVP) → US2 (grey + re-engage) → US4 (grey filter) → Polish → E2E. Each adds value without breaking the prior.

---

## Notes

- US3 (outreach tasks / `outreachTypeId`) is intentionally absent (deferred).
- `[P]` = different files, no incomplete-task dependency.
- Reuse existing patterns: Edit-contact fetch (`ContactListSimple.tsx:1769`), IndexedDB cache helpers, `onContactUpdated` callback, `toast`, `trackEvent`, `cn()`.
- Commit after each logical group; keep tests out of code-change commits (project rule: tests travel separately).
