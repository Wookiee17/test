# Tasks: Company Associated Contacts (SAL-628)

**Feature**: Company-side mirror of SAL-626 — an "Associated Contacts" tile on the Company detail page listing cross-domain contacts.
**Branch**: `001-SAL-628-company-associated-contacts`
**Input**: [plan.md](plan.md), [spec.md](spec.md), [data-model.md](data-model.md), [contracts/company-associated-contacts-api.md](contracts/company-associated-contacts-api.md), [research.md](research.md), [quickstart.md](quickstart.md)

Reference implementation to mirror: `src/components/contact/cards/ContactCompaniesCard.tsx` + `src/components/contact/hooks/useContactCompanies.ts`.

---

## Phase 1: Setup

- [X] T001 Read the reference SAL-626 files to anchor the mirror: `src/components/contact/cards/ContactCompaniesCard.tsx`, `src/components/contact/hooks/useContactCompanies.ts`, and `src/components/contact/hooks/useContactCardData.ts` — note the card shell, hook contract, and SWR engine to reuse
- [X] T002 Confirm `src/components/company/hooks/` exists; if not, it will be created when adding the hook file in Phase 3

---

## Phase 2: Foundational (blocking prerequisites)

- [X] T003 Add `CompanyAssociatedContact` and `CompanyAssociatedContactsResponse` interfaces to `src/types/index.ts` per [data-model.md](data-model.md) (fields: `contactId`, `name`, `email`, `jobTitle: string | null`, `linkedin?`; response envelope `data/totalCount/page/pageSize/hasNextPage`)
- [ ] T004 **[VERIFY API]** Confirm the live `GET {API_BASE_URL}/B1D6E3A7/companies/{companyId}/associated-contacts?page=1&pageSize=20` response shape against a real company (valid `authToken`) or a captured payload; record the actual field names in [contracts/company-associated-contacts-api.md](contracts/company-associated-contacts-api.md) and tighten the normalizer/types in T003/T006 if they differ from the assumed shape. (Resolves the clarification deferred from `/clarify`.)

**Checkpoint**: Types compile (`npx tsc --noEmit`); API shape confirmed.

---

## Phase 3: User Story 1 — View Associated Contacts on Company Page (P1) 🎯 MVP

**Goal**: An "Associated Contacts" tile appears on the company Overview tab listing cross-domain contacts with name, email, job title, and an external-domain badge; loading/empty/error states handled.

**Independent Test**: Open a company that has cross-domain associated contacts → tile renders a populated list (name + email + job title + badge). Open one with none → empty state. Force an API error → error + Retry.

- [X] T005 [US1] Create `src/components/company/hooks/useCompanyAssociatedContacts.ts` — hook mirroring `useContactCompanies`: delegate page-1 SWR to `useContactCardData({ contactId: companyId, cardType: "companyAssociatedContacts", enabled: !!companyId, fetchFn })`; `fetchFn` calls `${API_BASE_URL}/B1D6E3A7/companies/${companyId}/associated-contacts?page=1&pageSize=20` with `authToken` header
- [X] T006 [US1] In the same hook, implement `normalizeContact(row)` per [data-model.md](data-model.md) (tolerant aliases: `contactId`/`id`, `name`/`displayName`/first+last, `jobTitle`/`designation`/`title`, `linkedin`/`linkedInUrl`; skip rows with no id) and apply it to `json.data ?? json.contacts ?? []`; return `{ contacts, totalCount, hasNextPage, isLoading, isRefreshing, isFetchingMore, error, loadMore }`
- [X] T007 [US1] Add the page-1 sync effect to the hook (mirror `useContactCompanies`): on `companyId` change → full reset; on page 1 → replace list; on page 2+ → update `totalCount`/`hasNextPage` only, preserve accumulated list
- [X] T008 [US1] Create `src/components/company/CompanyAssociatedContactsCard.tsx` card shell mirroring `ContactCompaniesCard`: wrapper `div.bg-teams...`, header with `Users` icon + "Associated Contacts (N)" (count only when `!isLoading && totalCount > 0`), 3× `Skeleton` loading state, error text + Retry (`window.location.reload`), empty state "No associated contacts for this company", and `<CardActions cardName="Associated Contacts" />`
- [X] T009 [US1] Implement the inline `ContactRow` sub-component: render `name` (line-clamp-1, fallback email local-part/"no name"), `email` (muted, line-clamp-1), `jobTitle ?? "—"` (muted xs), and a subtle external-domain badge (Lucide `ExternalLink` icon or muted "External" pill) on every row per FR-013
- [X] T010 [US1] Wire `onLoadingComplete`/`onLoadingError` callbacks in the card (mirror SAL-626 effect pattern) so the company page card-loading tracker is notified (optional props; safe no-op if not passed)
- [X] T011 [US1] Render the card in `src/components/company/CompanyTabularView.tsx` Overview right column, immediately after the `CompanyContactsCard`/`CompanyEmailsCard` block (~line 1893): `{!!selectedCompanyId && <CompanyAssociatedContactsCard key="company-associated-contacts" companyId={selectedCompanyId} onContactClick={onContactClick} />}` plus the import

**Checkpoint**: Tile renders populated/empty/error states on a real company; `npx tsc --noEmit` clean.

---

## Phase 4: User Story 2 — Open a Contact in the Tabular View (P2)

**Goal**: Clicking a contact row opens that contact's detail in the tab-based ("tabular") view, mirroring SAL-626's company open.

**Independent Test**: Click any contact row → the contact opens in a new tab in the tabular view with the correct contact; rows without a `contactId` do not open a broken tab.

- [X] T012 [US2] In `ContactRow` (`CompanyAssociatedContactsCard.tsx`), add `onClick` → `onClick?.(contact.contactId, contact.name, contact.email, contact.linkedin)`; make the row interactive only when `contact.contactId` is present (cursor-pointer + handler), non-interactive otherwise
- [X] T013 [US2] Add keyboard accessibility to `ContactRow` per FR-012: `role="listitem"`, `tabIndex={0}` (only when interactive), and `onKeyDown` Enter/Space → same handler with `preventDefault`
- [X] T014 [US2] Verify `onContactClick` flows into `CompanyAssociatedContactsCard` from `CompanyTabularView` (prop already declared at line 213 and wired to `TabManager`); confirm it is the direct tab-open handler — NOT `handlePersonClick` (which POSTs to create a contact). Adjust the integration from T011 if needed

**Checkpoint**: Row click + keyboard both open the correct contact tab.

---

## Phase 5: User Story 3 — Scroll Through Many Associated Contacts (P3)

**Goal**: Infinite scroll appends page 2+ automatically; stops cleanly when no more pages.

**Independent Test**: Company with >20 associated contacts → first 20 shown; scroll to bottom appends the next 20 without duplicates; no further loading when `hasNextPage=false`.

- [X] T015 [US3] Implement `loadMore()` in `useCompanyAssociatedContacts.ts` (mirror `useContactCompanies`): guard `!hasNextPage || isFetchingMore || !companyId`; fetch `page=currentPage+1`; normalize + append to `contacts[]`; update `hasNextPage`/`totalCount`; bump `currentPage`; swallow pagination errors
- [X] T016 [US3] Add the `IntersectionObserver` infinite-scroll sentinel to `CompanyAssociatedContactsCard.tsx` (mirror SAL-626): `sentinelRef` div rendered when `hasNextPage`, threshold 0.1, calls `loadMore()` on intersect; show the small spinner while `isFetchingMore`

**Checkpoint**: Paginated company loads all pages via scroll, no duplicates, clean stop.

---

## Phase 6: Polish & Cross-Cutting

- [X] T017 [P] Run `npx tsc --noEmit` and fix any type errors introduced by the new files/types
- [X] T018 [P] Run `npm run build` and confirm a clean production build
- [ ] T019 [P] Manual QA pass against [quickstart.md](quickstart.md) testing checklist: populated/empty/error, click→tab, keyboard, infinite scroll, SWR cache revisit (<100ms, no flash), company A→B reset
- [ ] T020 Visual consistency check: the tile matches the existing company cards (spacing, `bg-teams` tokens, header style) and sits correctly next to the domain-matching Contacts tile in the Overview right column

---

## Phase 7: E2E Tests (Playwright — end of feature)

> Per project rule: tests travel separately from code changes when pushing. Ask for env (local/staging/prod) + email + OTP before any regression run.

- [ ] T021 [P] E2E: company with associated contacts renders the tile with name/email/job-title/badge rows
- [ ] T022 [P] E2E: empty company shows the empty state; API error shows error + Retry
- [ ] T023 [P] E2E: clicking a row opens the contact in the tabular tab view (correct contact); keyboard Enter opens it too
- [ ] T024 [P] E2E: company with >20 contacts paginates via infinite scroll without duplicates and stops at `hasNextPage=false`
- [ ] T025 [P] E2E: revisiting a company within 30 min serves cached data instantly with a silent background refresh (no flash, no scroll reset)

---

## Dependencies & Execution Order

- **Setup (T001–T002)** → no dependencies
- **Foundational (T003–T004)** → blocks all user stories (types + confirmed API shape)
- **US1 (T005–T011)** → depends on Foundational. **MVP.**
- **US2 (T012–T014)** → depends on US1 (card + row exist)
- **US3 (T015–T016)** → depends on US1 (hook + card exist); independent of US2
- **Polish (T017–T020)** → after US1–US3
- **E2E (T021–T025)** → after implementation complete

```
Setup → Foundational → US1 (MVP) → US2 ┐
                                  → US3 ┘ → Polish → E2E
```

## Parallel Opportunities

- T017, T018, T019 can run in parallel (type-check / build / manual QA are independent reads/runs)
- T021–T025 E2E specs are independent of each other ([P])
- US2 and US3 both build on US1 but touch mostly distinct concerns (row interaction vs. pagination); they can be developed back-to-back without conflict

## Implementation Strategy

**MVP = Phase 1 + 2 + 3 (US1)** — a working, cached Associated Contacts tile with all display states. US2 (open-in-tabular) and US3 (infinite scroll) are incremental additions on top. Confirm the live API shape (T004) before hardening the normalizer.

## Format validation

All tasks use `- [ ] [TaskID] [P?] [Story?] Description with file path`. Setup/Foundational/Polish/E2E carry no story label; US phases carry `[US1]`/`[US2]`/`[US3]`.
