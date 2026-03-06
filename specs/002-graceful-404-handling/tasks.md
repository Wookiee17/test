# Tasks: Graceful 404 Error Handling

**Input**: Design documents from `/specs/002-graceful-404-handling/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational

**Purpose**: No new files or infrastructure needed. This feature modifies existing fetch call sites only. Verify existing 404 handling is intact before making changes.

- [x] T001 Verify existing graceful 404 handlers are working correctly: `src/api/chatApi.ts:138` (returns null), `src/components/contact/cards/ContactDMsCard.tsx:95` (returns []), `src/components/contact/cards/InteractionHistoryCard.tsx:236` (returns []), `src/components/deal/hooks/useDealCache.ts:345,413` (cache clearing)
- [x] T002 Verify existing G010 special-case 404 handlers are working: `src/pages/Dashboard.tsx:3542`, `src/components/company/orgChartComponents/OrgChart.tsx:543`, `src/components/contact/cards/EmailTemplatesCard.tsx:193`

**Checkpoint**: Existing 404 handling confirmed intact. Ready to add new 404 handling.

---

## Phase 2: User Story 1 - Silent 404 Handling on Data Pages (Priority: P1) 🎯 MVP

**Goal**: Add `if (response.status === 404) return null/[]` before `!response.ok` checks in all GET/read fetch calls so 404 responses produce empty states instead of errors.

**Independent Test**: Navigate to Contacts, Companies, Deals pages. Verify no error toasts appear when secondary API calls return 404. Pages render normally with available data.

### API Layer Updates

- [x] T003 [P] [US1] Add 404 handling to GET operations in `src/api/filesApi.ts` — `getFiles()` return `{ items: [], count: 0 }`, `getFileStatuses()` return `[]`, `getFileProgress()` return `null` on 404. Do NOT modify mutation functions (`uploadFile`, `deleteFile`, `retryFileProcessing`).
- [x] T004 [P] [US1] Update 404 handling in `src/api/promptsApi.ts` — for GET/read functions (fetching prompts list, fetching single prompt), return `[]` or `null` on 404 instead of calling `throwApiError`. Do NOT modify mutation functions (create, update, delete prompt).
- [x] T005 [P] [US1] SKIPPED — `src/api/downloadApi.ts` downloads are user-initiated; 404 should still inform the user that the file was not found (per FR-006).

### Contact Components

- [x] T006 [P] [US1] Add 404 handling in `src/components/contact/ContactDetailPanel.tsx` — for the 3 GET fetch calls (past role plays ~line 301, LinkedIn profile ~line 388, moods ~line 418), add `if (response.status === 404) return null/[]` before the `!response.ok` throw.

### Company Components

- [x] T007 [P] [US1] SKIPPED — `src/components/company/CompanyDetailsPanel.tsx` only has a POST mutation (chat query). Per FR-006, mutations keep showing errors.
- [x] T008 [P] [US1] Add 404 handling in `src/components/company/CompanyMeetingsTab.tsx` — in the meetings fetch (~line 82) and paginated load more (~line 152), return `[]` or empty result on 404 before the `!response.ok` throw.

### Meetings Components

- [x] T009 [P] [US1] Add 404 handling for read operations in `src/components/meetings/SoundBitesCard.tsx` — for sound bites fetch (~line 216), phrases fetch (~line 277), and company sound bites fetch (~line 372), return `[]` on 404. Do NOT modify the create soundbite mutation (~line 167).
- [x] T010 [P] [US1] Add 404 handling in `src/components/meetings/PlaybookAnswersCard.tsx` — in the playbook analysis fetch (~line 190), return empty array on 404 and set `setAnalysisData([])` without setting `setAnalysisError(true)`.

### Files & Prompts Page Components

- [x] T011 [P] [US1] HANDLED BY T003 — `src/components/files/FilesPageView.tsx` catch block won't see 404 errors since filesApi now returns empty on 404 at the API layer.
- [x] T012 [P] [US1] HANDLED BY T004 — `src/components/prompts/PromptsPageView.tsx` catch block won't see 404 errors since promptsApi now returns empty on 404 at the API layer.

### Dashboard & Services

- [x] T013 [P] [US1] Add 404 handling for the stock graph fetch in `src/pages/Dashboard.tsx` (~line 528) — return `null` on 404 instead of throwing. Do NOT modify the existing G010 404 handler (~line 3542).
- [x] T014 [P] [US1] Add 404 handling in `src/services/versionService.ts` (~line 39) — return `null` on 404 instead of throwing error.

**Checkpoint**: All GET/read fetch calls now return null/[] on 404 instead of throwing. No error toasts appear for 404 responses. Pages render normally.

---

## Phase 3: User Story 2 - Preserve Cached Data on 404 (Priority: P2)

**Goal**: Ensure that when a GET returns 404 and cached data exists (in IndexedDB or component state), the cached data remains visible. Do not clear cache on 404.

**Independent Test**: Load a page with data, then simulate a 404 on refresh. Previously displayed data should remain visible.

- [x] T015 [US2] Review and verify `src/components/contact/hooks/useContactCardData.ts` — confirm that the existing error handling (lines 142-167) preserves cached data when a 404 occurs. The pattern `if (!data && !isCacheHit) { setError(errorMsg); }` should correctly suppress errors when cache exists.
- [x] T016 [US2] Review and verify `src/components/meetings/hooks/useMeetingCache.ts` — cache already preserved on error (prev.data pattern). No changes needed. — ensure 404 responses do not clear meeting cache from IndexedDB. If the hook clears cache on any error, add a 404 exception to preserve cached data.
- [x] T017 [US2] Verify `src/components/deal/hooks/useDealCache.ts` — confirm the existing 404 handler (line 345, cache clearing for deleted deals) is correct and intentional. This is a special case where 404 means "deal deleted" and cache SHOULD be cleared. No changes expected.

**Checkpoint**: Cached data persists through 404 responses. Only intentional cache-clearing (deleted deals) still works.

---

## Phase 4: User Story 3 - Distinguish Real Errors from 404s (Priority: P3)

**Goal**: Verify that genuine errors (500, network failures, timeouts) still produce appropriate error feedback. Only 404s are silenced.

**Independent Test**: Simulate a 500 error on an API call and verify error toast appears. Simulate a 404 on the same endpoint and verify no error UI.

- [x] T018 [US3] Verify mutation endpoints still show 404 errors — check that `src/api/filesApi.ts` (uploadFile, deleteFile), `src/api/chatApi.ts` (createSession, deleteSession), `src/components/deal/DealView.tsx` (create contact), and `src/components/meetings/SoundBitesCard.tsx` (create soundbite ~line 167) still throw/show errors on 404 for mutations.
- [x] T019 [US3] Verify 5xx error handling is unaffected — spot-check 3-5 modified files to confirm that 500-level responses still trigger error toasts/states. The `!response.ok` check after the 404 early return should still catch 5xx errors.
- [x] T020 [US3] Verify network failure handling is unaffected — confirm that catch blocks in modified files still handle network errors (fetch throws TypeError on network failure) and show appropriate error feedback.

**Checkpoint**: 404s silenced for reads, mutations still report 404s, 5xx and network errors still produce error UI.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final validation across all modified files.

- [x] T021 Run `npx tsc --noEmit` to verify no TypeScript errors introduced across all modified files.
- [x] T022 Run `npm run build` to verify production build succeeds with all changes.
- [ ] T023 Manual smoke test: Navigate to Contacts, Companies, Deals, Meetings, Files, and Prompts pages. Verify no error toasts appear for 404 responses. Verify data pages render normally.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: No dependencies — verification only
- **User Story 1 (Phase 2)**: Depends on Phase 1 verification. All T003–T014 tasks are parallelizable ([P]) since they modify different files.
- **User Story 2 (Phase 3)**: Depends on Phase 2 completion (404 handling must be in place before verifying cache behavior)
- **User Story 3 (Phase 4)**: Depends on Phase 2 completion (need to verify error behavior after 404 silencing is added)
- **Polish (Phase 5)**: Depends on all phases complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies on other stories. Can be delivered as MVP.
- **User Story 2 (P2)**: Depends on US1 being complete (404 handling must exist before cache preservation can be verified)
- **User Story 3 (P3)**: Depends on US1 being complete (need to verify error behavior after changes)

### Parallel Opportunities

All 12 implementation tasks in Phase 2 (T003–T014) can run in parallel since they modify different files with no interdependencies.

```bash
# Launch all US1 tasks in parallel:
T003: src/api/filesApi.ts
T004: src/api/promptsApi.ts
T005: src/api/downloadApi.ts
T006: src/components/contact/ContactDetailPanel.tsx
T007: src/components/company/CompanyDetailsPanel.tsx
T008: src/components/company/CompanyMeetingsTab.tsx
T009: src/components/meetings/SoundBitesCard.tsx
T010: src/components/meetings/PlaybookAnswersCard.tsx
T011: src/components/files/FilesPageView.tsx
T012: src/components/prompts/PromptsPageView.tsx
T013: src/pages/Dashboard.tsx
T014: src/services/versionService.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Verify existing handlers (T001–T002)
2. Complete Phase 2: Add 404 handling to all GET/read calls (T003–T014) — all parallelizable
3. **STOP and VALIDATE**: Test pages, verify no error toasts on 404
4. Deploy if ready — this alone solves the core problem

### Incremental Delivery

1. Phase 1 → Verification baseline
2. Phase 2 (US1) → Silent 404s on all pages (MVP!)
3. Phase 3 (US2) → Cache preservation confirmed
4. Phase 4 (US3) → Error integrity verified
5. Phase 5 → Build validation + smoke test

---

## Notes

- All Phase 2 tasks modify different files — maximum parallelism possible
- Existing special-case 404 logic (G010, deal cache clearing) is explicitly preserved
- Mutation endpoints are explicitly excluded from 404 silencing
- No new files or abstractions introduced — minimal footprint change
