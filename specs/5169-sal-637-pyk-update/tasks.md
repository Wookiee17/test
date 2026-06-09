# Tasks: Company Page — People You Know Tile API Update (SAL-637)

**Input**: Design documents from `/specs/5169-sal-637-pyk-update/`
**Branch**: `5169-sal-637-pyk-update` | **Jira**: SAL-637

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to
- Include exact file paths and line numbers in descriptions

---

## Phase 1: Setup

**Purpose**: Confirm full prop-chain scope before making any changes.

- [x] T001 Read `src/components/tabs/TabManager.tsx` around line 25 and confirm `companyApiResponsePeopleYouKnow` appears in the props interface and is forwarded to `TabContent` or `CompanyTabularView` — record the exact prop-forward line for T009

---

## Phase 2: Foundational — Dashboard State & Fetch

**Purpose**: Add the new state, fetch, and error key in `src/pages/Dashboard.tsx`. These changes MUST be complete before prop-threading or consumer changes.

**⚠️ CRITICAL**: All Phase 3+ work depends on this phase.

- [x] T002 In `src/pages/Dashboard.tsx` near line 531, add new state declaration: `const [companyApiResponsePYK, setCompanyApiResponsePYK] = useState<PeopleYouKnowResponse | null>(null);`

- [x] T003 In `src/pages/Dashboard.tsx` at line 363, add `pyk: false` to the `companyApiErrors` initial value object so it becomes `{ setA, setB, setC, setD, setE, setF, keyPersonnel, peopleYouKnow, pyk }`

- [x] T004 In `src/pages/Dashboard.tsx` after the existing `setPeopleYouKnowPromise` fetch block (after line 4838), add a new fetch for `B2D1F9A3` following the identical pattern — GET `${GoLang_API_BASE_URL}/B2D1F9A3?domain=${domain}&x-client=saleslife` with `authToken` header, on error call `setCompanyApiErrors((prev) => ({ ...prev, pyk: true }))`, on success call `setCompanyApiResponsePYK(data)`

- [x] T005 In `src/pages/Dashboard.tsx`, find the `Promise.all` or parallel fetch array (around line 4948) that includes `setPeopleYouKnowPromise` and add `setPYKPromise` to it so the new fetch runs in parallel with existing fetches

- [x] T006 In `src/pages/Dashboard.tsx`, find all four reset sites for `companyApiResponsePeopleYouKnow` (lines 1036, 4503, 8079, 8209) and add `setCompanyApiResponsePYK(null)` alongside each. Also find the `setCompanyApiErrors({...})` full-reset call (line 4513) and include `pyk: false` in it.

**Checkpoint**: Dashboard now fetches from both endpoints independently. `companyApiResponsePYK` populates when B2D1F9A3 responds.

---

## Phase 3: Foundational — Prop Threading

**Purpose**: Thread `companyApiResponsePYK` through the Company Page prop chain. All four files can be updated in parallel since they are independent files.

- [x] T007 [P] In `src/components/company/CompanyTabWrapper.tsx` at line 22 (inside `companyData` interface), add `companyApiResponsePYK: PeopleYouKnowResponse | null;` and forward it wherever `companyApiResponsePeopleYouKnow` is forwarded to `TabManager`

- [x] T008 [P] In `src/components/tabs/TabManager.tsx` at line 25 (props interface), add `companyApiResponsePYK: PeopleYouKnowResponse | null;` and forward it wherever `companyApiResponsePeopleYouKnow` is passed to `TabContent` or `CompanyTabularView`

- [x] T009 [P] In `src/components/tabs/TabContent.tsx` at line 26 (inline `companyData` type), add `companyApiResponsePYK: PeopleYouKnowResponse | null;` and pass `companyApiResponsePYK={companyData.companyApiResponsePYK}` alongside the existing `companyApiResponsePeopleYouKnow` prop at line 143

- [x] T010 [P] In `src/pages/Dashboard.tsx`, at every Company Page call site that passes `companyApiResponsePeopleYouKnow` as a prop or inside a `companyData` object (lines 9605–9606, 9759, 9832–9833, 10124, 10960–10961), add `companyApiResponsePYK={companyApiResponsePYK}` alongside it

**Checkpoint**: `companyApiResponsePYK` now flows from Dashboard through the full prop chain to `CompanyTabularView`.

---

## Phase 4: User Story 1 — Accurate Relationship Contacts Displayed (Priority: P1) 🎯 MVP

**Goal**: The "People You Know" sub-tile on the Company Page fetches from the new `B2D1F9A3` endpoint and displays only contacts with a completed meeting.

**Independent Test**: Navigate to a company page — verify "People You Know" tile shows completed-meeting contacts; "My Contacts" tile is unaffected and still shows all CRM contacts.

- [x] T011 [US1] In `src/components/company/CompanyTabularView.tsx` at line 191 (props interface), add `companyApiResponsePYK: PeopleYouKnowResponse | null;` and destructure it in the component body at line 408

- [x] T012 [US1] In `src/components/company/CompanyTabularView.tsx` at line 692 (alongside `const peopleYouKnowData`), add `const pykData = companyApiResponsePYK?.data;`

- [x] T013 [US1] In `src/components/company/CompanyTabularView.tsx` at lines 1164–1174 (the "People You Know" `PeopleYouKnowCard`), update three props:
  - `data` from `(peopleYouKnowData?.contacts ?? []).filter((c) => !c.is_contact)` → `(pykData?.contacts ?? []).filter((c) => !c.is_contact)`
  - `isLoading` from `isNewCompanyLoading && !companyApiResponsePeopleYouKnow` → `isNewCompanyLoading && !companyApiResponsePYK`
  - `error` from `companyApiErrors?.peopleYouKnow ? "Could not load contacts" : null` → `companyApiErrors?.pyk ? "Could not load contacts" : null`
  - Leave the "My Contacts" card (lines 1152–1162) and both `CustomPeopleYouKnowCard` usages (lines 1544–1550, 1881–1894) completely unchanged

**Checkpoint**: People You Know tile now driven by new endpoint. My Contacts, CustomPeopleYouKnowCard, Deal/Meeting pages all unchanged.

---

## Phase 5: User Story 2 — Graceful Loading and Error States (Priority: P2)

**Goal**: Loading skeleton, error state, and empty state all work independently for the new People You Know fetch.

**Independent Test**: With DevTools throttling or a blocked network request for `B2D1F9A3` — verify loading skeleton appears, then error message appears. My Contacts tile is unaffected.

- [x] T014 [US2] Verify `PeopleYouKnowCard` loading skeleton: In `src/components/cards/PeopleYouKnowCard.tsx`, confirm the `isLoading` prop already renders `<Skeleton>` rows (line 43–47) — no code change needed; confirm it works with the new `companyApiResponsePYK` wiring from T013

- [x] T015 [US2] Verify error state: Confirm `PeopleYouKnowCard` renders the `XCircle` + error message (line 48–51) when `companyApiErrors.pyk` is true — no code change needed; confirm `setCompanyApiErrors((prev) => ({ ...prev, pyk: true }))` from the T004 fetch correctly triggers this

- [x] T016 [US2] Verify empty state: Confirm `PeopleYouKnowCard` renders "No contacts found" (line 53–57) when `pykData?.contacts` is an empty array — no code change needed; this is the natural behavior when the new endpoint returns zero results

**Checkpoint**: All three edge states (loading, error, empty) verified for the new fetch path without any changes to `PeopleYouKnowCard`.

---

## Phase 6: Polish & Verification

- [x] T017 Run `npx tsc --noEmit` from repo root and fix any TypeScript errors introduced by the new prop additions (most likely missing `companyApiResponsePYK` in intermediate prop-pass call sites)

- [ ] T018 [P] Smoke test — Company Page: Load a company page with known PYK contacts → verify "People You Know" tile shows only contacts with completed meetings; verify "My Contacts" tile unchanged

- [ ] T019 [P] Regression test — Deal Page: Navigate to a Deal detail view → verify "People You Know" tile still uses old endpoint (contacts without completed meetings may appear, consistent with pre-change behavior)

- [ ] T020 [P] Regression test — Meeting Page: Navigate to a Meeting detail view → verify "People You Know" tile unchanged

- [ ] T021 Commit all changes to branch `001-SAL-637-company-people-you-know` with message `[subir] SAL-637: update company PYK tile to use B2D1F9A3 endpoint`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Dashboard state & fetch)**: Depends on Phase 1 confirmation
- **Phase 3 (Prop threading)**: Depends on Phase 2 (state must exist before it can be passed) — **T007, T008, T009, T010 can all run in parallel**
- **Phase 4 (US1 consumer)**: Depends on Phase 3 completion — T011→T012→T013 are sequential (interface before destructure before use)
- **Phase 5 (US2 verification)**: Depends on Phase 4 — T014, T015, T016 can run in parallel
- **Phase 6 (Polish)**: T017 must run before T018-T021; T018, T019, T020 can run in parallel

### Critical Path

```
T001 → T002 → T003 → T004 → T005 → T006
  ↓
T007, T008, T009, T010 (parallel)
  ↓
T011 → T012 → T013
  ↓
T014, T015, T016 (parallel)
  ↓
T017 → T018, T019, T020 (parallel) → T021
```

---

## Parallel Execution Examples

```bash
# Phase 3 — all four prop-threading tasks run in parallel (different files):
Task T007: "Add companyApiResponsePYK to CompanyTabWrapper.tsx"
Task T008: "Add companyApiResponsePYK to TabManager.tsx"
Task T009: "Add companyApiResponsePYK to TabContent.tsx"
Task T010: "Thread prop at Dashboard.tsx call sites"

# Phase 5 — all three verification tasks are read-only:
Task T014: "Verify loading skeleton wiring"
Task T015: "Verify error state wiring"
Task T016: "Verify empty state wiring"

# Phase 6 regression — three separate pages:
Task T018: "Smoke test Company Page"
Task T019: "Regression test Deal Page"
Task T020: "Regression test Meeting Page"
```

---

## Implementation Strategy

### MVP (US1 only — 13 tasks)

1. Complete Phase 1 (T001)
2. Complete Phase 2 (T002–T006)
3. Complete Phase 3 (T007–T010)
4. Complete Phase 4 (T011–T013)
5. Run T017 (type check)
6. **STOP and validate**: Company Page shows filtered PYK contacts; My Contacts unchanged

### Full delivery (all 21 tasks)

MVP above + Phase 5 edge-state verification (T014–T016) + Phase 6 regression + commit (T017–T021).

---

## Notes

- T013 is the single line-change that delivers US1 — all prior tasks are scaffolding for it
- `PeopleYouKnowCard.tsx` and `src/types/index.ts` require **zero changes**
- DealTabWrapper, ContactTabWrapper, MeetingTabWrapper require **zero changes**
- CustomPeopleYouKnowCard (CompanyTabularView lines 1544–1550, 1881–1894) requires **zero changes** — it stays on old endpoint data
- The key risk is missing a Dashboard.tsx call site in T010 — use grep output as the checklist: lines 9605–9606, 9759, 9832–9833, 10124, 10960–10961
