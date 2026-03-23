# Tasks: Fix WebSocket WebhookUpdate CRM Events Not Triggering UI Refresh

**Input**: Design documents from `/specs/001-fix-websocket-refresh/`
**Prerequisites**: plan.md (required), spec.md (required), research.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story. This is a minimal bug fix — all changes are in a single file (`src/pages/Dashboard.tsx`).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: User Story 1 - Real-time Contact List Refresh on Contacts View (Priority: P1) MVP

**Goal**: Fix the WebhookUpdate handler so CRM contact events trigger `fetchContacts()` when `selectedMenu === "contacts"`.

**Independent Test**: Navigate to `/c/`, create a contact in HubSpot, verify the contact list updates automatically within 2 seconds.

### Implementation for User Story 1

- [x] T001 [US1] Add `|| currentMenu === "contacts"` to the `case "contact"` conditional in the WebhookUpdate handler in `src/pages/Dashboard.tsx` (line ~6739)

**Checkpoint**: CRM contact events (created/updated/deleted) now trigger a refresh when viewing the "contacts" menu via `/c/` route.

---

## Phase 2: User Story 2 - Existing Customers View Refresh Preserved (Priority: P2)

**Goal**: Verify that the existing `"customers"` menu check is preserved and not broken by the T001 change.

**Independent Test**: Navigate to the Customers view, trigger a CRM contact event, verify the list still refreshes as before.

### Implementation for User Story 2

- [x] T002 [US2] Verify the `case "contact"` conditional in `src/pages/Dashboard.tsx` still includes `currentMenu === "customers"` (no-op — already preserved by T001's `||` addition)

**Checkpoint**: Existing "customers" view refresh behavior is unchanged.

---

## Phase 3: User Story 3 - Activity-Driven Refresh on Contacts View (Priority: P2)

**Goal**: Fix the WebhookUpdate handler so CRM activity events trigger `fetchContacts()` when `selectedMenu === "contacts"`.

**Independent Test**: Navigate to `/c/`, trigger a CRM activity event, verify the contact list refreshes.

### Implementation for User Story 3

- [x] T003 [US3] Add `|| currentMenu === "contacts"` to the `case "activity"` conditional in the WebhookUpdate handler in `src/pages/Dashboard.tsx` (line ~6758)

**Checkpoint**: CRM activity events now trigger a contact refresh when viewing the "contacts" menu. Existing "customers" activity refresh is preserved.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Verification and build validation

- [x] T004 Run `npx tsc --noEmit` to verify no type errors introduced in `src/pages/Dashboard.tsx`
- [x] T005 Run `npm run build` to verify production build succeeds

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)**: No dependencies — can start immediately
- **Phase 2 (US2)**: Depends on Phase 1 (T001 must be complete to verify)
- **Phase 3 (US3)**: No dependency on Phase 1 or 2 — same file but different switch case
- **Phase 4 (Polish)**: Depends on Phase 1 and Phase 3 completion

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies — core fix
- **User Story 2 (P2)**: Depends on US1 (verification only)
- **User Story 3 (P2)**: Independent of US1 — different switch case in same handler

### Parallel Opportunities

- T001 and T003 modify different `case` blocks in the same `useEffect` but are in the same file — execute sequentially to avoid conflicts
- T004 and T005 can run in parallel after T001 + T003 are complete

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001: Fix the `case "contact"` conditional
2. **STOP and VALIDATE**: Test contact refresh on `/c/` route
3. If working, proceed to T003 for activity events

### Full Fix (Recommended)

1. T001: Fix `case "contact"` conditional → adds `"contacts"` menu check
2. T002: Verify `"customers"` check preserved (visual inspection)
3. T003: Fix `case "activity"` conditional → adds `"contacts"` menu check
4. T004 + T005: Type check and build validation
5. Manual test: Navigate to `/c/`, trigger CRM events, verify real-time refresh

---

## Notes

- Total tasks: 5
- Tasks per user story: US1 = 1, US2 = 1 (verification), US3 = 1
- All implementation changes are in a single file: `src/pages/Dashboard.tsx`
- No new files, no new dependencies, no data model changes
- The fix is two additional `||` conditions in existing `if` statements
