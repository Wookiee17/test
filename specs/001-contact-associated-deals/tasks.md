# Tasks: Contact Associated Deals

**Input**: Design documents from `specs/001-contact-associated-deals/`  
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓, quickstart.md ✓  
**Tests**: Not requested — no test tasks generated  
**Branch**: `001-contact-associated-deals`

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies between them)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: Confirm environment and reference patterns before writing code

- [x] T001 Verify src/utils/indexedDB.ts exports `getFromIndexedDB`, `saveToIndexedDB`, `DEFAULT_CARD_CACHE_TTL`, and that `contact_card_cache` is a registered store (reference ContactPastMeetingsCard pattern while scaffolding T004/T005)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: TypeScript types and file scaffolds that all user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Add `ContactAssociatedDeal` and `ContactDealsResponse` interfaces to src/types/index.ts — shapes defined in data-model.md (dealId, dealName, companyName, stage, role, associatedAt; data[], totalCount, page, pageSize, hasNextPage)
- [x] T004 [P] Create src/components/contact/hooks/useContactDeals.ts — scaffold only: import types from T003, declare state variables (deals, totalCount, hasNextPage, currentPage, isLoading, isRevalidating, isFetchingMore, error), export empty `useContactDeals(contactId: string)` hook returning all state + stub `loadMore()` and `retry()`
- [x] T005 [P] Create src/components/contact/cards/ContactDealsCard.tsx — scaffold only: import types, define props interface `{ contactId: string; onLoadingComplete?: (data: ContactAssociatedDeal[]) => void; onLoadingError?: (err: Error) => void }`, return loading skeleton placeholder

**Checkpoint**: Types defined, both new files exist and compile — user story implementation can now begin

---

## Phase 3: User Story 1 — View Associated Deals (Priority: P1) 🎯 MVP

**Goal**: Render a fully functional Deals card on the contact detail page showing deal list, loading, empty, and error states with total count in the header

**Independent Test**: Navigate to any contact detail page that has associated deals — a "Deals (N)" card appears in the card grid with at least one row showing dealName, companyName, stage, role, and associatedAt date. Navigate to a contact with no deals — card shows empty state. Disconnect network — card shows error state with a retry button.

### Implementation

- [x] T006 [US1] Implement IndexedDB cache read in src/components/contact/hooks/useContactDeals.ts — on mount call `getFromIndexedDB('contact_card_cache', \`contactDeals_${contactId}\`)`; if result exists and timestamp is within `DEFAULT_CARD_CACHE_TTL`, set `deals`, `totalCount`, `hasNextPage` from cached data and set `isLoading=false`
- [x] T007 [US1] Implement `fetchDealsPage(contactId, page)` function in src/components/contact/hooks/useContactDeals.ts — `GET /F3A9B2C6/contacts/${contactId}/deals?page=${page}&pageSize=20` with `authToken` header from `localStorage`, return typed `ContactDealsResponse`
- [x] T008 [US1] Implement stale-while-revalidate mount effect in src/components/contact/hooks/useContactDeals.ts — always fire background `fetchDealsPage(contactId, 1)` on mount regardless of cache hit; on response: **only replace `deals[]` if `currentPage === 1`** (user has not scrolled past page 1 — avoids discarding infinite-scroll pages); always update `totalCount`/`hasNextPage` and write cache (`saveToIndexedDB('contact_card_cache', \`contactDeals_${contactId}\`, { data, totalCount, hasNextPage, timestamp: Date.now() })`); set `isRevalidating=false`; on error: set `error` only if no cached data was shown (cache miss path)
- [x] T009 [US1] Implement `retry()` in src/components/contact/hooks/useContactDeals.ts — clear `error`, set `isLoading=true`, call `fetchDealsPage(contactId, 1)` and update state on response
- [x] T010 [US1] Implement loading skeleton in src/components/contact/cards/ContactDealsCard.tsx — when `isLoading=true`, render 3 `<Skeleton>` rows (shadcn/ui Skeleton) inside a card wrapper matching the height of a deal row
- [x] T011 [US1] Implement empty state in src/components/contact/cards/ContactDealsCard.tsx — when `!isLoading && !error && deals.length === 0`, render a centered message: "No deals associated with this contact"
- [x] T012 [US1] Implement error state in src/components/contact/cards/ContactDealsCard.tsx — when `error` is set, render error message and a "Retry" button that calls `retry()`; clear error on retry
- [x] T013 [US1] Implement `DealRow` inline sub-component in src/components/contact/cards/ContactDealsCard.tsx — renders one row with: `dealName` (primary text), `companyName` (secondary text), `stage` as a plain styled `<span>` (no shadcn Badge — use custom Tailwind span consistent with ContactEmailsCard/ContactDMsCard badge pattern), `role` (small label, show "—" if null), and `associatedAt` formatted with `toLocaleDateString({ month: "short", day: "numeric", year: "numeric" })` (show "—" if null)
- [x] T014 [US1] Implement card header and populated list in src/components/contact/cards/ContactDealsCard.tsx — header shows "Deals ({totalCount})"; map `deals` to `<DealRow>` with `key={deal.dealId}`; call `onLoadingComplete(deals)` after first successful data load, `onLoadingError(error)` when error state is set
- [x] T015 [P] [US1] Register ContactDealsCard in src/components/contact/ContactTabularView.tsx — add import, then add render block after `ContactWorkCard` section rendered **unconditionally** (no `contactCards.some()` gate — card config is server-driven from `askViviCards` localStorage and has no entry for this card): `{selectedContactId && (<div className="mb-4"><ContactDealsCard contactId={selectedContactId} onLoadingComplete={(data) => handleCardDataComplete('contactDeals', data)} onLoadingError={(error) => failCardLoading('contactDeals', error)} /></div>)}`

**Checkpoint**: User Story 1 fully functional — Deals card shows on contact detail, handles all states, header shows total count

---

## Phase 4: User Story 2 — Navigate to a Deal (Priority: P2)

**Goal**: Clicking a deal row navigates the user to that deal's detail page at `/d/:dealId`

**Independent Test**: With Deals card showing at least one deal row, click the row — app navigates to `/d/${dealId}`. Press browser back — returns to contact detail page.

### Implementation

- [x] T016 [US2] Add click navigation to `DealRow` in src/components/contact/cards/ContactDealsCard.tsx — import `useNavigate` from `react-router-dom`, pass `onClick={() => navigate(\`/d/${deal.dealId}\`)}` to each row
- [x] T017 [US2] Add interactive styles to `DealRow` in src/components/contact/cards/ContactDealsCard.tsx — `cursor-pointer`, `hover:bg-muted/50` Tailwind classes; add `tabIndex={0}` and `onKeyDown` handler (trigger on Enter/Space) for keyboard accessibility

**Checkpoint**: User Stories 1 and 2 both work — list displays AND deal rows are clickable and navigate correctly

---

## Phase 5: User Story 3 — Infinite Scroll (Priority: P3)

**Goal**: Automatically load the next page of deals when the user scrolls to the bottom of the list; no button press required

**Independent Test**: Using a contact with more than 20 deals, scroll to the bottom of the Deals card — the next 20 deals append without a button press. Scroll again — further pages load. After all deals load (`hasNextPage=false`), no further fetches fire.

### Implementation

- [x] T018 [US3] Implement `loadMore()` in src/components/contact/hooks/useContactDeals.ts — guard: return early if `!hasNextPage` or `isFetchingMore`; set `isFetchingMore=true`; call `fetchDealsPage(contactId, currentPage + 1)`; on response append results to `deals[]`, update `hasNextPage`, increment `currentPage`, set `isFetchingMore=false`
- [x] T019 [P] [US3] Add infinite scroll trigger to src/components/contact/cards/ContactDealsCard.tsx — declare `sentinelRef = useRef<HTMLDivElement>(null)`; add `useEffect` with `IntersectionObserver` that calls `loadMore()` when sentinel enters viewport; render `<div ref={sentinelRef} />` below the deal list; render a small spinner when `isFetchingMore=true`; observer must disconnect on component unmount

**Checkpoint**: All three user stories are independently functional — list shows, rows navigate, infinite scroll appends pages

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final quality pass across all stories

- [x] T020 [P] Confirm `associatedAt` date formatting in src/components/contact/cards/ContactDealsCard.tsx uses `toLocaleDateString({ month: "short", day: "numeric", year: "numeric" })` consistent with ContactEmailsCard — verify output matches "Mar 15, 2026" pattern
- [x] T021 [P] Add `aria-label="Associated deals"` to the deal list container and `role="list"`/`role="listitem"` to the list and each row in src/components/contact/cards/ContactDealsCard.tsx (quality improvement — aligns with SC-004 no blank screens or uncaught exceptions)
- [ ] T022 Manual verification pass — run through all 7 items in the quickstart.md testing checklist; additionally verify: (a) deals render newest-first (FR-011 sort order), (b) cached load renders without spinner on revisit and live fetch completes under 2 seconds on standard network (SC-002)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately (1 task after merging T001/T002)
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 completion (T003–T005 done)
- **US2 (Phase 4)**: Depends on T013/T014 (DealRow must exist before adding click handler)
- **US3 (Phase 5)**: Depends on T006–T009 (hook must exist before adding loadMore)
- **Polish (Phase 6)**: Depends on all user story phases complete

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational — no dependency on US2 or US3
- **US2 (P2)**: Extends DealRow from US1 — must come after T013
- **US3 (P3)**: Extends hook from US1 — must come after T009; card changes after T014

### Within Each Phase — Parallel Opportunities

**Phase 2**: T004 and T005 can run in parallel (both depend on T003 only)

**Phase 3 (US1)**:
- T006 → T007 → T008 → T009 (sequential — each builds on previous in same file)
- T010, T011, T012 (sequential in same file — different render branches, but build incrementally)
- T013 → T014 (DealRow before header wires it in)
- T015 [P] — different file (ContactTabularView), can proceed once T005 scaffold exists

**Phase 5 (US3)**: T018 [P] with T019 — different files (hook vs card)

---

## Parallel Execution Examples

### Phase 2 — After T003 completes:

```
Parallel:
  Task T004: "Create useContactDeals.ts scaffold in src/components/contact/hooks/"
  Task T005: "Create ContactDealsCard.tsx scaffold in src/components/contact/cards/"
```

### Phase 3 — After T009 (hook complete):

```
Parallel:
  Task T015: "Register ContactDealsCard in ContactTabularView.tsx"
  (while T010–T014 continue building card internals)
```

### Phase 5 — After T014 (card complete):

```
Parallel:
  Task T018: "Implement loadMore() in useContactDeals.ts"
  Task T019: "Add IntersectionObserver + sentinel div in ContactDealsCard.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (T003–T005)
3. Complete Phase 3: User Story 1 (T006–T015)
4. **STOP AND VALIDATE**: Deals card renders, shows list/loading/empty/error, total count in header
5. Demo — this is a working, valuable increment

### Incremental Delivery

1. Setup + Foundational → file scaffolds ready
2. US1 complete → Deals card visible with full display (MVP ✓)
3. US2 complete → Deal rows become clickable (navigation ✓)
4. US3 complete → Infinite scroll for heavy users (completeness ✓)
5. Polish → accessibility + date format consistency

---

## Notes

- Total tasks: 22 (T001–T022; Phase 1 reduced from 2→1 task after merging setup checks)
- Tasks per story: US1 = 10, US2 = 2, US3 = 2, Setup/Foundation/Polish = 8
- Parallel opportunities: T004/T005, T015, T018/T019, T020/T021
- No test tasks — tests not requested in spec
- [P] = different files with no blocking dependency between them
- Commit after each phase checkpoint at minimum
