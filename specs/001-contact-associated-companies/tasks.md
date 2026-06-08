# Tasks: Contact Associated Companies

**Input**: Design documents from `specs/001-contact-associated-companies/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓, quickstart.md ✓
**Tests**: Not requested — no test tasks generated
**Branch**: `001-contact-associated-companies`

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies between them)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: Confirm environment and reference patterns before writing code

- [ ] T001 Verify src/components/contact/cards/ContactDealsCard.tsx and src/components/contact/hooks/useContactDeals.ts exist on the current branch (they are the reference pattern); confirm `useContactCardData` hook is importable from `../hooks/useContactCardData`; confirm `contact_card_cache` is an existing IndexedDB store; confirm `Building2` is available from `lucide-react`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: TypeScript types and file scaffolds that all user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T002 Add `ContactAssociatedCompany` and `ContactCompaniesResponse` interfaces to src/types/index.ts — append after the `// SAL-624: Contact Associated Deals` block; shapes: `ContactAssociatedCompany { companyId: string; companyName: string; domain: string | null; role: string | null; associatedAt: string | null }` and `ContactCompaniesResponse { data: ContactAssociatedCompany[]; totalCount: number; page: number; pageSize: number; hasNextPage: boolean }`
- [ ] T003 [P] Create src/components/contact/hooks/useContactCompanies.ts — scaffold only: import `ContactAssociatedCompany` and `ContactCompaniesResponse` from `@/types`; import `useContactCardData` from `./useContactCardData`; import `API_BASE_URL` from `@/lib/utils`; declare all state variables (`allCompanies`, `totalCount`, `hasNextPage`, `currentPage`, `isFetchingMore`, `initializedForContact`); export `useContactCompanies(contactId: string)` returning stub shape matching `UseContactCompaniesReturn`
- [ ] T004 [P] Create src/components/contact/cards/ContactCompaniesCard.tsx — scaffold only: import `ContactAssociatedCompany` from `@/types`; define props interface `{ contactId: string; onCompanyClick?: (companyId: string, companyName: string) => void; onLoadingComplete?: (data: ContactAssociatedCompany[]) => void; onLoadingError?: (err: Error) => void }`; return a loading skeleton placeholder wrapped in the `bg-teams rounded-lg shadow-md p-4 mb-4 border border-teams-divider` container

**Checkpoint**: Types defined, both new files exist and compile — user story implementation can now begin

---

## Phase 3: User Story 1 — View Associated Companies (Priority: P1) 🎯 MVP

**Goal**: Render a fully functional Associated Companies card on the contact detail page showing company list, loading, empty, and error states with total count in the header

**Independent Test**: Navigate to any contact detail page that has associated companies — an "Associated Companies (N)" card appears in the card grid with at least one row showing companyName, domain, role, and associatedAt date. Navigate to a contact with no companies — card shows empty state. Disconnect network — card shows error state with a retry button.

### Implementation

- [ ] T005 [US1] Implement `fetchCompaniesPage(contactId, page)` function in src/components/contact/hooks/useContactCompanies.ts — `GET /E7B4C3D9/contacts/${contactId}/companies?page=${page}&pageSize=20`; use `authtoken` header (lowercase, matching pattern in `useContactDeals`): `localStorage.getItem("authToken") || ""`; throw on non-ok response; return typed `ContactCompaniesResponse`
- [ ] T006 [US1] Implement `useContactCardData` integration in src/components/contact/hooks/useContactCompanies.ts — call `useContactCardData<ContactCompaniesCacheData>({ contactId, cardType: "contactCompanies", enabled: !!contactId, fetchFn: async (signal) => { ... } })`; inside `fetchFn` call `fetchCompaniesPage(contactId, 1)` with the signal; return `{ companies: json.data ?? [], totalCount: json.totalCount ?? 0, hasNextPage: json.hasNextPage ?? false }`
- [ ] T007 [US1] Implement contact-switch reset and page-1 sync effect in src/components/contact/hooks/useContactCompanies.ts — in a `useEffect([data, contactId])`: if `contactId !== initializedForContact` → full reset (`setAllCompanies(data.companies)`, `setTotalCount`, `setHasNextPage`, `setCurrentPage(1)`, `setInitializedForContact(contactId)`); else if `currentPage === 1` → replace list; else → update metadata only (totalCount/hasNextPage, preserve accumulated list) — mirrors the exact logic in `useContactDeals`
- [ ] T008 [US1] Implement `loadMore()` in src/components/contact/hooks/useContactCompanies.ts — guard: return early if `!hasNextPage || isFetchingMore || !contactId`; set `isFetchingMore=true`; call `fetchCompaniesPage(contactId, currentPage + 1)` (no signal — pagination request); on success append to `allCompanies`, update `hasNextPage`/`totalCount`, increment `currentPage`; set `isFetchingMore=false` in finally block; silently swallow pagination errors (same pattern as `useContactDeals`)
- [ ] T009 [US1] Return full shape from `useContactCompanies` hook in src/components/contact/hooks/useContactCompanies.ts — return `{ companies: allCompanies, totalCount, hasNextPage, isLoading, isRefreshing, isFetchingMore, error, loadMore }`
- [ ] T010 [US1] Implement loading skeleton in src/components/contact/cards/ContactCompaniesCard.tsx — when `isLoading=true`, render 3 `<Skeleton>` rows (shadcn/ui Skeleton, `h-16 w-full rounded-md`) inside a `space-y-3` wrapper, matching the height of a company row
- [ ] T011 [US1] Implement empty state in src/components/contact/cards/ContactCompaniesCard.tsx — when `!isLoading && !error && companies.length === 0`, render a centered `<p className="text-xs text-teams-foreground-muted text-center py-4">No companies associated with this contact</p>`
- [ ] T012 [US1] Implement error state in src/components/contact/cards/ContactCompaniesCard.tsx — when `error` is set, render error message in `text-xs text-red-500 mb-2` and a "Retry" `<button className="text-xs text-teams-link hover:text-teams-link-hover font-medium">` that calls `() => window.location.reload()`
- [ ] T013 [US1] Implement `CompanyRow` inline sub-component in src/components/contact/cards/ContactCompaniesCard.tsx — props: `{ company: ContactAssociatedCompany; onClick?: (companyId: string, companyName: string) => void }`; render: `companyName` as `font-medium text-teams-foreground text-sm line-clamp-1` (primary); `domain` as `text-xs text-teams-foreground-muted mt-0.5 line-clamp-1` with fallback `"—"`; bottom row with `role` (left, xs muted, `"—"` if null) and `formatAssociatedAt(company.associatedAt)` (right, xs muted) — format as `toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })` returning `"—"` if null; wrapper: `role="listitem" tabIndex={0}` with `p-3 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider cursor-pointer`; `onClick` and `onKeyDown` (Enter/Space) both call `onClick?.(company.companyId, company.companyName)`
- [ ] T014 [US1] Implement card header, populated list, and parent callbacks in src/components/contact/cards/ContactCompaniesCard.tsx — use `useContactCompanies(contactId)`; header: `<Building2 className="w-5 h-5 mr-2 text-teams-primary" />` + title `"Associated Companies"` with `{!isLoading && totalCount > 0 ? \` (${totalCount})\` : ""}`; render `role="list" aria-label="Associated companies"` container with `space-y-2`; map `companies` to `<CompanyRow key={c.companyId} company={c} onClick={onCompanyClick} />`; add `useEffect` for `onLoadingCompleteRef` (call after `!isLoading && !error`) and `onLoadingErrorRef` (call after `!isLoading && error`) using stable refs pattern from `ContactDealsCard`; add `<CardActions cardName="Associated Companies" />` at bottom
- [ ] T015 [P] [US1] Register ContactCompaniesCard in src/components/contact/ContactTabularView.tsx — add import at top; add render block immediately after the `ContactDealsCard` block (~line 1820): `!!selectedContactId && (<ContactCompaniesCard key="companies" contactId={selectedContactId} onCompanyClick={onCompanyClick} onLoadingComplete={(data) => handleCardDataComplete('contactCompanies', data)} onLoadingError={(error) => failCardLoading('contactCompanies', error)} />)` — rendered unconditionally (no `contactCards.some()` gate, same as ContactDealsCard)

**Checkpoint**: User Story 1 fully functional — Associated Companies card shows on contact detail, handles all states, header shows total count

---

## Phase 4: User Story 2 — Navigate to a Company (Priority: P2)

**Goal**: Clicking a company row calls the existing `onCompanyClick` callback, opening that company's detail view

**Independent Test**: With Associated Companies card showing at least one row, click the row — app navigates to that company's detail page (via `onCompanyClick` callback). Press browser back — returns to contact detail page.

### Implementation

- [ ] T016 [US2] Verify `onCompanyClick` prop flows from ContactTabWrapper → TabManager → ContactTabularView — read ContactTabWrapper.tsx props and confirm `onCompanyClick` is declared and passed through; if the prop is missing at any layer, add it following the same pattern as `onDealClick`
- [ ] T017 [US2] Verify `CompanyRow` in src/components/contact/cards/ContactCompaniesCard.tsx correctly passes `onCompanyClick` through — confirm `onClick` and `onKeyDown` handlers call `onClick?.(company.companyId, company.companyName)`; verify `tabIndex={0}` and key handling (Enter/Space) are present from T013; no additional code changes needed if T013 was implemented correctly

**Checkpoint**: User Stories 1 and 2 both work — list displays AND company rows trigger `onCompanyClick` with correct arguments

---

## Phase 5: User Story 3 — Infinite Scroll (Priority: P3)

**Goal**: Automatically load the next page of companies when the user scrolls to the bottom of the list; no button press required

**Independent Test**: Using a contact with more than 20 associated companies, scroll to the bottom of the Associated Companies card — the next 20 companies append without a button press. Scroll again — further pages load. After all companies are loaded (`hasNextPage=false`), no further fetches fire.

### Implementation

- [ ] T018 [US3] Add `IntersectionObserver` infinite scroll trigger to src/components/contact/cards/ContactCompaniesCard.tsx — declare `sentinelRef = useRef<HTMLDivElement>(null)`; add `useEffect([hasNextPage, loadMore])` with `IntersectionObserver` calling `loadMore()` when sentinel intersects (threshold 0.1); render `{hasNextPage && <div ref={sentinelRef} className="h-1" aria-hidden="true" />}` below the company list; render `{isFetchingMore && <div className="flex justify-center py-2"><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teams-primary" /></div>}`; observer must disconnect on component unmount — mirrors ContactDealsCard.tsx pattern exactly

**Checkpoint**: All three user stories are independently functional — list shows, rows trigger navigation, infinite scroll appends pages

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final quality pass across all stories

- [ ] T019 [P] Confirm `associatedAt` date formatting in src/components/contact/cards/ContactCompaniesCard.tsx uses `toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })` and returns `"—"` for null — verify output matches "Mar 15, 2026" pattern, consistent with ContactDealsCard
- [ ] T020 [P] Confirm `aria-label="Associated companies"` on the list container and `role="list"`/`role="listitem"` on list and rows in src/components/contact/cards/ContactCompaniesCard.tsx (FR-012 keyboard accessibility)
- [ ] T021 Manual verification pass — run through all 12 items in the quickstart.md testing checklist; additionally verify: (a) card renders correctly below the Deals card in the contact detail grid, (b) cached load renders without spinner on revisit (stale-while-revalidate), (c) navigating between contacts resets the list correctly, (d) total count in header matches API `totalCount`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 completion (T002–T004 done)
- **US2 (Phase 4)**: Depends on T013/T014 (CompanyRow must exist before verifying click handler)
- **US3 (Phase 5)**: Depends on T009 (hook `loadMore` must exist) and T014 (card list must exist)
- **Polish (Phase 6)**: Depends on all user story phases complete

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational — no dependency on US2 or US3
- **US2 (P2)**: Verification of CompanyRow (T013) and prop chain — must come after T013/T014
- **US3 (P3)**: Extends card with sentinel div — must come after T014 (list render exists)

### Within Each Phase — Parallel Opportunities

**Phase 2**: T003 and T004 can run in parallel (both depend on T002 only)

**Phase 3 (US1)**:
- T005 → T006 → T007 → T008 → T009 (sequential — each builds in same file)
- T010, T011, T012, T013, T014 (sequential in card file — each render branch builds on previous)
- T015 [P] — different file (ContactTabularView), can proceed once T004 scaffold exists

**Phase 5 (US3)**: Single task T018 — no parallelism needed

---

## Parallel Execution Examples

### Phase 2 — After T002 completes:

```
Parallel:
  Task T003: "Create useContactCompanies.ts scaffold"
  Task T004: "Create ContactCompaniesCard.tsx scaffold"
```

### Phase 3 — Once T004 scaffold exists (T003 still in progress):

```
Parallel (different files):
  Task T015: "Register ContactCompaniesCard in ContactTabularView.tsx"
  (while T005–T014 build hook + card internals)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002–T004)
3. Complete Phase 3: User Story 1 (T005–T015)
4. **STOP AND VALIDATE**: Associated Companies card renders, shows list/loading/empty/error, total count in header
5. Demo — working, valuable increment

### Incremental Delivery

1. Setup + Foundational → file scaffolds ready
2. US1 complete → Companies card visible with full display (MVP ✓)
3. US2 complete → Company rows trigger navigation (navigation ✓)
4. US3 complete → Infinite scroll for contacts with many companies (completeness ✓)
5. Polish → accessibility + date format consistency

---

## Notes

- Total tasks: 21 (T001–T021)
- Tasks per story: US1 = 11 (T005–T015), US2 = 2 (T016–T017), US3 = 1 (T018), Setup/Foundation/Polish = 7
- Parallel opportunities: T003/T004 (Phase 2), T015 (Phase 3 vs rest of US1), T019/T020 (Phase 6)
- No test tasks — tests not requested in spec
- [P] = different files with no blocking dependency
- Commit after each phase checkpoint at minimum
- This feature is structurally identical to SAL-624 — if a task is unclear, reference the corresponding task in `specs/001-contact-associated-deals/tasks.md`
