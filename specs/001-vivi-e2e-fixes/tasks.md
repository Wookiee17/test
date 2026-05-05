# Tasks: Vivi E2E Bug Fixes (BUG-V-001 through BUG-V-007)

**Input**: Design documents from `/specs/001-vivi-e2e-fixes/`
**Branch**: `001-vivi-bug-fixes` (implementation on this branch)
**Jira**: KAN-2712 through KAN-2718

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US7)

---

## Phase 1: Setup

**Purpose**: Confirm test infrastructure and create E2E specs directory

- [ ] T001 Create `tests/e2e/specs/` directory (it does not exist yet)
- [ ] T002 Verify Playwright config at `playwright.config.ts` points to `./tests/e2e/specs` — no change needed, already configured

---

## Phase 2: Foundational

**Purpose**: Auth setup file — required before any role-specific test can run

- [ ] T003 Create `tests/e2e/specs/auth.setup.ts` — configure Playwright `storageState` for SDR (`tests/e2e/.auth/user.json`), Admin (`tests/e2e/.auth/admin.json`), Customer Admin (`tests/e2e/.auth/customer-admin.json`) using `test.use({ storageState })` pattern

**Checkpoint**: Auth setup complete — all role-based tests can now run

---

## Phase 3: US1 — Chat History Date Label (BUG-V-001) (Priority: P1) 🎯

**Goal**: Add `data-testid="chat-date-group"` to date group label divs so tests can distinguish them from session buttons.

**Independent Test**: Navigate to `/vivi` (as any role with chat history), query `[data-testid="chat-date-group"]` with text "Previous 7 Days" — exactly one match, no strict-mode error.

- [ ] T004 [US1] In `src/components/askVivi/ChatHistorySidebar.tsx` line 149, add `data-testid="chat-date-group"` to the date group label `<div className="px-4 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">`
- [ ] T005 [US1] In `tests/e2e/specs/vivi.spec.ts`, add test "BUG-V-001: chat history date label is visible" for all 3 roles using `page.locator('[data-testid="chat-date-group"]').filter({ hasText: /Today|Yesterday|Previous 7 Days|Older/ }).first()` — assert `toBeVisible()`

---

## Phase 4: US2 — Files Panel Toggle + Search (BUG-V-002) (Priority: P1) 🎯

**Goal**: Add `data-testid="files-panel-toggle"` to the Files panel toggle button (both home and chat views) so tests can click it without a strict-mode violation; test then asserts search input appears.

**Independent Test**: Navigate to `/vivi`, click `[data-testid="files-panel-toggle"]`, assert `input[placeholder="Search files..."]` is visible.

- [ ] T006 [US2] In `src/components/askVivi/AskVivi.tsx` line 1507, add `data-testid="files-panel-toggle"` to the Files toggle button (home view — `onClick={() => setShowFilesSidebar(!showFilesSidebar)}`)
- [ ] T007 [US2] In `src/components/askVivi/AskVivi.tsx` line 1726, add `data-testid="files-panel-toggle"` to the second Files toggle button (chat view — same handler) — use same testid so both views share it
- [ ] T008 [US2] In `tests/e2e/specs/vivi.spec.ts`, add test "BUG-V-002: files panel opens and shows search input" for all 3 roles — click `[data-testid="files-panel-toggle"]` (first match), then assert `page.getByPlaceholder('Search files...')` is visible

---

## Phase 5: US3 — Customer Admin Sidebar (BUG-V-003) (Priority: P2)

**Goal**: Confirm no frontend role-filtering in Sidebar.tsx (already confirmed via code review), then add a skipped test for Customer Admin CRM nav.

**Independent Test**: Code review shows `Sidebar.tsx` renders from `menuGroups` prop only — no client-side role filter. Test for Customer Admin skips CRM nav assertions with a descriptive message.

- [ ] T009 [US3] In `tests/e2e/specs/vivi.spec.ts`, add test "BUG-V-003: sidebar nav (SDR and Admin have CRM items)" — for SDR and Admin assert sidebar contains "Companies" link; for Customer Admin use `test.skip(true, 'Customer Admin CRM sidebar items are controlled by backend permissions — confirmed not a frontend bug')` inside the Customer Admin block

---

## Phase 6: US4 — Prompt Chip Click (BUG-V-004) (Priority: P1) 🎯

**Goal**: Add `data-testid="prompt-chip"` to the 3 hardcoded prompt chip buttons so tests can target chips without matching history sessions.

**Independent Test**: Navigate to `/vivi` home, click `[data-testid="prompt-chip"]:has-text("Territory Buying Signals")` — one element found, strict mode safe.

- [ ] T010 [US4] In `src/components/askVivi/AskVivi.tsx` line 1546, add `data-testid="prompt-chip"` to the "Territory Buying Signals" chip button
- [ ] T011 [US4] In `src/components/askVivi/AskVivi.tsx` line 1553, add `data-testid="prompt-chip"` to the "Top & Focus Account Validation" chip button
- [ ] T012 [US4] In `src/components/askVivi/AskVivi.tsx` line 1560, add `data-testid="prompt-chip"` to the "Investor Network Mapping" chip button
- [ ] T013 [US4] In `tests/e2e/specs/vivi.spec.ts`, add test "BUG-V-004: prompt chip click is targeted correctly" for Admin — use `page.locator('[data-testid="prompt-chip"]').filter({ hasText: 'Territory Buying Signals' })` — assert `count()` is 1 before clicking

---

## Phase 7: US5 — CRM Panel Row Assertions (BUG-V-005) (Priority: P1) 🎯

**Goal**: Add `data-testid="crm-panel-{type}"` to CrmPanel root and `data-testid="crm-row"` to each row so tests use scoped, direct locators.

**Independent Test**: Navigate to `/vivi` home (as Admin with data), assert `[data-testid="crm-panel-accounts"] [data-testid="crm-row"]` count > 0.

- [ ] T014 [US5] In `src/components/askVivi/home/CrmPanel.tsx` line 33, add `data-testid="crm-row"` to the `CrmRow` root `<div>` element (the `div` with `onClick` prop)
- [ ] T015 [US5] In `src/components/askVivi/home/CrmPanel.tsx` line 139, add `data-testid={`crm-panel-${type}`}` to the root `<div className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto scrollbar-none">` element
- [ ] T016 [US5] In `tests/e2e/specs/vivi.spec.ts`, add test "BUG-V-005: CRM card rows are found via scoped locators" for Admin — assert `[data-testid="crm-panel-accounts"] [data-testid="crm-row"]` is visible (use `first()` to avoid strict mode); repeat for `crm-panel-people` and `crm-panel-deals`

---

## Phase 8: US6 — People Card Navigation for SDR (BUG-V-006) (Priority: P2)

**Goal**: Test conditionally skips click assertion if People panel has no rows (SDR may have no contacts with active meetings). Verify the click handler is correct in code.

**Independent Test**: Log in as SDR, navigate to `/vivi` home, check `[data-testid="crm-panel-people"] [data-testid="crm-row"]` count; if > 0, click first row and assert URL changes to `/c/`.

- [ ] T017 [US6] Verify `src/components/askVivi/home/CrmPanel.tsx` — confirm `onClick` handler for people rows calls `navigate('/c/' + record.id)` correctly — no code change needed, confirm by reading lines 144-153
- [ ] T018 [US6] In `tests/e2e/specs/vivi.spec.ts`, add test "BUG-V-006: people card row click navigates (SDR)" — check `const rowCount = await page.locator('[data-testid="crm-panel-people"] [data-testid="crm-row"]').count()`; if `rowCount === 0` use `test.skip(true, 'SDR has no contacts with active meeting times — empty panel by design')` else click first row and assert URL includes `/c/`

---

## Phase 9: US7 — Customer Admin Files Panel Grace (BUG-V-007) (Priority: P2)

**Goal**: Add `data-testid="files-error-state"` to FilesSidebar error and empty states so tests can assert either state without timing out.

**Independent Test**: Log in as Customer Admin, open Files panel, assert either `[data-testid="files-error-state"]` OR at least one file row is visible within 10 seconds.

- [ ] T019 [US7] In `src/components/askVivi/FilesSidebar.tsx` line 367, add `data-testid="files-error-state"` to the error state `<div className="p-4 text-center text-sm text-destructive">{error}</div>`
- [ ] T020 [US7] In `src/components/askVivi/FilesSidebar.tsx` lines 397-405, add `data-testid="files-error-state"` to the empty state outer `<div className="flex flex-col items-center justify-center py-8 px-4 text-center">` element
- [ ] T021 [US7] In `tests/e2e/specs/vivi.spec.ts`, add test "BUG-V-007: Customer Admin files panel resolves without timeout" — click `[data-testid="files-panel-toggle"]`, then `await expect(page.locator('[data-testid="files-error-state"], [data-testid="crm-row"]').first()).toBeVisible({ timeout: 15000 })` — also add test for empty session list asserting "No chat history yet" text is visible when sessions are absent

---

## Phase 10: Polish & Validation

**Purpose**: Type-check, lint, and commit

- [ ] T022 Run `npx tsc --noEmit` and fix any TypeScript errors introduced by the `data-testid` additions
- [ ] T023 Verify `data-testid` attributes do not alter any visual layout or component behaviour (no CSS side effects)
- [ ] T024 Commit all changes on `001-vivi-bug-fixes` branch with message `[subir] fix vivi e2e: add data-testids and correct playwright locators (BUG-V-001 to V-007)`
- [ ] T025 Update all 7 Jira tickets (KAN-2712 to KAN-2718) with fix comments via REST API

---

## Dependencies

```
T001 → T002 → T003 (auth setup)
T003 → T005 (US1 test needs auth + T004)
T004 → T005
T003 → T008 (US2 test needs T006, T007)
T006, T007 → T008
T003 → T009 (US3 test — no component change)
T010, T011, T012 → T013 (US4 test needs chips testids)
T014, T015 → T016 (US5 test needs CrmPanel testids)
T017 → T018 (US6 confirm code then write test)
T019, T020 → T021 (US7 test needs FilesSidebar testids)
T004–T021 → T022 (tsc after all changes)
T022 → T023 → T024 → T025
```

## Parallel Opportunities

Tasks T004–T020 can be implemented in parallel across files since they touch independent components:
- T004 (`ChatHistorySidebar.tsx`) ‖ T006+T007+T010–T012 (`AskVivi.tsx`) ‖ T014+T015 (`CrmPanel.tsx`) ‖ T019+T020 (`FilesSidebar.tsx`)
- Tests T005, T008, T009, T013, T016, T018, T021 can be written in parallel once their respective testids are added

## Implementation Strategy

**MVP**: Complete T001–T008 (setup + US1 + US2) — resolves the highest-impact test failures affecting all 3 roles.
**Full**: Complete T001–T025 for all 7 bugs.
**Total tasks**: 25
