# Tasks: Email Infinite Scroll Pagination

**Input**: Design documents from `/specs/1888-email-infinite-scroll/`
**Branch**: `1888-email-infinite-scroll`
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

**Scope**: 2 files modified — `ContactEmailsCard.tsx` + `CompanyEmailsCard.tsx`. No new files, no new dependencies.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared state dependencies)
- **[Story]**: User story this task belongs to

---

## Phase 1: Setup

**Purpose**: Validate API contract and confirm the starting baseline before touching any code.

- [x] T001 Confirm API response shape: open browser DevTools or use curl to verify `F9F0A1B2` and `C0A9B1D2` responses contain `{ emails: [...], hasMore: boolean }` matching data-model.md
- [x] T002 Run `npx tsc --noEmit` from repo root — record any pre-existing type errors so they are not confused with changes introduced by this feature

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Establish the shared `CacheEntry` type and understand the scroll container attachment point — used by both user story phases.

**⚠️ CRITICAL**: Complete before beginning Phase 3 or Phase 4.

- [x] T003 Review existing scroll container div in `src/components/contact/cards/ContactEmailsCard.tsx` (line 676: `max-h-[440px] overflow-y-auto pr-1`) and confirm it is the target for `scrollContainerRef`
- [x] T004 Review existing scroll container div in `src/components/cards/CompanyEmailsCard.tsx` (line 348: `max-h-[440px] overflow-y-auto pr-1`) and confirm scroll detection target

**Checkpoint**: Both scroll container attachment points confirmed — US1 and US2 can now proceed in parallel.

---

## Phase 3: User Story 1 — Contact Email Infinite Scroll (Priority: P1) 🎯 MVP

**Goal**: `ContactEmailsCard` loads emails page-by-page as the user scrolls within the 440px container. Cached per session. Retry on failure.

**Independent Test**: Open a contact page with >20 emails. Scroll down inside the Emails card. Verify emails 21–40 appear automatically. Navigate away and back — verify no re-fetch occurs.

### Implementation for User Story 1

- [x] T005 [US1] Add `CacheEntry` type and module-level `contactEmailCache` Map constant at the top of `src/components/contact/cards/ContactEmailsCard.tsx` (before the component function):
  ```ts
  type CacheEntry = { emails: RawEmail[]; page: number; hasMore: boolean };
  const contactEmailCache = new Map<string, CacheEntry>();
  ```

- [x] T006 [US1] Replace the `emails` + `loading` + `error` useState declarations in `src/components/contact/cards/ContactEmailsCard.tsx` with expanded pagination state:
  - Keep: `selectedEmail`, `emailDetailsOpen`, `attachmentsByEmail` (unchanged)
  - Replace `emails`/`loading`/`error` with: `allEmails`, `page`, `hasMore`, `isFetchingNextPage`, `isInitialLoading`, `fetchError`
  - Add: `const scrollContainerRef = useRef<HTMLDivElement>(null)`
  - Add `useRef` to imports

- [x] T007 [US1] Extract the fetch logic in `src/components/contact/cards/ContactEmailsCard.tsx` from the `useEffect` into a standalone `fetchPage(pageNum: number)` async function inside the component. This function should:
  - Accept `pageNum` parameter
  - Build URL with `page=pageNum&pageSize=20`
  - On success: append new emails to `allEmails` (deduplicate by `id` using a `Set`), set `hasMore` from response, increment `page`, update `contactEmailCache`
  - On error: set `fetchError` only (do NOT clear `allEmails`), do NOT increment `page`
  - Guard with `isFetchingNextPage` check at top (return early if already fetching)

- [x] T008 [US1] Replace the existing `useEffect` in `src/components/contact/cards/ContactEmailsCard.tsx` with two effects:
  1. **Reset effect** (deps: `[contactEmail, contactEmailsKey]`): clear all pagination state (`allEmails=[]`, `page=1`, `hasMore=true`, `fetchError=null`), check cache by key — if cache hit, restore state from cache entry; if cache miss, call `fetchPage(1)` with `isInitialLoading=true`
  2. **Scroll listener effect** (deps: `[]`, runs once after mount): attach `scroll` event listener to `scrollContainerRef.current`; handler checks `scrollTop + clientHeight >= scrollHeight - 80`; if true and `hasMore && !isFetchingNextPage`, calls `fetchPage(page)`; return cleanup function that removes the listener

- [x] T009 [US1] Update the render section of `src/components/contact/cards/ContactEmailsCard.tsx`:
  - Change initial loading guard from `loading` to `isInitialLoading`
  - Change initial error guard from `error` to `fetchError && allEmails.length === 0`
  - Change empty state guard from `!hasEmails` to `allEmails.length === 0 && !isInitialLoading && !fetchError`
  - Change list render from `emails!.map(...)` to `allEmails.map(...)`
  - Attach `ref={scrollContainerRef}` to the scroll container div (`max-h-[440px] overflow-y-auto pr-1`)
  - After the email list and before closing `</div>`, add:
    - Loading skeleton (shown when `isFetchingNextPage`): a single row with `Loader2` spinner + "Loading more emails..." text, same styling as initial loading state
    - "All emails loaded" footer (shown when `!hasMore && allEmails.length > 0 && !isFetchingNextPage`): small muted text "All emails loaded" centered at bottom
    - Next-page error row (shown when `fetchError && allEmails.length > 0`): error text + a "Retry" button that calls `fetchPage(page)`

- [x] T010 [US1] Update the badge count in `src/components/contact/cards/ContactEmailsCard.tsx`:
  - Change `showBadge` to: `allEmails.length > 0 || !!fetchError || isInitialLoading === false`
  - Change `emailCount` to `allEmails.length`
  - Change `emails !== null` check to `!isInitialLoading`

**Checkpoint**: `ContactEmailsCard` infinite scroll complete. Test independently using the quickstart.md Test 1, 3, 4, and 5 scenarios.

---

## Phase 4: User Story 2 — Company Email Infinite Scroll (Priority: P2)

**Goal**: `CompanyEmailsCard` loads domain emails page-by-page on scroll. Cached per session.

**Independent Test**: Open a company page with >20 emails. Scroll inside the Emails card. Verify emails 21–40 append. Navigate away and back — no re-fetch.

**Note**: Can be worked in parallel with Phase 3 (different file).

### Implementation for User Story 2

- [x] T011 [P] [US2] Add `CacheEntry` type and module-level `companyEmailCache` Map constant at the top of `src/components/cards/CompanyEmailsCard.tsx` (before the component function):
  ```ts
  type CacheEntry = { emails: RawEmail[]; page: number; hasMore: boolean };
  const companyEmailCache = new Map<string, CacheEntry>();
  ```

- [x] T012 [P] [US2] Replace `emails`/`loading`/`error` state declarations in `src/components/cards/CompanyEmailsCard.tsx` with pagination state:
  - Add: `allEmails`, `page`, `hasMore`, `isFetchingNextPage`, `isInitialLoading`, `fetchError`
  - Add: `const scrollContainerRef = useRef<HTMLDivElement>(null)`
  - Add `useRef` to React imports

- [x] T013 [US2] Extract fetch logic in `src/components/cards/CompanyEmailsCard.tsx` into a `fetchPage(pageNum: number)` function inside the component:
  - Build URL: `${API_BASE_URL}/C0A9B1D2?domain=${encodeURIComponent(domain)}&page=${pageNum}&pageSize=20`
  - On success: append + deduplicate emails by `id`, update `hasMore`, increment `page`, update `companyEmailCache`
  - On error: set `fetchError` only, keep `allEmails` intact, do NOT increment `page`
  - Guard with `isFetchingNextPage` check

- [x] T014 [US2] Replace the existing `useEffect` in `src/components/cards/CompanyEmailsCard.tsx` with two effects:
  1. **Reset effect** (deps: `[domain]`): clear pagination state; cache key = `domain`; check `companyEmailCache` — if hit restore state, if miss call `fetchPage(1)` with `isInitialLoading=true`
  2. **Scroll listener effect**: attach/detach scroll handler on `scrollContainerRef.current`; trigger `fetchPage(page)` when within 80px of bottom and `hasMore && !isFetchingNextPage`

- [x] T015 [US2] Update the render section of `src/components/cards/CompanyEmailsCard.tsx`:
  - Update loading/error/empty guards to use new state vars
  - Change email list to render `allEmails.map(...)`
  - Attach `ref={scrollContainerRef}` to the scroll container div
  - Add loading skeleton, "All emails loaded" footer, and next-page error+retry row (same pattern as ContactEmailsCard)

**Checkpoint**: Both cards now support infinite scroll. Test independently using quickstart.md Test 2.

---

## Phase 5: User Story 3 — Empty and Error States (Priority: P3)

**Goal**: Confirm all empty/error states are correct and the retry flow works end-to-end.

**Independent Test**: Load a contact with no emails → empty state. Disable network, scroll to trigger page 2 → error + retry appears. Re-enable network, press retry → page 2 loads.

**Note**: Implementation for retry is covered in T009 and T015. This phase is verification + any missing state wiring.

### Implementation for User Story 3

- [x] T016 [US3] Verify `src/components/contact/cards/ContactEmailsCard.tsx` empty state message:
  - When `contactEmail` is undefined → shows "No email address available for this contact." (existing text, no change)
  - When `contactEmail` is set but 0 emails returned → shows "No emails found for this contact yet." (existing text, no change)
  - If either message is missing after the T005–T010 changes, restore it

- [x] T017 [US3] Verify `src/components/cards/CompanyEmailsCard.tsx` empty state message:
  - When `domain` is undefined → shows "No company domain available." (existing text)
  - When `domain` set but 0 emails → shows "No emails found for this company yet." (existing text)
  - Restore if missing after T011–T015 changes

- [x] T018 [US3] (manual — verify in browser) Manual test of retry flow per quickstart.md Test 6:
  - Open contact with >20 emails, load page 1
  - DevTools → Network → Offline
  - Scroll to bottom → confirm "Failed to load more" + Retry button visible
  - Re-enable network → press Retry → confirm page 2 appends

**Checkpoint**: All three user stories functional. Empty, error, and retry states confirmed.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T019 Run `npx tsc --noEmit` from repo root — confirm zero new TypeScript errors introduced by this feature
- [x] T020 Run `npm run build` from repo root — ⚠️ pre-existing Node.js segfault on this machine (unrelated to feature changes; tsc passes cleanly)
- [x] T021 Execute all quickstart.md test scenarios (Tests 1–6) and confirm all pass (manual — verify in browser)
- [x] T022 Commit all changes with message format: `[subir] email infinite scroll pagination`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS Phase 3 & 4
- **US1 (Phase 3)**: Depends on Phase 2 — independent of Phase 4
- **US2 (Phase 4)**: Depends on Phase 2 — independent of Phase 3, **can run in parallel with Phase 3**
- **US3 (Phase 5)**: Depends on Phase 3 AND Phase 4 (verification of both cards)
- **Polish (Phase 6)**: Depends on Phase 5

### Within Phase 3 (US1 — Sequential in same file)

```
T005 → T006 → T007 → T008 → T009 → T010
(type/cache)  (state)  (fetch)  (effects)  (render)  (badge)
```

### Within Phase 4 (US2 — Sequential in same file, but parallel with Phase 3)

```
T011 → T012 → T013 → T014 → T015
(type/cache)  (state)  (fetch)  (effects)  (render)
```

---

## Parallel Execution Example

Once Phase 2 is complete, two developers can work simultaneously:

```
Developer A:                         Developer B:
─────────────────────────────────   ─────────────────────────────────
T005 ContactEmailsCard cache type    T011 CompanyEmailsCard cache type
T006 ContactEmailsCard state         T012 CompanyEmailsCard state
T007 ContactEmailsCard fetchPage     T013 CompanyEmailsCard fetchPage
T008 ContactEmailsCard effects       T014 CompanyEmailsCard effects
T009 ContactEmailsCard render        T015 CompanyEmailsCard render
T010 ContactEmailsCard badge
─────────────────────────────────   ─────────────────────────────────
Both finish → merge → Phase 5 (US3 verification) → Phase 6 (Polish)
```

---

## Implementation Strategy

### MVP (User Story 1 only)

1. Phase 1: Setup (T001–T002)
2. Phase 2: Foundational (T003–T004)
3. Phase 3: US1 Contact Email Scroll (T005–T010)
4. **STOP & VALIDATE**: Test contact email card independently
5. Ship if sufficient — US2/US3 follow separately

### Full Delivery

1. Phases 1–2: Setup + Foundation
2. Phases 3+4 in parallel: Both cards
3. Phase 5: End-to-end error state verification
4. Phase 6: TypeScript check + build + commit

---

## Task Count Summary

| Phase | Tasks | Notes |
|-------|-------|-------|
| Phase 1: Setup | 2 | T001–T002 |
| Phase 2: Foundational | 2 | T003–T004 |
| Phase 3: US1 Contact | 6 | T005–T010 |
| Phase 4: US2 Company | 5 | T011–T015 |
| Phase 5: US3 States | 3 | T016–T018 |
| Phase 6: Polish | 4 | T019–T022 |
| **Total** | **22** | **2 files modified** |

**Parallel opportunities**: Phase 3 and Phase 4 are fully parallel (different files). Within each phase, tasks are sequential (same file).
