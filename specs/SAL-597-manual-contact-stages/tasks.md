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

- [X] T001 [P] Add `export const UpdateContactStage = "F7C3A291";` to the additional-endpoints block in `src/lib/utils.ts` (near `SearchContacts` / `GetContactsPaginated`).
- [X] T002 [P] Add a neutral grey to `src/lib/colors.ts`: `NEUTRAL: '#9CA3AF'` in `STATUS_COLORS`, and a `STAGE` map `{ green: SUCCESS, yellow: WARNING, red: ERROR, grey: NEUTRAL }` under `COLORS`.
- [ ] T003 ⚠️ VERIFY-PENDING (R2): against a live dev contacts response, confirm which fields carry the persisted stage + override flag (assumed `stage`, `manualOverride`); record actual names in research.md and add a normalizer mapping if they differ. (Safe default in place: code reads `stage`/`manualOverride`.)

**Checkpoint**: Shared constants/colours exist; response field names confirmed.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The type and the single effective-stage helper that ALL stories depend on.

**⚠️ CRITICAL**: No user-story work can begin until this phase is complete.

- [X] T004 Add `export type ContactStage = 'green' | 'yellow' | 'red' | 'grey';` to `src/types/index.ts`.
- [X] T005 Add optional `stage?: ContactStage;` and `manualOverride?: boolean;` to the `Contact` type in `src/types/index.ts` (additive; do not change existing fields).
- [X] T006 Create `src/components/contact/utils/contactStage.ts` exporting: `getContactActivityStage`, `getContactStage` (manual `stage` wins, else activity-derived), `STAGE_META`, `STAGE_ORDER`.
- [ ] T007 ⚠️ CONDITIONAL on T003: if response field names differ, add stage/override mapping in the contact-normalization path. (Not needed unless T003 finds a mismatch.)

**Checkpoint**: `getContactStage` is the one source of truth for a contact's effective stage.

---

## Phase 3: User Story 1 - Manually set a contact's stage (Priority: P1) 🎯 MVP

**Goal**: A rep can set a contact's stage (green/yellow/red/grey) from the card and detail view; it persists, survives reload, beats automation, and is not pushed to CRM.

**Independent Test**: Open a contact (auto red), pick green via the swatch group → dot turns green instantly; reload → still green; confirm only the SalesLife PATCH fired (no CRM call).

### Implementation for User Story 1

- [X] T008 [US1] Create `src/components/contact/ContactStageControl.tsx`: a segmented button group of 4 colour swatches (green/yellow/red/grey from `STAGE_META`), props `{ contact, onStageChanged, size }`. Highlights the current effective stage via `getContactStage(contact)`. Accessible (role=group, aria-pressed, titles), uses `cn()`.
- [X] T009 [US1] `buildStageBody(current, picked)` per the state-transition table (no-op on same stage; `{stage:'grey'}`; grey→active `{stage,manualOverride:false}`; else `{stage}`). Never includes `outreachTypeId`.
- [X] T010 [US1] PATCH to `${API_BASE_URL}/${UpdateContactStage}/${contact.id}?${getAppVersionParam()}` (PATCH, `authToken` + JSON headers), modelled on the Edit-contact fetch. Control disabled while in flight.
- [X] T011 [US1] Optimistic update (calls `onStageChanged` with new `{stage, manualOverride}`); on non-OK/error reverts to the prior stage and shows a destructive `toast` (FR-012). `trackEvent()` on success.
- [X] T012 [US1] Persists via `updateContactInCache` + `updateContactObject` on change, and reverts the cache on failure.
- [X] T013 [US1] Render `ContactStageControl` in the detail view — wired through `ContactTabularView.tsx` (`stageControl` derived from `contacts`/`selectedContactId`) into `ContactBasicInfoCard` via a new `headerSlot` prop; `onStageChanged` calls `onUpdateContactInList`.
- [X] T014 [US1] `getStageIndicator` (`ContactListSimple.tsx`) now uses `getContactStage` + `STAGE_META` so the card dot reflects the manual stage (incl. grey).
- [X] T015 [US1] `ContactStageControl` rendered on the contact card, `onStageChanged` wired to `onContactUpdated` (updates list without refetch).

**Checkpoint**: Stage can be set from list and detail; persists; manual beats derived; no CRM push. MVP complete.

---

## Phase 4: User Story 2 - Mark grey / re-engage from grey (Priority: P1)

**Goal**: Grey parks a contact (visually distinct, tasks removed server-side); picking an active colour while grey hands it back to automation.

**Independent Test**: Set an active contact to grey → grey style + appears under grey filter; from grey pick yellow → leaves grey, shows yellow, override cleared.

### Implementation for User Story 2

- [X] T016 [US2] Grey swatch uses `COLORS.STAGE.grey` (gray-400), distinct from the active trio (unit test asserts all four distinct). No inline hex.
- [X] T017 [US2] grey→active sends `manualOverride:false`; picking grey sends `{stage:'grey'}` — covered by `buildStageBody` + adversarial tests; inline comment present in `ContactStageControl`.
- [X] T018 [US2] Grey effective stage propagates to card dot (`getStageIndicator`) and detail view (shared `getContactStage`). Visual confirmation pending manual QA (T026).

**Checkpoint**: Grey + implicit re-engage work end-to-end; relies on US1 control.

---

## Phase 5: User Story 4 - Filter contact list by stage incl. grey (Priority: P2)

**Goal**: The "By Stage" filter includes grey; filtering uses the effective stage.

**Independent Test**: With ≥1 grey contact, select Grey → only grey contacts show; clear → grey contacts included again.

### Implementation for User Story 4

- [X] T019 [US4] Widened stage-filter types to `ContactStage | null` in `ContactListSimple.tsx` (`selectedStageFilter`) and `Dashboard.tsx` (`contactsStageFilter` state + handler cast).
- [X] T020 [US4] Added `{ value: 'grey', label: 'Grey', color: COLORS.STAGE.grey }` filter row; existing three rows + the active-filter indicator dot now use `COLORS.STAGE` constants (no inline hex).
- [X] T021 [US4] `stageFilteredContacts` (`Dashboard.tsx`) now filters by `getContactStage(c) === contactsStageFilter` (grey + manual overrides filter correctly).
- [ ] T022 ⚠️ VERIFY-PENDING (R6): confirm whether the active stage filter routes client-side (`stageFilteredContacts`, now grey-aware) or via server `DFE44EAD?stage=`; if server-side is live, pass `grey` through and confirm backend accepts `stage=grey`. (Client-side path is grey-aware now.)

**Checkpoint**: Grey appears in the filter and filters correctly; active filters still work.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T023 [P] Type-check: no errors in changed files (verified via `tsc -p tsconfig.app.json`; project has pre-existing errors unrelated to this change). Build is the gate.
- [X] T024 [P] `npm run build` (vite) succeeds; lint clean on changed files.
- [X] T025 Removed the duplicate `getContactActivityStage` from `Dashboard.tsx` (now imports the shared `getContactStage`); also removed the now-unused `differenceInDays` import.
- [ ] T026 ⚠️ MANUAL-QA: run the quickstart.md "Verify it works" steps in the live app (incl. simulated PATCH failure → revert + toast). Needs env + creds.

---

## Phase 7: E2E Tests (Playwright) — no deletes, no migrations

> Ask env (local/staging/prod) + email + OTP and refresh auth tokens before running (per project rules). Tests assert UI/network behaviour only.

> Implemented as **vitest** unit + adversarial specs (matching the SAL-601 convention) since the core logic is a pure helper + a component request-contract — runnable with mocked fetch/localStorage, no env/creds. **24 tests pass.** Live-app Playwright E2E (T032 below) remains optional and needs env + creds.

- [X] T027 [US1] Unit: effective-stage logic — manual wins / grey / derived fallback / invalid value. `tests/tickets/SAL-597/specs/unit/sal-597.unit.test.ts`
- [X] T028 [US1] Adversarial: PATCH targets `F7C3A291`, never a CRM endpoint; authToken passthrough (incl. empty). `tests/tickets/SAL-597/specs/adversarial/sal-597.adv.test.ts`
- [X] T029 [US1] Adversarial: failed PATCH (500) → optimistic then revert to prior stage + destructive toast. `…/adversarial/sal-597.adv.test.ts`
- [X] T030 [US2] Adversarial: grey body `{stage:'grey'}`; grey→active sends `manualOverride:false`; active-pin omits it; `outreachTypeId` never sent. `…/adversarial/sal-597.adv.test.ts`
- [X] T031 [US1/US2] Unit: constants + STAGE_META/STAGE_ORDER + grey colour distinct from active trio. `…/unit/sal-597.unit.test.ts`
- [ ] T032 ⚠️ OPTIONAL live Playwright E2E (needs env + creds): grey filter shows only grey contacts; reload persistence; cross-view consistency.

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
