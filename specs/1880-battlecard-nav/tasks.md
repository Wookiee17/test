# tasks.md – Manage Battle Card Navigation Consistency

## Phase 1 – Setup
**Goal:** Ensure the workspace is ready to implement battle card navigation fixes.
**Independent Test:** All commands run without errors; repo builds successfully via `npm run build`.

- [ ] T001 Confirm repository dependencies by running `npm install` at `package.json` (repo root).
- [ ] T002 Capture current UI state with screenshots/logs for `/battlecards` vs `/managebattlecards` to validate regressions later (manual QA notes in `specs/1880-battlecard-nav/IMPLEMENTATION_SUMMARY.md`).
- [ ] T003 Verify existing analytics hooks for sidebar clicks in `src/components/Sidebar.tsx` to understand current tracking behavior.

## Phase 2 – Foundational
**Goal:** Align routing primitives so manage/battlecard modules have distinct paths ready for story work.
**Independent Test:** Navigating directly to each registered route loads Dashboard without 404s.

- [ ] T004 Update battle card template routes in `src/App.tsx` to include `/battlecardtemplates` and optional `:templateId` path segments.
- [ ] T005 Ensure `Dashboard` sets the correct `selectedMenu` for `/battlecardtemplates*` URLs inside `src/pages/Dashboard.tsx` (initialMenu parsing and effect hook).
- [ ] T006 Add/confirm Zustand or local state wiring so `selectedMenu` persists across refreshes in `src/pages/Dashboard.tsx` (reuse existing pattern for other menus).

## Phase 3 – User Story 1 (P1) – Stay in Manage View while selecting cards
**Goal:** Clicking Manage Battle Card items keeps users under `/managebattlecards` and never jumps to `/battlecards`.
**Independent Test:** Manually click sidebar entry and list items; URL remains `/managebattlecards` while detail updates in place.

- [ ] T007 [US1] Normalize sidebar label mapping for "Manage Battle Cards" and "Battle Card Template" entries in `src/components/Sidebar.tsx` (routeForMenu + click handler).
- [ ] T008 [US1] Update manage battle card list click handlers in `src/components/battlecards/ManageBattleCardsList.tsx` (or equivalent) to call a local `selectCard` action instead of `navigate('/battlecards/:id')`.
- [ ] T009 [US1] Wire `Dashboard` center pane to load selection via local state (e.g., `selectedManageBattleCardId`) in `src/pages/Dashboard.tsx` so changes propagate without route changes.
- [ ] T010 [US1] Ensure analytics events differentiate manage vs read-only clicks in `src/utils/analytics.ts` (new event name or additional property) to reflect Manage workspace usage.
- [ ] T011 [P] [US1] Add regression test or Cypress note verifying sidebar selection stays on manage path (test stub in `tests/components/battlecards/manageNavigation.test.tsx`).

## Phase 4 – User Story 2 (P2) – Shareable manage-state URL
**Goal:** Refreshing or sharing `/managebattlecards/:id` restores the same selection.
**Independent Test:** Load `/managebattlecards/{validId}` directly; matching card auto-selects once data resolves.

- [ ] T012 [US2] Extend React Router definitions in `src/App.tsx` and `src/pages/Dashboard.tsx` to read optional `:battleCardId` params for manage routes.
- [ ] T013 [US2] On initial load, wait for battle card data fetch then select the ID from params (fallback to first card) inside `src/pages/Dashboard.tsx`.
- [ ] T014 [US2] Update manage battle card detail component (e.g., `src/components/battlecards/ManageBattleCardDetail.tsx`) to push history state via `navigate(`/managebattlecards/${id}`)` whenever selection changes.
- [ ] T015 [P] [US2] Add manual QA script in `specs/1880-battlecard-nav/quickstart.md` describing refresh/share verification steps.

## Phase 5 – User Story 3 (P3) – Safe fallback for invalid IDs
**Goal:** Invalid or missing IDs must show a friendly fallback without leaving manage workspace.
**Independent Test:** Visit `/managebattlecards/bad-id`; UI stays on manage layout and surfaces inline error.

- [ ] T016 [US3] Add guard in `src/pages/Dashboard.tsx` to detect when requested battle card ID is absent and display fallback alert banner (state stored in Dashboard).
- [ ] T017 [US3] Update manage detail component in `src/components/battlecards/ManageBattleCardDetail.tsx` to render an inline "card not found" message plus first available card button.
- [ ] T018 [P] [US3] Document error-handling UX in `specs/1880-battlecard-nav/spec.md` edge cases section (append scenario results) for QA visibility.

## Phase 6 – Polish & Cross-Cutting
**Goal:** Final refinements, UI cleanup, and documentation.
**Independent Test:** All lint/tests pass; UI polish verified in dark/light themes.

- [ ] T019 Remove unused ellipsis button from `src/components/battleCardTemplate/BattleCardTemplateList.tsx` header and ensure spacing matches Teams guidelines.
- [ ] T020 Update `specs/1880-battlecard-nav/IMPLEMENTATION_SUMMARY.md` with screenshots + test evidence after validation.
- [ ] T021 Run `npm run lint && npm run test -- --runInBand` to ensure no regressions before handoff.

## Dependencies & Execution Order
1. **Phase 1** must complete before touching routes/components to avoid churn from stale installs.
2. **Phase 2** provides the routing foundation required for all user stories.
3. **Phase 3 (US1)** is MVP-critical and must finish before sharing URLs (US2) or handling invalid IDs (US3).
4. **Phase 4** depends on stable selection state from Phase 3.
5. **Phase 5** depends on param-handling from Phase 4 to evaluate invalid IDs.
6. **Phase 6** can run once functional stories are complete.

## Parallel Opportunities
- T010 (analytics) can run in parallel with UI wiring once routes exist.
- T011 test work can start after T008–T009 since it reads from stable APIs.
- T015 quickstart documentation can proceed concurrently with code once routing contract defined.
- T018 documentation update can run alongside fallback UI work (T016/T017).

## MVP Scope
Deliver Phases 1–3 to satisfy P1 user story: sidebar navigation never leaves `/managebattlecards` and detail pane updates in place. Subsequent phases enhance shareability and error handling.
