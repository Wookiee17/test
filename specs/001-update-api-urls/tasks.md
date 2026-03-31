# Tasks: Update API URLs from GCP Cloud Run to Azure App Service

**Input**: Design documents from `/specs/001-update-api-urls/`
**Prerequisites**: plan.md (required), spec.md (required), research.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story for independent implementation and verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: No setup needed — this feature modifies existing files only.

_(No tasks in this phase)_

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No foundational infrastructure needed — direct URL substitution in existing files.

_(No tasks in this phase)_

---

## Phase 3: User Story 1 - Application connects to Azure-hosted APIs (Priority: P1) 🎯 MVP

**Goal**: Update all environment configuration files to point to Azure App Service URLs instead of GCP Cloud Run URLs.

**Independent Test**: Run `npm run build` and verify all env files contain Azure URLs. Grep for `europe-north1.run.app` in `.env.*` files and confirm zero matches for in-scope services.

### Implementation for User Story 1

- [x] T001 [P] [US1] Update all GCP Cloud Run URLs to Azure App Service URLs in `.env.development` — replace `saleslife-core-api-dev-811039469089.europe-north1.run.app` → `saleslife-core-api-dev.azurewebsites.net`, `saleslife-company-data-dev-811039469089.europe-north1.run.app` → `saleslife-company-data-dev.azurewebsites.net`, `saleslife-person-data-dev-811039469089.europe-north1.run.app` → `saleslife-person-data-dev.azurewebsites.net`, `saleslife-neo4j-api-811039469089.europe-north1.run.app` → `saleslife-neo4j-data.azurewebsites.net`, `saleslife-vivi-agent-dev-811039469089.europe-north1.run.app` → `saleslife-vivi-agent-dev.azurewebsites.net`, `saleslife-meetings-data-dev-811039469089.europe-north1.run.app` → `saleslife-meetings-data-dev.azurewebsites.net`. Preserve all path suffixes (`/api/v1`, `/api/v2`).

- [x] T002 [P] [US1] Update all GCP Cloud Run URLs to Azure App Service URLs in `.env.staging` — replace `saleslife-core-api-st-811039469089.europe-north1.run.app` → `saleslife-core-api-st.azurewebsites.net`, `saleslife-company-data-st-811039469089.europe-north1.run.app` → `saleslife-company-data-st.azurewebsites.net`, `saleslife-person-data-st-811039469089.europe-north1.run.app` → `saleslife-person-data-st.azurewebsites.net`, `saleslife-neo4j-api-811039469089.europe-north1.run.app` → `saleslife-neo4j-data.azurewebsites.net`, `saleslife-vivi-agent-st-811039469089.europe-north1.run.app` → `saleslife-vivi-agent-st.azurewebsites.net`, `saleslife-meetings-data-st-811039469089.europe-north1.run.app` → `saleslife-meetings-data-st.azurewebsites.net`. Preserve all path suffixes.

- [x] T003 [P] [US1] Update all GCP Cloud Run URLs to Azure App Service URLs in `.env.production` — replace `saleslife-core-api-811039469089.europe-north1.run.app` → `saleslife-core-api.azurewebsites.net`, `saleslife-company-data-811039469089.europe-north1.run.app` → `saleslife-company-data.azurewebsites.net`, `saleslife-person-data-811039469089.europe-north1.run.app` → `saleslife-person-data.azurewebsites.net`, `saleslife-neo4j-api-811039469089.europe-north1.run.app` → `saleslife-neo4j-data.azurewebsites.net`, `saleslife-vivi-agent-811039469089.europe-north1.run.app` → `saleslife-vivi-agent.azurewebsites.net`, `saleslife-meetings-data-811039469089.europe-north1.run.app` → `saleslife-meetings-data.azurewebsites.net`, `saleslife-stock-data-811039469089.europe-north1.run.app` → keep as-is (out of scope). Preserve all path suffixes.

- [x] T004 [US1] Verify `npm run build` succeeds after env file changes

**Checkpoint**: All environment files updated. Application connects to Azure APIs in all environments.

---

## Phase 4: User Story 2 - Hardcoded URLs in source code migrated (Priority: P1)

**Goal**: Replace all hardcoded GCP Cloud Run URLs in TypeScript/TSX source files with Azure equivalents.

**Independent Test**: Run `grep -r "europe-north1.run.app" --include="*.ts" --include="*.tsx" src/` and confirm zero matches for documents-api and file-search-dev services.

### Implementation for User Story 2

- [x] T005 [P] [US2] Replace all hardcoded `saleslife-documents-api-811039469089.europe-north1.run.app` with `saleslife-documents-api.azurewebsites.net` in `src/api/downloadApi.ts` (lines ~116, 141) — preserve all path suffixes (`/documents/download/document/`, etc.)

- [x] T006 [P] [US2] Replace hardcoded `saleslife-file-search-dev-811039469089.europe-north1.run.app` with `saleslife-file-search-dev.azurewebsites.net` in `src/api/downloadApi.ts` (lines ~87, 102, 128) and `src/api/filesApi.ts` (line ~12)

- [x] T007 [P] [US2] Replace all hardcoded `saleslife-documents-api-811039469089.europe-north1.run.app` with `saleslife-documents-api.azurewebsites.net` in `src/components/success/SuccessDetailView.tsx` (lines ~146, 628, 692, 735) — preserve all path suffixes

- [x] T008 [P] [US2] Replace all hardcoded `saleslife-documents-api-811039469089.europe-north1.run.app` with `saleslife-documents-api.azurewebsites.net` in `src/components/meetings/SuccessCard.tsx` (lines ~235, 271) and `src/components/meetings/SuccessStoriesCard.tsx` (lines ~182, 240) — preserve all path suffixes

- [x] T009 [US2] Verify no in-scope GCP URLs remain by running `grep -r "europe-north1.run.app" --include="*.ts" --include="*.tsx" src/` and confirming only out-of-scope services (roleplay-api, stock-data) appear

**Checkpoint**: All hardcoded source code URLs updated. No documents-api or file-search GCP URLs remain in source.

---

## Phase 5: User Story 3 - Environment example file updated (Priority: P2)

**Goal**: Update `.env.example` so new developers get Azure URLs by default.

**Independent Test**: Verify `.env.example` has Azure URLs for all in-scope services (both active and commented-out lines).

### Implementation for User Story 3

- [x] T010 [US3] Update all GCP Cloud Run URLs (both active and commented-out) to Azure App Service URLs in `.env.example` — replace all `saleslife-company-data-{env}-811039469089.europe-north1.run.app` → `saleslife-company-data-{env}.azurewebsites.net`, `saleslife-person-data-{env}-811039469089.europe-north1.run.app` → `saleslife-person-data-{env}.azurewebsites.net`, `saleslife-neo4j-api-811039469089.europe-north1.run.app` → `saleslife-neo4j-data.azurewebsites.net`, `saleslife-meetings-data-{env}-811039469089.europe-north1.run.app` → `saleslife-meetings-data-{env}.azurewebsites.net`, `saleslife-stock-data-{env}-811039469089.europe-north1.run.app` → keep as-is (out of scope), `saleslife-file-search-{env}-811039469089.europe-north1.run.app` → keep as-is (out of scope). Preserve all path suffixes and comment structure.

**Checkpoint**: `.env.example` reflects Azure URLs for all in-scope services.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final verification across all changes.

- [x] T011 Run `npm run build` to verify the project builds cleanly after all changes
- [x] T012 Run `npx tsc --noEmit` to verify no type errors introduced
- [x] T013 Run final grep verification: `grep -r "europe-north1.run.app" --include="*.ts" --include="*.tsx" --include=".env*" .` and document which remaining matches are intentionally out of scope (stock-data, roleplay-api, file-search in .env.example, .bak/.backup files, specs/ docs)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: N/A
- **Phase 2 (Foundational)**: N/A
- **Phase 3 (US1 - Env Files)**: No dependencies — can start immediately
- **Phase 4 (US2 - Source Code)**: No dependencies on Phase 3 — can run in parallel
- **Phase 5 (US3 - Env Example)**: No dependencies on Phase 3/4 — can run in parallel
- **Phase 6 (Polish)**: Depends on Phases 3, 4, and 5 completion

### User Story Dependencies

- **User Story 1 (P1)**: Independent — env files only
- **User Story 2 (P1)**: Independent — source code only
- **User Story 3 (P2)**: Independent — `.env.example` only

### Parallel Opportunities

All three user stories operate on completely different files and can be executed in parallel:

```
T001 (.env.development)  ─┐
T002 (.env.staging)       ├─ All parallel (different files)
T003 (.env.production)    ─┘
T005 (downloadApi.ts)     ─┐
T006 (filesApi.ts)        ├─ All parallel (different files)
T007 (SuccessDetailView)  │
T008 (SuccessCard/Stories)─┘
T010 (.env.example)       ─── Independent
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001-T003 in parallel (env files)
2. Run T004 (build verification)
3. **STOP and VALIDATE**: Application connects to Azure in all environments

### Incremental Delivery

1. US1 (env files) → Build passes → Deploy
2. US2 (hardcoded URLs) → Grep clean → Deploy
3. US3 (.env.example) → Onboarding ready → Deploy
4. Polish → Final verification → Merge

---

## Notes

- All tasks in Phases 3-5 are parallelizable across stories since they touch entirely different files
- The Neo4j URL has a name change (`neo4j-api` → `neo4j-data`) — pay special attention
- Path suffixes (`/api/v1`, `/api/v2`) must be preserved exactly
- Out-of-scope GCP URLs (stock-data, roleplay-api, file-search .env.example comments) should NOT be modified
