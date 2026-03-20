# Tasks: Fix Enrich Error Messages by Status Code

**Input**: Design documents from `/specs/001-fix-enrich-error/`
**Prerequisites**: plan.md (required), spec.md (required), research.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: User Story 1 - Correct Error Message for Missing Account Data (Priority: P1)

**Goal**: Change the HTTP 404 / G010 error toast from "Invalid LinkedIn URL or Email" to "No Data Found" / "No data found for this account."

**Independent Test**: Trigger an enrich call for a contact that returns a 404 response and verify the toast reads "No data found for this account."

### Implementation for User Story 1

- [x] T001 [US1] Update G010 (404) error handler toast title from "Invalid LinkedIn URL or Email" to "No Data Found" in src/pages/Dashboard.tsx (within the `if (response.status === 404)` block of `fetchContactData`)
- [x] T002 [US1] Update G010 (404) error handler toast description from "The LinkedIn URL or email for this contact appears to be incorrect. Please update the contact's profile information." to "No data found for this account." in src/pages/Dashboard.tsx (same block as T001)

**Checkpoint**: 404/G010 errors now display "No Data Found" / "No data found for this account." toast instead of the misleading LinkedIn URL message.

---

## Phase 2: User Story 2 - Preserve Existing Error Message for Invalid LinkedIn URL (Priority: P1)

**Goal**: Verify that the HTTP 400 / G009 error handler toast message remains unchanged at "Invalid LinkedIn URL or Email."

**Independent Test**: Trigger an enrich call that returns a 400 response with error code G009 and verify the toast still reads "Invalid LinkedIn URL or Email."

### Verification for User Story 2

- [x] T003 [US2] Verify G009 (400) error handler toast title remains "Invalid LinkedIn URL or Email" in src/pages/Dashboard.tsx (within the `if (response.status === 400)` block of `fetchContactData`) — no code changes needed, confirm no accidental modification

**Checkpoint**: 400/G009 errors continue to display the existing "Invalid LinkedIn URL or Email" message unchanged.

---

## Phase 3: Polish & Cross-Cutting Concerns

**Purpose**: Validate no regressions introduced

- [x] T004 Run TypeScript type check (`npx tsc --noEmit`) to ensure no type errors introduced
- [x] T005 Run production build (`npm run build`) to ensure build succeeds

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)**: No dependencies — can start immediately
- **Phase 2 (US2)**: Runs after Phase 1 to verify no accidental changes to 400 handler
- **Phase 3 (Polish)**: Runs after all implementation is complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies — single file edit in Dashboard.tsx
- **User Story 2 (P1)**: Verification only — depends on US1 being complete to confirm no side effects

### Within User Story 1

- T001 and T002 modify the same code block — execute sequentially (T001 → T002)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001 + T002: Update the 404/G010 toast message strings
2. **STOP and VALIDATE**: Verify the change in Dashboard.tsx
3. Complete T003: Confirm 400/G009 handler is untouched
4. Complete T004 + T005: Type check and build

### Scope

- **Total tasks**: 5
- **US1 tasks**: 2 (implementation)
- **US2 tasks**: 1 (verification only)
- **Polish tasks**: 2 (type check + build)
- **Parallel opportunities**: T004 and T005 can run in parallel
- **Files modified**: 1 (src/pages/Dashboard.tsx)

---

## Notes

- T001 and T002 are separated for clarity but modify adjacent lines in the same toast call — they can be done as a single edit
- T003 is a verification task, not an implementation task — no code changes expected
- This is a minimal, low-risk change with no architectural impact
