# Tasks: Optional appVersion Query Parameter

**Input**: Design documents from `/specs/001-optional-appversion/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup (Locate Remaining Call Sites)

**Purpose**: Identify all 27 call sites before implementation begins. Confirmed locations are in research.md. The 16 remaining endpoint IDs must be located before their phases can execute.

- [x] T001 Search codebase for remaining Contact endpoint IDs (1DD34893, 374EAE39) using grep and record file paths + line numbers
- [x] T002 [P] Search codebase for Company endpoint IDs (43523E35, D084B87D, B16D1E38) using grep and record file paths + line numbers
- [x] T003 [P] Search codebase for Prompt endpoint IDs (I9J0K1L2, K1L2M3N4, PLIVE1A2, PORG1A2) using grep and record file paths + line numbers
- [x] T004 [P] Search codebase for Prompt Version endpoint IDs (L2M3N4O5, O5P6Q7R8, P6Q7R8S9) using grep and record file paths + line numbers
- [x] T005 [P] Search codebase for Prompt Type (EE619E3E) and LinkedIn DM (0B743D99) endpoint IDs using grep and record file paths + line numbers
- [x] T006 [P] Search codebase for Email Template endpoint IDs (ET1A2B3C, ET4D5E6F, ETV2B3C4, ET5E6F7G, DET4D5E6, DET5E6F7) usage in component files using grep and record file paths + line numbers

**Checkpoint**: All 27 endpoint call site locations known before Phase 2 begins

---

## Phase 2: Foundational (Utility Helper)

**Purpose**: Add `getAppVersionParam()` to `src/lib/utils.ts`. This helper is required by ALL user story phases and MUST be complete first.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T007 Add `import appVersion from "@/version"` at the top of `src/lib/utils.ts` (after existing imports)
- [x] T008 Add exported function `getAppVersionParam(): string` to `src/lib/utils.ts` that returns `` `appVersion=${encodeURIComponent(appVersion.version)}` ``

**Checkpoint**: `getAppVersionParam()` is importable from `@/lib/utils` — all user story phases can now begin

---

## Phase 3: User Story 1 — Confirmed Call Sites (Priority: P1) 🎯 MVP

**Goal**: Add `appVersion` to the 10 confirmed existing call sites identified in research.md. Demonstrates the feature end-to-end with visible appVersion in Network tab.

**Independent Test**: Open browser DevTools → Network tab, trigger Create Contact, verify URL contains `?appVersion=1.3.14-development` (or staging/production equivalent).

### Implementation for User Story 1

- [x] T009 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to `createPrompt` fetch URL in `src/api/promptsApi.ts` (endpoint F6G7H8I9)
- [x] T010 [P] [US1] Import `getAppVersionParam` and add `&${getAppVersionParam()}` to `deletePrompt` fetch URL in `src/api/promptsApi.ts` (endpoint J0K1L2M3, already has `?id=...`)
- [x] T011 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to Create Contact fetch URL at line ~2464 in `src/pages/Dashboard.tsx` (endpoint 29E47320)
- [x] T012 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to Create/Get Contact fetch URL at line ~296 in `src/components/askVivi/AskViviSimple.tsx` (endpoint 8D1FD405)
- [x] T013 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to Create/Get Contact fetch URL at line ~824 in `src/components/company/CompanyTabularView.tsx` (endpoint 8D1FD405)
- [x] T014 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to Create/Get Contact fetch URL at line ~1166 in `src/components/company/orgChartComponents/OrgChart.tsx` (endpoint 8D1FD405)
- [x] T015 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to Create/Get Contact fetch URL at line ~337 in `src/components/cards/OrgChartCard.tsx` (endpoint 8D1FD405)
- [x] T016 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to Create/Get Contact fetch URL at line ~350 in `src/components/deal/DealView.tsx` (endpoint 8D1FD405)
- [x] T017 [P] [US1] Import `getAppVersionParam` and add `&${getAppVersionParam()}` to Search Company fetch URL at line ~60 in `src/components/contact/cards/ContactWorkCard.tsx` (endpoint 1A2B3C4D, already has `?query=...`)
- [x] T018 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to Create Success Story fetch URL at line ~321 in `src/components/meetings/SuccessStoriesCard.tsx` (endpoint DDD97359)
- [x] T019 [P] [US1] Import `getAppVersionParam` and add `?${getAppVersionParam()}` to Create Soundbite fetch URL at line ~153 in `src/components/meetings/SoundBitesCard.tsx` (endpoint 87DA9B36)

**Checkpoint**: 10 confirmed endpoints send `appVersion` — feature is visible and verifiable in browser DevTools

---

## Phase 4: User Story 2 — Remaining Call Sites (Priority: P1)

**Goal**: Locate and update the remaining 17 call sites. Ensures full backward compatibility — every domain-relevant API call includes `appVersion`.

**Independent Test**: Trigger Update Contact, Update Company, any Email Template mutation, and any Prompt operation — all URLs must contain `appVersion` in DevTools Network tab.

### Implementation for User Story 2

#### Contact Endpoints (T001 results)

- [ ] T020 [US2] Import `getAppVersionParam` and add appVersion to Update Contact fetch URL (endpoint 1DD34893) at file path found in T001
- [ ] T021 [US2] Import `getAppVersionParam` and add appVersion to Delete Contact fetch URL (endpoint 374EAE39) at file path found in T001

#### Company Endpoints (T002 results)

- [ ] T022 [P] [US2] Import `getAppVersionParam` and add appVersion to Create Company fetch URL (endpoint 43523E35) at file path found in T002
- [ ] T023 [P] [US2] Import `getAppVersionParam` and add appVersion to Update Company fetch URL (endpoint D084B87D) at file path found in T002
- [ ] T024 [P] [US2] Import `getAppVersionParam` and add appVersion to Delete Company fetch URL (endpoint B16D1E38) at file path found in T002

#### Email Template Endpoints (T006 results)

- [x] T025 [P] [US2] Import `getAppVersionParam` and add appVersion to Create Email Template fetch URL (endpoint ET1A2B3C) at file path found in T006
- [x] T026 [P] [US2] Import `getAppVersionParam` and add appVersion to Update Email Template fetch URL (endpoint ET4D5E6F) at file path found in T006
- [x] T027 [P] [US2] Import `getAppVersionParam` and add appVersion to Set Email Template Version Live fetch URL (endpoint ETV2B3C4) at file path found in T006
- [x] T028 [P] [US2] Import `getAppVersionParam` and add appVersion to Delete Email Template fetch URL (endpoint ET5E6F7G) at file path found in T006
- [ ] T029 [P] [US2] Import `getAppVersionParam` and add appVersion to Update Default Email Template fetch URL (endpoint DET4D5E6) at file path found in T006
- [ ] T030 [P] [US2] Import `getAppVersionParam` and add appVersion to Delete Default Email Template fetch URL (endpoint DET5E6F7) at file path found in T006

#### Prompt Endpoints (T003 results)

- [ ] T031 [P] [US2] Import `getAppVersionParam` and add appVersion to Update Prompt fetch URL (endpoint I9J0K1L2) at file path found in T003
- [ ] T032 [P] [US2] Import `getAppVersionParam` and add appVersion to Clone Prompt fetch URL (endpoint K1L2M3N4) at file path found in T003
- [ ] T033 [P] [US2] Import `getAppVersionParam` and add appVersion to Set Prompt Live fetch URL (endpoint PLIVE1A2) at file path found in T003
- [ ] T034 [P] [US2] Import `getAppVersionParam` and add appVersion to Set Prompt Org-Wide fetch URL (endpoint PORG1A2) at file path found in T003

#### Prompt Version & Type Endpoints (T004, T005 results)

- [ ] T035 [P] [US2] Import `getAppVersionParam` and add appVersion to Create Prompt Version fetch URL (endpoint L2M3N4O5) at file path found in T004
- [ ] T036 [P] [US2] Import `getAppVersionParam` and add appVersion to Set Live Prompt Version fetch URL (endpoint O5P6Q7R8) at file path found in T004
- [ ] T037 [P] [US2] Import `getAppVersionParam` and add appVersion to Delete Prompt Version fetch URL (endpoint P6Q7R8S9) at file path found in T004
- [ ] T038 [P] [US2] Import `getAppVersionParam` and add appVersion to Create Prompt Type fetch URL (endpoint EE619E3E) at file path found in T005

#### LinkedIn DM (T005 results)

- [ ] T039 [US2] Import `getAppVersionParam` and add appVersion to Send LinkedIn DM fetch URL (endpoint 0B743D99) at file path found in T005

**Checkpoint**: All 27 endpoints send `appVersion` — US1 + US2 complete, backward compatibility verified

---

## Phase 5: User Story 3 — Full 27-Endpoint Validation (Priority: P2)

**Goal**: Confirm every endpoint in all 9 domains sends `appVersion`. Produces verifiable evidence of 100% coverage.

**Independent Test**: Grep codebase for all 27 endpoint IDs and confirm each co-locates with `getAppVersionParam` in the same fetch call.

### Implementation for User Story 3

- [x] T040 [P] [US3] Grep `src/` for each of the 27 endpoint IDs and verify `getAppVersionParam` appears in the same fetch call; document any gaps
- [x] T041 [US3] Resolve any gaps found in T040 — add `getAppVersionParam` to any call sites missed in previous phases
- [x] T042 [P] [US3] Run `npx tsc --noEmit` from repo root and confirm zero TypeScript errors introduced by this feature

**Checkpoint**: All 27 endpoints confirmed — US3 complete

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T043 [P] Update `specs/001-optional-appversion/checklists/requirements.md` to mark all implementation items complete
- [ ] T044 Run `npm run build` to confirm production build succeeds with no errors
- [ ] T045 Commit all changes with message: `[subir] add appVersion query param from version.ts to 27 api endpoints`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately; T001–T006 all run in parallel
- **Phase 2 (Foundational)**: No dependency on Phase 1 — can start immediately; BLOCKS all user story phases
- **Phase 3 (US1)**: Depends on Phase 2 completion only; all T009–T019 run in parallel
- **Phase 4 (US2)**: Depends on Phase 2 completion + Phase 1 (for file paths); T020–T039 run in parallel per domain
- **Phase 5 (US3)**: Depends on Phase 3 + Phase 4 completion
- **Phase 6 (Polish)**: Depends on Phase 5 completion

### User Story Dependencies

- **US1 (P1)**: Requires Phase 2 only — 10 confirmed call sites, independent
- **US2 (P1)**: Requires Phase 1 (file locations) + Phase 2 (utility) — 17 remaining call sites
- **US3 (P2)**: Requires US1 + US2 complete — validation only, no new code

### Parallel Opportunities

- Phase 1: T001–T006 all parallel (different endpoint ID groups)
- Phase 2: T007 then T008 (sequential — import before use)
- Phase 3: T009–T019 all parallel (different files)
- Phase 4: T022–T039 all parallel within domain groups (different files); T020–T021 sequential only if same file
- Phase 5: T040 and T042 parallel; T041 sequential after T040

---

## Parallel Example: Phase 3 (US1 — 11 tasks, all different files)

```text
Task T009: promptsApi.ts → createPrompt (F6G7H8I9)
Task T010: promptsApi.ts → deletePrompt (J0K1L2M3)   ← different function, same file — sequential
Task T011: Dashboard.tsx → Create Contact (29E47320)
Task T012: AskViviSimple.tsx → 8D1FD405
Task T013: CompanyTabularView.tsx → 8D1FD405
Task T014: OrgChart.tsx → 8D1FD405
Task T015: OrgChartCard.tsx → 8D1FD405
Task T016: DealView.tsx → 8D1FD405
Task T017: ContactWorkCard.tsx → 1A2B3C4D
Task T018: SuccessStoriesCard.tsx → DDD97359
Task T019: SoundBitesCard.tsx → 87DA9B36
```

*Note: T009 and T010 are in the same file — run sequentially. All others are different files and fully parallel.*

---

## Implementation Strategy

### MVP First (US1 Only — Phase 2 + Phase 3)

1. Complete Phase 2: Add `getAppVersionParam()` to `src/lib/utils.ts`
2. Complete Phase 3: Update 10 confirmed call sites (T009–T019)
3. **STOP and VALIDATE**: Open DevTools, trigger Create Contact — confirm `?appVersion=1.3.14-development` in URL
4. Demo-ready: appVersion visible on core endpoints

### Incremental Delivery

1. Phase 2 → Phase 3 → MVP (10 endpoints) — **Demo**
2. Phase 1 + Phase 4 → 27 endpoints — **Full Coverage**
3. Phase 5 → Validation — **Confirmed Complete**
4. Phase 6 → Ship

### Parallel Team Strategy

With multiple developers (after Phase 2 is done):
- **Developer A**: Phase 3 (T009–T019) — confirmed sites
- **Developer B**: Phase 1 + Phase 4 Contact/Company (T001–T002, T020–T024)
- **Developer C**: Phase 1 + Phase 4 Email Templates/Prompts (T003–T006, T025–T039)

---

## Notes

- `getAppVersionParam()` import: `import { getAppVersionParam } from "@/lib/utils"`
- URL with no existing params: `?${getAppVersionParam()}`
- URL with existing params: `&${getAppVersionParam()}`
- T001–T006 (Phase 1) can run alongside Phase 2 — they're independent
- If an endpoint ID is not found in Phase 1, it may be a new endpoint not yet implemented; flag for developer review
- All 27 endpoint IDs and their confirmed/unconfirmed status are documented in `research.md`
