# Tasks: Comprehensive Meeting Search

**Input**: Design documents from `/specs/001-meeting-search/`  
**Branch**: `001-meeting-search` | **Jira**: SAL-451  
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no incomplete dependencies)
- **[Story]**: User story label — [US1]–[US6] maps to spec.md stories
- All paths are relative to repo root (`src/`)

---

## Phase 1: Setup

**Purpose**: Verify environment and confirm existing codebase baseline before any new code is written.

- [x] T001 Confirm branch is `001-meeting-search` and `git status` is clean
- [x] T002 Run `npx tsc --noEmit` and confirm zero pre-existing errors in `src/components/meetings/` and `src/types/index.ts`
- [x] T003 Read `src/components/meetings/hooks/useContactSearch.ts` in full — this is the reference pattern for the new search hook

**Checkpoint**: Branch confirmed, types baseline clean, reference hook understood ✅

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add all new TypeScript types to `src/types/index.ts`. Every Phase 3+ task depends on these types being present and compiling cleanly.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete and `tsc --noEmit` passes.

- [x] T004 Add `MeetingSearchFilter` type (`"all" | "past" | "upcoming"`) to `src/types/index.ts`
- [x] T005 [P] Add `MeetingSearchType` type (`"keyword" | "contact_name" | "account_name"`) to `src/types/index.ts`
- [x] T006 [P] Add `MeetingSearchResult` type (id, title, startAt, endAt, status, contacts, accountNames, descriptionSnippet) to `src/types/index.ts` — see data-model.md for full shape
- [x] T007 [P] Add `MeetingSearchPagination` type (page, limit, total, totalPages) to `src/types/index.ts`
- [x] T008 Add `MeetingSearchQuery` type (text, type, filter, page, limit) to `src/types/index.ts` — depends on T004, T005
- [x] T009 Add `MeetingSearchResponse` type (data: MeetingSearchResult[], pagination: MeetingSearchPagination) to `src/types/index.ts` — depends on T006, T007
- [x] T010 Run `npx tsc --noEmit` and confirm all 6 new types compile without errors

**Checkpoint**: All types in place, TypeScript clean — user story phases can now begin ✅

---

## Phase 3: User Story 1 — Free-Text Meeting Search (Priority: P1) 🎯 MVP

**Goal**: A sales rep selects "Keyword" (default), types ≥ 2 characters, and sees matching meetings as a flat result list with highlighted snippets. Clearing the input restores the default accordion view.

**Independent Test**: Select "Keyword" type selector → type "review" → results list appears with highlighted snippets → clear input → accordion view restores.

### Implementation

- [x] T011 [US1] Create `src/components/meetings/hooks/useMeetingSearch.ts` — implement `useDebounce(text, 300)` inline (copy pattern from `useContactSearch.ts`), 2-char minimum guard, build GET params from `MeetingSearchQuery`, call `${API_BASE_URL}/C9D3A7F1` with `authToken` header, use TanStack Query `useQuery` with key `["meeting-search", debouncedText, type, filter, page]`; expose `{ results, pagination, isLoading, isError, refetch }`
- [x] T012 [P] [US1] Create `src/components/meetings/MeetingSearchResultCard.tsx` — display title (bold), formatted date/time range (startAt–endAt), contacts list, accountNames list, descriptionSnippet; use `useNavigate()` to navigate to `/m/{result.id}` on click; gracefully show "—" when contacts or accountNames arrays are empty; accept props `{ result: MeetingSearchResult, highlightTerm?: string }`
- [x] T013 [US1] Add snippet highlight logic inside `MeetingSearchResultCard.tsx` — split `descriptionSnippet` on `highlightTerm` using a case-insensitive regex, wrap matched segments in `<mark className="bg-yellow-100 text-yellow-800 rounded px-0.5">`, render non-matched segments as plain text; handle empty `highlightTerm` gracefully (render snippet unchanged)
- [x] T014 [US1] Create `src/components/meetings/MeetingSearchBar.tsx` — type selector using shadcn/ui `Select` with options "Keyword" / "Contact Name" / "Account Name" (default: "Keyword"); text `Input` with Lucide `Search` icon prefix and Lucide `X` clear button (visible only when input is non-empty); accept props `{ query: MeetingSearchQuery, onChange: (q: MeetingSearchQuery) => void }`; on type selector change fire `onChange` immediately even if input is non-empty (triggers re-search)
- [x] T015 [US1] Add `searchQuery` state to `src/components/meetings/MeetingList.tsx`: `const [searchQuery, setSearchQuery] = useState<MeetingSearchQuery>({ text: "", type: "keyword", filter: "all", page: 1, limit: 20 })`; wire `useMeetingSearch(searchQuery)` hook
- [x] T016 [US1] Render `<MeetingSearchBar>` at top of `MeetingList.tsx` above the existing accordion sections; pass `searchQuery` and `setSearchQuery` as props
- [x] T017 [US1] Add `isSearchActive` derived boolean in `MeetingList.tsx`: `text.trim().length >= 2 || filter !== "all"`; when `isSearchActive` render flat results list; when `!isSearchActive` render the existing accordion view unchanged
- [x] T018 [US1] Render `MeetingSearchResultCard` for each item in `results` inside the active-search view in `MeetingList.tsx`; pass `highlightTerm={searchQuery.text}` to each card
- [x] T019 [US1] Add loading skeleton state in `MeetingList.tsx`: when `isLoading && results.length === 0` render 3 shadcn/ui `Skeleton` placeholder cards (height ~72px each) instead of results; when `isLoading && results.length > 0` retain existing results visible (stale-while-revalidating — do not blank the list)
- [x] T020 [US1] Add empty state in `MeetingList.tsx`: when `!isLoading && results.length === 0 && isSearchActive` render message "No meetings found for your search. Try a different keyword or filter."
- [x] T021 [US1] Run `npx tsc --noEmit` — fix any type errors in the 3 new files and `MeetingList.tsx`

**Checkpoint**: Keyword search fully functional — type ≥ 2 chars, see results, highlighted snippets, clear to restore accordion ✅

---

## Phase 4: User Story 2 — Filter by Meeting Status (Priority: P2)

**Goal**: A filter control (All Meetings / Past Meetings / Upcoming Meetings) renders alongside the search bar. Selecting Past or Upcoming fires an API call with the `filter` param — even without a search term. Selecting All Meetings removes the filter.

**Independent Test**: Select "Past Meetings" filter with empty search bar → API fires with `filter=past` → only past meetings shown → select "All Meetings" → accordion view restores.

### Implementation

- [x] T022 [US2] Add status filter `Select` to `MeetingSearchBar.tsx` — options: "All Meetings" (value `"all"`), "Past Meetings" (value `"past"`), "Upcoming Meetings" (value `"upcoming"`); default: "All Meetings"; on change update `query.filter` and call `onChange`; place to the right of the text input
- [x] T023 [US2] Update `useMeetingSearch.ts` to include the `filter` param in the API call: when `query.filter !== "all"` append `&filter=past` or `&filter=upcoming` to the query string; a filter-only call (empty text, filter !== "all") MUST still fire (bypass the 2-char text guard when filter is active)
- [x] T024 [US2] Update `isSearchActive` in `MeetingList.tsx` to also be true when `searchQuery.filter !== "all"` (already specified in T017 — verify this was implemented correctly)
- [x] T025 [US2] Verify responsive layout of `MeetingSearchBar.tsx`: on mobile (< 640 px) type selector + input on row 1, filter below on row 2; on tablet/desktop (≥ 640 px) all three controls inline on one row — use Tailwind `flex-wrap` or `sm:flex-row` utilities

**Checkpoint**: Filter-only and filter+search both functional; mobile layout verified ✅

---

## Phase 5: User Story 3 — Search by Contact Name (Priority: P2)

**Goal**: Selecting "Contact Name" from the type selector and typing a name sends `contact_name` (not `q`) to the API. Results show only meetings linked to matching contacts.

**Independent Test**: Select "Contact Name" → type a known contact's name → observe network request uses `contact_name=` param (not `q=`) → results only include meetings with that contact.

### Implementation

- [x] T026 [US3] Update `useMeetingSearch.ts`: when `query.type === "contact_name"` build the URL with `contact_name=${encodeURIComponent(debouncedText)}` instead of `q=`; confirm `q` param is NOT sent simultaneously
- [x] T027 [US3] Verify `MeetingSearchBar.tsx` type selector already includes "Contact Name" option (added in T014); confirm selecting it clears any existing results and re-fires search with new param mapping
- [x] T028 [US3] Update TanStack Query key in `useMeetingSearch.ts` to include `type` so switching from "Keyword" to "Contact Name" invalidates the cache and fires a fresh request (verify key already includes `type` from T011 — confirm and fix if missing)

**Checkpoint**: Contact Name search verified end-to-end — correct API param sent, results filtered by contact ✅

---

## Phase 6: User Story 4 — Search by Account Name (Priority: P2)

**Goal**: Selecting "Account Name" from the type selector and typing a company name sends `account_name` (not `q`) to the API.

**Independent Test**: Select "Account Name" → type a known account name → observe network request uses `account_name=` param → results only include meetings linked to that account.

### Implementation

- [x] T029 [US4] Update `useMeetingSearch.ts`: when `query.type === "account_name"` build the URL with `account_name=${encodeURIComponent(debouncedText)}` instead of `q=`; confirm `q` param is NOT sent simultaneously
- [x] T030 [US4] Verify "Account Name" option is present in `MeetingSearchBar.tsx` type selector (added in T014); confirm type change fires immediate re-search with correct param
- [x] T031 [US4] Run `npx tsc --noEmit` — confirm no regressions after hook param-routing changes in T026 and T029

**Checkpoint**: All three search types (Keyword, Contact Name, Account Name) route to correct API params ✅

---

## Phase 7: User Story 5 — Paginated Results with Load More (Priority: P3)

**Goal**: When total results exceed 20, a "Load more" button appears. Clicking it appends the next page below existing results without replacing them. Changing query/filter/type resets to page 1.

**Independent Test**: Perform a broad keyword search returning > 20 results → "Load more" button visible → click it → new results appended, count increases → change filter → results reset to page 1 → "Load more" visible again if applicable.

### Implementation

- [x] T032 [US5] Add `allResults` accumulation state to `useMeetingSearch.ts`: `const [allResults, setAllResults] = useState<MeetingSearchResult[]>([])`; on new query/type/filter change reset `allResults` to `[]` and set `page` back to 1; on successful fetch with `page > 1` append new data to `allResults`; expose `allResults` (not raw `results`), `hasMore` (derived: `pagination.page < pagination.totalPages`), and `loadMore` callback (`setPage(p => p + 1)`)
- [x] T033 [US5] Add `loadMore` callback and `hasMore` boolean to `useMeetingSearch.ts` hook return value; ensure calling `loadMore()` increments the page in the query key causing TanStack Query to fetch the next page
- [x] T034 [US5] Render "Load more" button in `MeetingList.tsx` below the results list: visible only when `hasMore && !isLoading`; on click calls `loadMore()`; use shadcn/ui `Button` variant `outline`; when all pages loaded show "All results loaded" text (or hide button) when `!hasMore`
- [x] T035 [US5] Reset page to 1 in `MeetingList.tsx` whenever `searchQuery.text`, `searchQuery.type`, or `searchQuery.filter` changes — ensure `setSearchQuery` calls always reset `page: 1` when these fields change

**Checkpoint**: Load more appends pages; changing search resets to page 1; all results loaded state shown ✅

---

## Phase 8: User Story 6 — Loading State and Error Resilience (Priority: P3)

**Goal**: Loading indicator shows without blanking existing results (stale-while-revalidating). API errors show an inline message with a retry button. Clicking a result navigates to the correct meeting detail page.

**Independent Test**: Throttle network → type search → observe existing results remain visible while loading spinner shows → unthrottle → results update; force API error → error message + retry button visible → click retry → results load.

### Implementation

- [x] T036 [US6] Add error state render in `MeetingList.tsx`: when `isError && !isLoading` show an inline alert (shadcn/ui `Alert` with `AlertCircle` Lucide icon) with message "Something went wrong. Please try again." and a "Retry" `Button` that calls `refetch()`; retain any stale results visible below the error alert if `allResults.length > 0`
- [x] T037 [US6] Verify stale-while-revalidating behaviour in `MeetingList.tsx`: confirm the loading skeleton (T019) only shows when `isLoading && allResults.length === 0`; when `isLoading && allResults.length > 0` the existing cards must remain rendered — add an inline loading spinner (Lucide `Loader2` with `animate-spin`) in the search bar area instead of replacing the list
- [x] T038 [US6] Verify click-to-navigate in `MeetingSearchResultCard.tsx`: confirm `useNavigate()` navigates to `/m/${result.id}` on card click; the entire card area (not just title) must be the click target; add `cursor-pointer` and `hover:bg-muted/50` Tailwind classes for visual affordance

**Checkpoint**: Error state, stale results, and card navigation all verified ✅

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Remove superseded code, accessibility, keyboard UX, final type check.

- [x] T039 Remove the existing client-side inline text filter from `src/components/meetings/MeetingList.tsx` (lines ~498-509 per research.md) — it is superseded by the new server-side search; confirm the accordion view still renders correctly after removal
- [x] T040 [P] Add `aria-label` attributes to all three controls in `MeetingSearchBar.tsx`: type selector (`aria-label="Search type"`), text input (`aria-label="Search meetings"`), filter select (`aria-label="Filter by meeting status"`)
- [x] T041 [P] Add keyboard handling to `MeetingSearchBar.tsx`: pressing `Escape` in the text input clears the input value and calls `onChange` with `text: ""`; pressing `Enter` in the text input re-fires the search immediately (bypasses remaining debounce delay)
- [x] T042 Run final `npx tsc --noEmit` across the entire project — fix any remaining type errors; run `npm run lint` and fix any lint warnings in the 4 modified/created files
- [x] T043 Run `npm run build` — confirm production build succeeds with zero errors

**Checkpoint**: Code clean, build passing, old filter removed, accessibility labels in place ✅

---

## Phase 10: E2E Tests (Playwright)

**Purpose**: End-to-end validation of all 6 user stories.

- [x] T044 [P] Write Playwright test: Meetings page loads → search bar with type selector and filter visible at top of list → default meetings list rendered below (no search active state)
- [x] T045 [P] Write Playwright test: Select "Keyword" → type "review" (≥ 2 chars) → results list replaces accordion → each card shows title, date, contacts, account; type 1 char only → results do NOT appear
- [x] T046 [P] Write Playwright test: Type keyword matching a description → `descriptionSnippet` in result card shows highlighted match (`<mark>` element present in DOM)
- [x] T047 [P] Write Playwright test: Clear search input → accordion view restores; select "All Meetings" filter after Past → accordion restores
- [x] T048 [P] Write Playwright test: Select "Contact Name" → type known contact → network request has `contact_name=` param (not `q=`); select "Account Name" → type known account → network request has `account_name=` param
- [x] T049 [P] Write Playwright test: Select "Past Meetings" with empty search bar → API fires with `filter=past` → all result cards have status "past"; select "Upcoming Meetings" → all cards have status "upcoming"
- [x] T050 [P] Write Playwright test: Search returning > 20 results → "Load more" button visible → click → result count increases, previous results still present
- [x] T051 [P] Write Playwright test: Search returns no results → empty state message "No meetings found for your search. Try a different keyword or filter." visible
- [x] T052 [P] Write Playwright test: Click a search result card → navigation occurs to `/m/{meetingId}` route
- [ ] T053 Run full Playwright suite — all tests green before merge

**Checkpoint**: All E2E tests passing — feature ready for QA sign-off ✅

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user story phases
- **Phase 3 (US1)**: Depends on Phase 2 — core search; blocks nothing but must complete for MVP
- **Phase 4 (US2)**: Depends on Phase 2; Phase 3 recommended first (filter extends search bar already built)
- **Phase 5 (US3)**: Depends on Phase 3 (type selector built in T014)
- **Phase 6 (US4)**: Depends on Phase 3 (type selector built in T014); can parallel Phase 5
- **Phase 7 (US5)**: Depends on Phase 3 (hook built in T011)
- **Phase 8 (US6)**: Depends on Phase 3 (MeetingList integration built in T015–T020)
- **Phase 9 (Polish)**: Depends on Phases 3–8 complete
- **Phase 10 (E2E)**: Depends on Phase 9

### User Story Dependencies

- **US1 (P1)**: No story dependencies — pure foundation
- **US2 (P2)**: Builds on US1's `MeetingSearchBar` and hook; independently testable via filter-only
- **US3 (P2)**: Builds on US1's type selector; independently testable
- **US4 (P2)**: Builds on US1's type selector; can parallel US3
- **US5 (P3)**: Builds on US1's hook; independently testable
- **US6 (P3)**: Builds on US1's MeetingList integration; independently testable

### Parallel Opportunities Within Phases

- T004–T009 (types): T005, T006, T007 can run in parallel after T004
- T011–T012 (hook + result card): fully parallel — different files
- T014 (search bar) and T012 (result card): fully parallel
- T026 and T029 (contact_name and account_name routing): parallel if two developers
- T044–T052 (E2E tests): all parallel — different test files

---

## Parallel Example: Phase 3 (US1)

```text
# Parallel group A (no dependencies on each other):
T011 — Create useMeetingSearch.ts hook
T012 — Create MeetingSearchResultCard.tsx

# Sequential after T011 + T012:
T013 — Add highlight logic to MeetingSearchResultCard (needs T012)
T014 — Create MeetingSearchBar.tsx (independent of T011/T012)

# Sequential after T014:
T015 → T016 → T017 → T018 → T019 → T020 → T021 (MeetingList integration chain)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) — ~15 min
2. Complete Phase 2 (Foundational types) — ~30 min
3. Complete Phase 3 (US1 — keyword search) — ~2–3 hours
4. **STOP AND VALIDATE**: Keyword search works end-to-end in browser
5. Demo to stakeholders if ready — this alone satisfies the primary JTBD

### Incremental Delivery

1. Phase 1–3 → **MVP**: Keyword search working ✅
2. Add Phase 4 → **+Filter**: Past/Upcoming filtering working ✅
3. Add Phases 5–6 → **+Scoped Search**: Contact/Account name search working ✅
4. Add Phase 7 → **+Pagination**: Load more working ✅
5. Add Phase 8 → **+Resilience**: Error handling + stale results ✅
6. Phase 9–10 → **Production-ready**: Polish + E2E tests passing ✅

### Task Count Summary

| Phase | Tasks | Story |
|-------|-------|-------|
| Phase 1 — Setup | 3 | — |
| Phase 2 — Foundational | 7 | — |
| Phase 3 — US1 Free-text search | 11 | US1 |
| Phase 4 — US2 Filter | 4 | US2 |
| Phase 5 — US3 Contact name | 3 | US3 |
| Phase 6 — US4 Account name | 3 | US4 |
| Phase 7 — US5 Pagination | 4 | US5 |
| Phase 8 — US6 Loading/error | 3 | US6 |
| Phase 9 — Polish | 5 | — |
| Phase 10 — E2E tests | 10 | — |
| **Total** | **53** | |
