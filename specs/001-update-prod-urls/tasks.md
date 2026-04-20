# Tasks: Update Production API URLs

**Input**: Design documents from `/specs/001-update-prod-urls/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: Not requested for this feature. This is a configuration migration verified by build and grep audit.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Verify baseline state before making changes

- [x] T001 Verify on branch `001-update-prod-urls` and working tree is clean
- [x] T002 Run `npm run build` to confirm baseline build passes before any changes

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No foundational infrastructure needed — this feature only modifies existing string values

**⚠️ CRITICAL**: No blocking prerequisites. All user stories operate on separate files and can proceed after Phase 1.

**Checkpoint**: Setup complete — user story implementation can begin in parallel

---

## Phase 3: User Story 1 - Production Environment URL Migration (Priority: P1) MVP

**Goal**: Replace all 13 old Azure production domains in `.env.production` with new `prod.*.saleslife.ai` domains

**Independent Test**: Build with `.env.production` and verify all `VITE_*_API_*` variables point to `prod.*.saleslife.ai` domains. `grep "azurewebsites.net" .env.production` should return only `saleslife-roleplay-api` (1 match, out of scope).

### Implementation for User Story 1

- [x] T003 [US1] Replace `saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net` with `prod.main.saleslife.ai` in `.env.production` (line 5: VITE_API_BASE_URL)
- [x] T004 [US1] Replace `saleslife-core-api.azurewebsites.net` with `prod.core.saleslife.ai` in `.env.production` (line 6: VITE_CORE_API_BASE_URL — preserve `/api/v1` suffix)
- [x] T005 [US1] Replace `saleslife-company-data.azurewebsites.net` with `prod.company.saleslife.ai` in `.env.production` (line 7: VITE_COMPANY_API_BASE_URL, line 9: VITE_GOLANG_API_BASE_URL — preserve `/api/v1` suffix)
- [x] T006 [US1] Replace `saleslife-person-data.azurewebsites.net` with `prod.person.saleslife.ai` in `.env.production` (line 8: VITE_PERSON_API_BASE_URL, line 10: VITE_PERSON_ENRICHMENT_API_BASE_URL — preserve `/api/v2` suffix)
- [x] T007 [US1] Replace `saleslife-neo4j-data.azurewebsites.net` with `prod.neo4j.saleslife.ai` in `.env.production` (line 12: VITE_NEO4J_API_BASE_URL — preserve `/api/v2` suffix)
- [x] T008 [US1] Replace `saleslife-file-search.azurewebsites.net` with `prod.filesearch.saleslife.ai` in `.env.production` (line 14: VITE_FILE_SEARCH_API_URL)
- [x] T009 [US1] Replace `saleslife-vivi-agent.azurewebsites.net` with `prod.viviagent.saleslife.ai` in `.env.production` (line 20: VITE_VIVI_AGENT_API_BASE_URL)
- [x] T010 [US1] Replace `saleslife-meetings-data.azurewebsites.net` with `prod.meetings.saleslife.ai` in `.env.production` (line 49: VITE_MEETINGS_DATA_API_BASE_URL)
- [x] T011 [US1] Replace `saleslife-documents-api.azurewebsites.net` with `prod.documents.saleslife.ai` in `.env.production` (line 52: commented VITE_DOCUMENTS_API_BASE_URL)
- [x] T012 [US1] Verify: `grep "azurewebsites.net" .env.production` returns only `saleslife-roleplay-api` (1 match)

**Checkpoint**: Production environment fully migrated. Build with `.env.production` to validate.

---

## Phase 4: User Story 2 - Environment File Consistency (Priority: P1)

**Goal**: Update `.env.staging`, `.env.development`, and `.env.example` to replace remaining old Azure production domains

**Independent Test**: `grep "azurewebsites.net" .env.staging .env.development .env.example` returns only `saleslife-roleplay-api` matches

### Implementation for User Story 2

- [x] T013 [P] [US2] Replace `saleslife-neo4j-data.azurewebsites.net` with `prod.neo4j.saleslife.ai` in `.env.staging` (line 12: VITE_NEO4J_API_BASE_URL — preserve `/api/v2` suffix)
- [x] T014 [P] [US2] Replace `saleslife-neo4j-data.azurewebsites.net` with `prod.neo4j.saleslife.ai` in `.env.development` (line 12: VITE_NEO4J_API_BASE_URL — preserve `/api/v2` suffix)
- [x] T015 [P] [US2] Replace `saleslife-company-data.azurewebsites.net` with `prod.company.saleslife.ai` in `.env.example` (lines 9-10: commented VITE_COMPANY_API_BASE_URL and VITE_GOLANG_API_BASE_URL — preserve `/api/v1` suffix on line 10)
- [x] T016 [P] [US2] Replace `saleslife-person-data.azurewebsites.net` with `prod.person.saleslife.ai` in `.env.example` (line 11: commented VITE_PERSON_API_BASE_URL)
- [x] T017 [P] [US2] Replace `saleslife-neo4j-data.azurewebsites.net` with `prod.neo4j.saleslife.ai` in `.env.example` (line 19: VITE_NEO4J_API_BASE_URL — preserve `/api/v2` suffix)
- [x] T018 [P] [US2] Replace `saleslife-meetings-data.azurewebsites.net` with `prod.meetings.saleslife.ai` in `.env.example` (line 67: commented VITE_MEETINGS_DATA_API_BASE_URL)
- [x] T019 [P] [US2] Replace `saleslife-documents-api.azurewebsites.net` with `prod.documents.saleslife.ai` in `.env.example` (line 75: commented VITE_DOCUMENTS_API_BASE_URL)
- [x] T020 [US2] Verify: `grep "azurewebsites.net" .env.staging .env.development .env.example` returns only `saleslife-roleplay-api` matches

**Checkpoint**: All environment files consistent. No old production Azure domains remain (except roleplay-api).

---

## Phase 5: User Story 3 - Source Code Hardcoded URL Cleanup (Priority: P2)

**Goal**: Update hardcoded Azure production URLs in TypeScript source files

**Independent Test**: `grep -r "azurewebsites.net" src/` returns zero matches for any of the 13 migration URLs

### Implementation for User Story 3

- [x] T021 [P] [US3] Replace `saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net` with `prod.main.saleslife.ai` in `src/pages/auth/Login.tsx` (line 435: SAML login URL — preserve `/api/SAML/saml/login` path)
- [x] T022 [P] [US3] Replace `saleslife-documents-api.azurewebsites.net` with `prod.documents.saleslife.ai` in `src/api/downloadApi.ts` (lines 118, 147: commented-out documents API fallback URLs)
- [x] T023 [US3] Verify: `grep -r "azurewebsites.net" src/` returns zero matches for the 13 migration domains

**Checkpoint**: All source code references updated. No hardcoded old Azure domains in `src/`.

---

## Phase 6: User Story 4 - Specification Documentation Update (Priority: P3)

**Goal**: Update old URL references in existing spec documentation for consistency

**Independent Test**: `grep -r "azurewebsites.net" specs/` returns zero matches for the 13 migration domains (excluding `specs/001-update-prod-urls/` itself)

### Implementation for User Story 4

- [x] T024 [P] [US4] Replace all 13 old Azure production domains with new `prod.*.saleslife.ai` domains in `specs/001-update-api-urls/spec.md`
- [x] T025 [P] [US4] Replace all 13 old Azure production domains with new `prod.*.saleslife.ai` domains in `specs/001-update-api-urls/plan.md`
- [x] T026 [P] [US4] Replace all 13 old Azure production domains with new `prod.*.saleslife.ai` domains in `specs/001-update-api-urls/tasks.md`
- [x] T027 [US4] Verify: `grep -r "azurewebsites.net" specs/` returns zero matches for migration domains (excluding `specs/001-update-prod-urls/` research/data-model references)

**Checkpoint**: All documentation references updated.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Build verification and final audit across all files

- [x] T028 Run `npm run build` to verify application builds successfully with all URL changes
- [x] T029 Run final codebase-wide grep for all 13 old domains to confirm zero remaining matches (excluding roleplay-api and this feature's spec docs)
- [x] T030 Spot-check that path suffixes are preserved: verify `/api/v1` on VITE_CORE_API_BASE_URL and VITE_GOLANG_API_BASE_URL, `/api/v2` on VITE_NEO4J_API_BASE_URL and VITE_PERSON_ENRICHMENT_API_BASE_URL
- [x] T031 Commit all changes with message `[subir] update production URLs from Azure domains to prod.*.saleslife.ai`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: No blocking tasks
- **US1 (Phase 3)**: Depends on Phase 1 — operates on `.env.production` only
- **US2 (Phase 4)**: Depends on Phase 1 — operates on `.env.staging`, `.env.development`, `.env.example`
- **US3 (Phase 5)**: Depends on Phase 1 — operates on `src/` files
- **US4 (Phase 6)**: Depends on Phase 1 — operates on `specs/` files
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent — only touches `.env.production`
- **User Story 2 (P1)**: Independent — only touches `.env.staging`, `.env.development`, `.env.example`
- **User Story 3 (P2)**: Independent — only touches `src/` files
- **User Story 4 (P3)**: Independent — only touches `specs/` files

### Parallel Opportunities

- **US1, US2, US3, US4** can ALL run in parallel after Phase 1 (each operates on different files)
- Within US2: T013-T019 can all run in parallel (different files or different lines)
- Within US3: T021-T022 can run in parallel (different files)
- Within US4: T024-T026 can run in parallel (different files)

---

## Parallel Example: All User Stories

```bash
# After Phase 1 setup, launch all 4 user stories in parallel:
Task: "US1 - Update .env.production (T003-T012)"
Task: "US2 - Update .env.staging, .env.development, .env.example (T013-T020)"
Task: "US3 - Update src/pages/auth/Login.tsx and src/api/downloadApi.ts (T021-T023)"
Task: "US4 - Update specs/001-update-api-urls/*.md (T024-T027)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification
2. Complete Phase 3: User Story 1 (`.env.production`)
3. **STOP and VALIDATE**: Build passes, production URLs correct
4. This alone delivers the critical migration value

### Incremental Delivery

1. Complete Setup → Baseline verified
2. Add US1 (.env.production) → Build & verify → **MVP delivered!**
3. Add US2 (other env files) → Verify → Full environment consistency
4. Add US3 (source code) → Verify → No stale hardcoded URLs
5. Add US4 (spec docs) → Verify → Documentation consistent
6. Polish: Final audit → Commit

### Parallel Team Strategy

All 4 user stories operate on different file sets and can be completed simultaneously:
- Developer A: US1 (.env.production)
- Developer B: US2 (other .env files)
- Developer C: US3 (source code)
- Developer D: US4 (spec docs)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- **Do NOT modify** `saleslife-roleplay-api.azurewebsites.net` — it is out of scope
- Always preserve URL path suffixes (`/api/v1`, `/api/v2`, `/api/SAML/saml/login`)
- Commit after all phases complete (single atomic commit for this feature)
