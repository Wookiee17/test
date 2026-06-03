# Tasks: SAL-601 Deal CRUD

**Jira**: SAL-601 · **Branch**: `feature/SAL-601-deal-crud-actions`

## Phase 1 — Foundation

- [x] T001 Add `DEAL_CREATE` / `DEAL_GET_BY_ID` / `DEAL_UPDATE` / `DEAL_DELETE` to `API_ENDPOINTS` in `src/lib/utils.ts`.
- [x] T002 Add `DEAL_STAGE_OPTIONS` constant (Discovery, Qualification, Proposal, Negotiation, Closed Won, Closed Lost) to `src/lib/utils.ts`.
- [x] T003 Add `CreateDealRequest` and `UpdateDealRequest` interfaces to `src/types/index.ts`.

## Phase 2 — Data Layer

- [x] T004 Create `src/components/deal/hooks/useDealMutations.ts` with `createDeal` (POST), `updateDeal` (PATCH `/{id}`), `deleteDeal` (DELETE `/{id}`); `authToken` header; throw on non-ok.

## Phase 3 — UI Components

- [x] T005 Create `src/components/deal/CreateEditDealModal.tsx` (US1, US2, US4): mode-driven Dialog, fields name/stage/amount/closeDate/account/contacts/description, inline state.
- [x] T006 Account single-select + Contacts multi-select fetching `GetCompaniesPaginated` / `GetContactsPaginated`; badges for selected contacts.
- [x] T007 Pre-fill on edit incl. out-of-list stage option + `parseDealDate()` for ISO/`dd-mm`/`mm-dd` formats.
- [x] T008 Create `src/components/deal/DeleteDealDialog.tsx` (US3): AlertDialog + delete spinner.

## Phase 4 — Wiring

- [x] T009 `DealList.tsx`: add `+` button to the sidebar header (FR-001).
- [x] T010 `DealList.tsx`: hover pencil/trash on each deal card, styled like Contacts list (FR-002).
- [x] T011 `DealList.tsx`: render Create / Edit / Delete modals; refresh list + navigate on success (FR-007).

## Phase 5 — Scroll Fix

- [x] T012 Replace portaled Popover selectors with inline non-portaled dropdowns (backdrop + absolute panel) so mouse-wheel scroll works inside the Dialog.

## Phase 6 — Tests (travel separately, not in code push)

- [x] T013 Unit: `tests/tickets/SAL-601/specs/unit/sal-601.unit.test.ts` (22 tests — stages, endpoints, create/update, payload shapes).
- [x] T014 Adversarial: `tests/tickets/SAL-601/specs/adversarial/sal-601.adv.test.ts` (16 tests — auth, XSS/injection passthrough, boundaries, IDOR, hook isolation). Delete intentionally untested per policy.
- [x] T015 Run `npx vitest run tests/tickets/SAL-601` → 38/38 pass; post results to Jira SAL-601.
