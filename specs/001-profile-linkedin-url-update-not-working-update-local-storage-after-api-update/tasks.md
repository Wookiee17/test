# Tasks: Profile LinkedIn URL Local Storage Sync

**Input**: Design documents from `/specs/001-profile-linkedin-url-update-not-working-update-local-storage-after-api-update/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)

---

## Phase 0: Identify the failing flow (short investigation)

- [ ] T001 [US1] Locate the UI entry point where LinkedIn URL is updated (profile/contact edit form) and confirm where the new value is written in memory vs persisted locally (likely `src/components/**` and `src/utils/indexedDB.ts`).
- [ ] T002 [US1] Identify which local persistence mechanism is used for the affected record after updates (IndexedDB contact object store, list cache, or localStorage) and document the expected write path.

---

## Phase 1: User Story 1 - Updated LinkedIn URL persists everywhere (Priority: P1)

**Goal**: After successful API update, the updated LinkedIn URL is persisted to local storage/IndexedDB and reflected across UI and after refresh.

**Independent Test**: Update LinkedIn URL, verify UI updates immediately, refresh page, verify value persists.

- [ ] T003 [US1] Add/update an IndexedDB helper that persists the updated profile/contact record after successful update (e.g., `updateContactObject`/`saveContactObject` usage in `src/utils/indexedDB.ts`, or equivalent profile storage function).
- [ ] T004 [US1] Update the LinkedIn URL update handler to call the local persistence helper only after API success (component likely in `src/components/contact/**` or profile/settings component).
- [ ] T005 [US1] Ensure any in-memory list caches that also contain LinkedIn URL are updated (e.g., `updateContactInCache` or similar) so list views don’t show stale values.
- [ ] T006 [US1] Verify that the detail view refresh path (if any) uses the updated object (not stale list data) when re-fetching or re-rendering.

---

## Phase 2: User Story 2 - Offline/slow network behavior stays consistent (Priority: P2)

**Goal**: Failed updates do not change local persisted value.

**Independent Test**: Force API failure and ensure local value remains unchanged after refresh.

- [ ] T007 [US2] Ensure the local persistence call is gated strictly behind API success; add defensive handling so exceptions in persistence don’t mask API errors.
- [ ] T008 [US2] Validate UX behavior on failure: UI should revert/keep previous value and show error (no silent local overwrite).

---

## Phase 3: User Story 3 - Multi-view consistency (Priority: P3)

**Goal**: All views show the same LinkedIn URL after update.

**Independent Test**: Open multiple views that display LinkedIn URL (list + detail/tab), update once, verify both reflect the new value.

- [ ] T009 [US3] Confirm and fix any additional read paths that might still be pulling LinkedIn URL from stale storage (e.g., cached API responses, cached list pages).
- [ ] T010 [US3] Validate consistency across navigation: list → detail → back, refresh, and direct-open routes (if applicable).

---

## Phase 4: Polish

- [ ] T011 [P] Add minimal console/debug logging (if project convention allows) around persistence success/failure to aid troubleshooting.
- [ ] T012 Run app locally and manually verify acceptance scenarios from spec.md.
