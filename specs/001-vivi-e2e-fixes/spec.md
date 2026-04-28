# Feature Specification: Vivi E2E Bug Fixes (BUG-V-001 through BUG-V-007)

**Feature Branch**: `001-vivi-e2e-fixes`
**Created**: 2026-04-28
**Status**: Draft
**Jira Tickets**: KAN-2712, KAN-2713, KAN-2714, KAN-2715, KAN-2716, KAN-2717, KAN-2718

## Overview

Fix 7 bugs surfaced during Playwright E2E testing of the Vivi AI assistant page. Four are test-locator issues (app is correct; selectors need fixing). Three are potential real-app issues requiring investigation. All fixes land in one branch (`001-vivi-bug-fixes`).

**Roles under test**: SDR (`savitha@saleslife.ai`), Admin (`admin@saleslife.ai`), Customer Admin (`customeradmin@saleslife.ai`)

---

## User Scenarios & Testing

### User Story 1 - Chat History Date Label Locator (BUG-V-001) (Priority: P1)

A QA engineer running the E2E suite should be able to assert that the chat history date group label ("Previous 7 Days", "Today", etc.) is visible without the assertion failing because the locator also matches session buttons with the same text.

**Why this priority**: Blocks all chat-history tests across all three roles; test reliability is foundational.

**Independent Test**: Navigate to `/vivi`, assert `[data-testid="chat-date-group"]` containing "Previous 7 Days" is visible regardless of session button titles.

**Acceptance Scenarios**:

1. **Given** the Vivi page is open with sessions grouped under "Previous 7 Days", **When** the test queries `[data-testid="chat-date-group"]` with text "Previous 7 Days", **Then** exactly one element is found and the assertion passes.
2. **Given** a session is titled "Previous 7 Days" (same as the date label), **When** the test uses the scoped testid locator, **Then** strict mode does not fail.

---

### User Story 2 - Files Panel Toggle and Search (BUG-V-002) (Priority: P1)

A QA engineer should be able to open the Vivi Files panel and assert the search input is present without failing because the panel was not yet open or the toggle locator was ambiguous.

**Why this priority**: Blocks all files-panel tests across all three roles.

**Independent Test**: Click `[data-testid="files-panel-toggle"]`, then assert `placeholder="Search files..."` is visible.

**Acceptance Scenarios**:

1. **Given** the Vivi page is open with Files panel closed (default), **When** the test clicks `[data-testid="files-panel-toggle"]`, **Then** the panel opens and the search input becomes visible.
2. **Given** the toggle button exists, **When** queried by `data-testid="files-panel-toggle"`, **Then** exactly one element is found (strict mode safe).

---

### User Story 3 - Customer Admin Sidebar Clarity (BUG-V-003) (Priority: P2)

Product and QA need clarity on whether Customer Admin missing CRM sidebar items (Companies, Contacts, Deals, Meetings) is by design or a backend configuration error.

**Why this priority**: Determines whether tests should assert or skip CRM nav for Customer Admin.

**Independent Test**: Code review of `Sidebar.tsx` confirms no frontend role-filtering; the test then skips CRM nav assertions for Customer Admin with a descriptive message.

**Acceptance Scenarios**:

1. **Given** the `Sidebar.tsx` component is reviewed, **When** the rendering logic is inspected, **Then** no frontend code filters CRM items by role (filtering is purely from the `menuGroups` API response).
2. **Given** the sidebar E2E test for Customer Admin, **When** CRM items are absent from the API response, **Then** the test skips CRM navigation assertions instead of failing.

---

### User Story 4 - Prompt Chip Click Reliability (BUG-V-004) (Priority: P1)

A QA engineer should be able to click a specific prompt chip button ("Territory Buying Signals") without the locator matching chat history sessions in the sidebar.

**Why this priority**: Blocks prompt interaction tests for Admin and Customer Admin.

**Independent Test**: Click `[data-testid="prompt-chip"]:has-text("Territory Buying Signals")` and confirm exactly the chip button is targeted.

**Acceptance Scenarios**:

1. **Given** the Vivi home is displayed and the user has prior sessions named "Territory Buying Signals", **When** the test clicks `[data-testid="prompt-chip"]:has-text("Territory Buying Signals")`, **Then** exactly the chip button is targeted and the prompt is submitted.

---

### User Story 5 - CRM Card Row Assertions (BUG-V-005) (Priority: P1)

A QA engineer should be able to assert that People, Accounts, and Deals panels on the Vivi home page display data rows using correct, scoped DOM locators.

**Why this priority**: Blocks all dashboard card data verification tests.

**Independent Test**: Use `[data-testid="crm-panel-people"] [data-testid="crm-row"]` to count rows and assert at least one is visible.

**Acceptance Scenarios**:

1. **Given** the Vivi home with loaded CRM data, **When** queried with `[data-testid="crm-panel-accounts"] [data-testid="crm-row"]`, **Then** the correct rows are found inside the Accounts panel.
2. **Given** the Vivi home with loaded CRM data, **When** queried with `[data-testid="crm-panel-people"] [data-testid="crm-row"]`, **Then** the correct rows are found inside the People panel.

---

### User Story 6 - People Card Row Navigation for SDR (BUG-V-006) (Priority: P2)

A QA engineer testing the SDR role should verify People card click-to-navigate behaviour, gracefully handling the case where no contacts with active meetings are shown.

**Why this priority**: Potential real navigation bug; impacts SDR usability.

**Independent Test**: Log in as SDR, check if People panel has rows; if yes click and assert URL changes to `/c/`; if empty, skip with an informational note.

**Acceptance Scenarios**:

1. **Given** SDR is logged in and People panel has rows, **When** a row is clicked, **Then** the URL changes to `/c/{contactId}`.
2. **Given** SDR has no contacts with active meetings, **When** the People panel is empty, **Then** the test skips the click assertion rather than timing out.

---

### User Story 7 - Customer Admin Files Panel Grace (BUG-V-007) (Priority: P2)

A QA engineer testing Customer Admin should be able to assert the Files panel state without timing out, whether or not the Files API returns data for that role.

**Why this priority**: 60-second timeout wastes CI time and masks the actual permissions question.

**Independent Test**: Click files toggle, then assert either file rows OR `[data-testid="files-error-state"]` is visible within normal timeout.

**Acceptance Scenarios**:

1. **Given** Customer Admin opens the Files panel and the API returns empty/error, **Then** `[data-testid="files-error-state"]` is visible and the test completes within 15 seconds.
2. **Given** Customer Admin has no chat sessions, **When** the session list is empty, **Then** the test asserts the empty state message rather than timing out.

---

### Edge Cases

- What if a chat session title is identical to a date group label ("Previous 7 Days")?
- What if the Vivi page takes longer to load for Customer Admin due to role-based API differences?
- What if SDR has zero contacts with active meeting times (People panel is empty)?
- What if Files API returns 403 vs empty list vs network error for Customer Admin?

---

## Requirements

### Functional Requirements

- **FR-001**: `ChatHistorySidebar.tsx` MUST add `data-testid="chat-date-group"` to each date group label `<div>`.
- **FR-002**: `AskVivi.tsx` MUST add `data-testid="files-panel-toggle"` to the Files panel toggle button (both home view and chat view occurrences).
- **FR-003**: `AskVivi.tsx` MUST add `data-testid="prompt-chip"` to each of the 3 hardcoded prompt chip buttons.
- **FR-004**: `CrmPanel.tsx` MUST add `data-testid="crm-panel-{type}"` to the root container and `data-testid="crm-row"` to each row element.
- **FR-005**: `FilesSidebar.tsx` MUST add `data-testid="files-error-state"` to the error/empty-state UI block.
- **FR-006**: `tests/e2e/specs/auth.setup.ts` MUST be created for all three roles using localStorage storage state.
- **FR-007**: `tests/e2e/specs/vivi.spec.ts` MUST be created covering all 7 bug scenarios with correct `data-testid` locators.
- **FR-008**: The People card navigation test (BUG-V-006) MUST conditionally skip the click assertion when no rows are present.
- **FR-009**: The Customer Admin Files panel test (BUG-V-007) MUST assert either a loaded list OR `[data-testid="files-error-state"]` — never wait the full timeout.
- **FR-010**: The Customer Admin sidebar test (BUG-V-003) MUST skip CRM nav assertions when menu items are absent, with a descriptive skip message.

### Key Entities

- **ChatHistorySidebar**: Renders date group labels (div) and session buttons — needs `data-testid` on labels.
- **FilesSidebar**: Renders files list and error/empty state — needs `data-testid` on error container.
- **AskVivi**: Houses Files panel toggle and prompt chips — needs `data-testid` on both.
- **CrmPanel**: Renders People/Accounts/Deals rows — needs `data-testid` on panel container and rows.
- **E2E Spec Files**: `auth.setup.ts` + `vivi.spec.ts` under `tests/e2e/specs/`.

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: All 7 bug scenarios in `vivi.spec.ts` pass for all applicable roles without flakiness.
- **SC-002**: No E2E test takes longer than 30 seconds (down from 60-second timeouts on BUG-V-007).
- **SC-003**: Zero strict-mode locator violations across all Vivi tests (BUG-V-001, BUG-V-002, BUG-V-004).
- **SC-004**: Customer Admin sidebar investigation is documented and the test suite skips (not fails) CRM nav assertions.
- **SC-005**: All `data-testid` attributes added to production components do not alter visual appearance or behaviour.

---

## Assumptions

- `showFilesSidebar` defaults to `false` in `AskVivi.tsx` — confirmed from source code.
- Customer Admin missing CRM sidebar items is a backend/permissions decision — `Sidebar.tsx` has no frontend role-filtering; confirmed by code review.
- The CrmPanel for SDR may show an empty People panel if no contacts have active `meeting_times` — by design via `hasActiveMeetingTime` filter.
- The Files API may return an error or empty response for Customer Admin — to be confirmed by backend team; the UI must handle this gracefully.
