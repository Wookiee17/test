# Tasks: Deal Associated Contacts Card

**Input**: Design documents from `specs/5170-deal-contacts-card/`  
**Branch**: `feature/deals-kanban-api`  
**Spec**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md) | **Data model**: [data-model.md](data-model.md)

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks grouped by user story for independent implementation and delivery.

---

## Phase 1: Setup

**Purpose**: No new project initialization needed — all dependencies (shadcn/ui, Tailwind, Lucide, TanStack Query) already exist. This phase adds the shared constants and types that every subsequent phase depends on.

*No tasks — project is already initialized. Proceed to Foundational.*

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Endpoint constant and TypeScript types must exist before the hook or card can be written.

**⚠️ CRITICAL**: Phases 3–6 cannot start until T001 and T002 are complete.

- [x] T001 Add `export const GetDealAssociatedContacts = "D2F7A4C1";` to `src/lib/utils.ts` immediately after the `GetCompanyAssociatedContacts` export line
- [x] T002 [P] Add `DealAssociatedContact` interface to `src/types/index.ts` immediately after `CompanyAssociatedContact` (line ~1980): fields `contactId: string`, `name: string`, `email: string`, `jobTitle: string | null`, `linkedin?: string`
- [x] T003 [P] Add `DealAssociatedContactsResponse` interface to `src/types/index.ts` immediately after `DealAssociatedContact`: fields `data: any[]`, `totalCount: number`, `page: number`, `pageSize: number`, `hasNextPage: boolean`

**Checkpoint**: `GetDealAssociatedContacts`, `DealAssociatedContact`, and `DealAssociatedContactsResponse` are exported and importable. Run `npx tsc -p tsconfig.app.json --noEmit` — zero new errors.

---

## Phase 3: User Story 1 — View Contacts (Priority: P1) 🎯 MVP

**Goal**: A sales rep opens a deal page and sees the "Associated contacts" card with a list of contacts (name, job title, email) and skeleton loading while fetching.

**Independent Test**: Open any deal that has associated contacts. The "Associated contacts" card appears at the position determined by its `showSequence` value, shows skeleton rows while loading, then renders one row per contact with name, job title (or "—"), and email. Clicking a contact name opens the contact detail view.

### Implementation

- [x] T004 Create `src/components/deal/hooks/useDealAssociatedContacts.ts` — copy `useCompanyAssociatedContacts.ts` as base, then change: param from `companyId` to `dealId: string`; import `GetDealAssociatedContacts` from `@/lib/utils`; URL to `${config.apiBaseUrl}/${GetDealAssociatedContacts}/deals/${dealId}/contacts?page=${page}&pageSize=${PAGE_SIZE}`; types from `CompanyAssociatedContact`/`CompanyAssociatedContactsResponse` to `DealAssociatedContact`/`DealAssociatedContactsResponse`; state var `initializedForCompany` to `initializedForDeal`; export name to `useDealAssociatedContacts`
- [x] T005 [US1] Verify field normalization in `useDealAssociatedContacts.ts` — `normalizeContact` function must handle aliases: `contactId ?? id`, `name ?? displayName ?? firstName+lastName`, `email`, `jobTitle ?? designation ?? title ?? null`, `linkedin ?? linkedInUrl ?? ""`; rows where `contactId` resolves to empty string are dropped (return null, then filter)
- [x] T006 [US1] Create `src/components/deal/cards/DealAssociatedContactsCard.tsx` — copy `CompanyAssociatedContactsCard.tsx` as base, then change: props interface from `{ companyId, onContactClick, onLoadingComplete, onLoadingError }` to `{ dealId: string; onContactClick?: (contactId: string, contactName: string, contactEmail?: string, linkedinUrl?: string) => void }`; hook call from `useCompanyAssociatedContacts(companyId)` to `useDealAssociatedContacts(dealId)`; types to `DealAssociatedContact`; component name to `DealAssociatedContactsCard`; card header title to "Associated Contacts"; remove `onLoadingComplete`/`onLoadingError` callbacks (not needed by DealView)
- [x] T007 [US1] In `DealAssociatedContactsCard.tsx` — ensure skeleton loading state renders 5 `<Skeleton className="h-10 w-full" />` rows inside `<CardContent>` while `isLoading` is true
- [x] T008 [US1] In `DealAssociatedContactsCard.tsx` — ensure each `ContactRow` renders: contact name as a clickable `<button>` that calls `onContactClick?.(contact.contactId, contact.name, contact.email, contact.linkedin)`; job title as `contact.jobTitle ?? "—"`; email as `contact.email`
- [x] T009 [US1] In `src/components/deal/DealView.tsx` — add import: `import { DealAssociatedContactsCard } from "./cards/DealAssociatedContactsCard";` at top of file with other card imports
- [x] T010 [US1] In `src/components/deal/DealView.tsx` — add the card gate in the JSX alongside the existing `dealCards.some(...)` blocks (near the "Deal Activities" gate at line ~961): `{dealCards.some((card) => card.name === "Associated contacts") && (<DealAssociatedContactsCard dealId={dealId} onContactClick={onContactClick} />)}`; note: card name is `"Associated contacts"` (lowercase 'c') to match the backend-registered name exactly

**Checkpoint**: The "Associated contacts" card renders on deal pages when the backend config has the card active for the Deals feature. Skeleton shows on load, contact rows render after fetch, clicking a contact name opens the contact view.

---

## Phase 4: User Story 2 — Pagination / Load More (Priority: P2)

**Goal**: When a deal has more than 20 contacts, the rep can scroll to load additional pages appended to the existing list.

**Independent Test**: Use a deal with more than 20 contacts. After the initial 20 load, scrolling to the bottom of the card triggers a next-page fetch. Additional rows are appended (not replaced). When all contacts are shown, no further fetches occur.

### Implementation

- [x] T011 [US2] In `useDealAssociatedContacts.ts` — verify `loadMore` function: guards on `!hasNextPage || isFetchingMore || !dealId`; fetches `page = currentPage + 1`; appends with `setAllContacts(prev => [...prev, ...normalizeRows(json)])`. If copied from company hook this should already be correct — confirm the URL uses `dealId` and `GetDealAssociatedContacts`.
- [x] T012 [US2] In `DealAssociatedContactsCard.tsx` — add IntersectionObserver sentinel: a `<div ref={sentinelRef} />` placed after the contact list; `useEffect` wires an `IntersectionObserver` with `threshold: 0.1` on `sentinelRef.current` that calls `loadMore()` when intersecting and `hasNextPage` is true; observer is disconnected on cleanup
- [x] T013 [US2] In `DealAssociatedContactsCard.tsx` — show a loading spinner (e.g., `<Loader2 className="animate-spin" />`) centered below the list while `isFetchingMore` is true

**Checkpoint**: Scrolling to the bottom of a deal's contact list (with 20+ contacts) triggers a second fetch and appends rows. The spinner appears during the fetch. No "Load more" button needed — scroll-triggered only.

---

## Phase 5: User Story 3 — Empty State (Priority: P3)

**Goal**: When a deal has no associated contacts, the card shows a clear empty state instead of a blank card.

**Independent Test**: Open a deal with zero associated contacts (API returns `{ data: [], totalCount: 0 }`). The card renders with a message like "No contacts associated with this deal." — no skeleton, no list, no sentinel div.

### Implementation

- [x] T014 [US3] In `DealAssociatedContactsCard.tsx` — add empty state branch: when `!isLoading && contacts.length === 0 && !error`, render inside `<CardContent>`: a centered `<p className="text-sm text-muted-foreground text-center py-4">No contacts associated with this deal.</p>`; sentinel div and `isFetchingMore` spinner must NOT render in empty state

**Checkpoint**: A deal with no contacts shows the empty state message. No layout shift, no blank space.

---

## Phase 6: User Story 4 — Error States (Priority: P4)

**Goal**: 400, 401, and 404 API responses show a graceful inline error inside the card without crashing the deal page.

**Independent Test**: Simulate each error scenario (invalid deal ID → 400, no auth → 401, missing deal → 404). Each produces a readable inline message within the card boundary. All other deal cards remain functional.

### Implementation

- [x] T015 [US4] In `useDealAssociatedContacts.ts` — verify error handling: the hook must catch non-2xx responses and set `error` state to a message string; distinguish 401 ("Authentication required. Please sign in again."), 404 ("Deal not found."), 400 ("Invalid deal. Unable to load contacts."), and all others ("Unable to load contacts. Please try again."); `error` is `string | null` (null when no error)
- [x] T016 [US4] In `DealAssociatedContactsCard.tsx` — add error branch: when `error !== null` and `!isLoading`, render inside `<CardContent>`: a centered `<p className="text-sm text-destructive text-center py-4">{error}</p>`; no list, no skeleton, no sentinel div; other cards on the page are unaffected because the error is contained within this card's JSX boundary

**Checkpoint**: Each error scenario shows a distinct inline message. The deal page does not crash. Other cards (PYK, Health Score, etc.) continue to render normally alongside the error state.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Field normalization robustness, visual consistency, and type validation.

- [x] T017 In `DealAssociatedContactsCard.tsx` — verify card header matches existing deal card patterns: `<CardHeader>` with a title row using `<Users className="h-4 w-4" />` (Lucide icon) + "Associated Contacts" text + a `<Badge variant="secondary">{totalCount}</Badge>` showing the total count; badge only renders after initial load (not during skeleton state)
- [x] T018 [P] In `useDealAssociatedContacts.ts` — verify name fallback chain in `normalizeContact`: if all name aliases are empty/whitespace, fall back to email local-part (`email.split("@")[0]`); if email is also empty, fall back to `"Unknown Contact"`; ensure no blank name renders in a row
- [x] T019 [P] In `DealAssociatedContactsCard.tsx` — verify `ContactRow` renders a "—" for `jobTitle` only when `contact.jobTitle` is `null` or `undefined`; an empty string `""` should also render as "—" (coerce with `contact.jobTitle || "—"`)
- [x] T020 Run `npx tsc -p tsconfig.app.json --noEmit` and fix any type errors introduced by the new files; ensure `DealAssociatedContact`, `DealAssociatedContactsResponse`, and `GetDealAssociatedContacts` are correctly referenced in hook and card with no implicit `any` leaking through

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 2)**: No dependencies — start immediately
- **US1 (Phase 3)**: Requires T001, T002, T003 (foundational types + constant)
- **US2 (Phase 4)**: Requires Phase 3 complete (adds to hook + card created in US1)
- **US3 (Phase 5)**: Requires Phase 3 complete (adds empty branch to card)
- **US4 (Phase 6)**: Requires Phase 3 complete (adds error branches to hook + card)
- **Polish (Phase 7)**: Requires Phases 3–6 complete

### User Story Dependencies

- **T001, T002, T003**: Parallel — different files
- **T004–T010**: Sequential within US1 (hook before card before DealView)
- **T004 and T005**: T005 is a verification step inside the same file as T004 — sequential
- **T009 and T010**: Sequential (import before use)
- **US2, US3, US4 phases**: Can begin in parallel once Phase 3 (US1) is complete — they each modify different branches of the same files without conflicting

### Parallel Opportunities

```
# Phase 2 — all parallel:
T001  src/lib/utils.ts
T002  src/types/index.ts (DealAssociatedContact)
T003  src/types/index.ts (DealAssociatedContactsResponse)  ← same file, but sequential append after T002

# Once Phase 3 (US1) complete — these phases can overlap:
Phase 4 (US2)  →  pagination in hook + card
Phase 5 (US3)  →  empty state branch in card
Phase 6 (US4)  →  error branches in hook + card

# Phase 7 — T017, T018, T019 parallel (different concerns):
T017  card header visual
T018  name fallback normalization
T019  jobTitle empty-string coercion
T020  type-check (run last)
```

---

## Implementation Strategy

### MVP (User Story 1 only — Phases 2 + 3)

1. T001–T003: Add constant + types (5 min)
2. T004–T008: Create hook + card (30 min — mostly copying and adapting)
3. T009–T010: Wire into DealView (5 min)
4. **Validate**: Open a deal with contacts — card renders, skeleton shows, rows display, click works
5. Commit and demo

### Incremental Delivery

- After Phase 3: Core card live ✅
- After Phase 4: Pagination live ✅
- After Phase 5: Empty state handled ✅
- After Phase 6: All error paths handled ✅
- After Phase 7: Polish complete ✅

---

## Notes

- Card name in `dealCards.some(...)` must be `"Associated contacts"` (lowercase 'c') — must match backend exactly
- `onContactClick` signature: `(contactId, contactName, contactEmail?, linkedinUrl?)` — identical to PYK/PYSK/ELT
- No IndexedDB caching in v1 — fresh fetch per page load
- No new shadcn/ui components needed — reuse `Card`, `CardHeader`, `CardContent`, `Skeleton`, `Badge` from `@/components/ui/`
- `pageSize` fixed at 20 — do not make it configurable
- `GetDealAssociatedContacts` must be imported from `@/lib/utils` (not inlined as a string literal)
