# Feature Specification: Fix Home Page Account Navigation Loading

**Feature Branch**: `001-fix-account-nav-load`
**Created**: 2026-03-30
**Status**: Draft
**Input**: User description: "Bug fix: On the home page (Vivi home), clicking an account in the Accounts section navigates to the company page but nothing loads — no skeleton and no data. It should behave identically to selecting a company from the list: show the loading skeleton while data fetches, then display the company page content."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Navigate to Company Page from Home Accounts (Priority: P1)

A user on the Vivi home page sees their recent accounts (e.g. Samsung Electronics, Brite, saleslife) in the Accounts panel. When they click one, they are taken to that company's page where the loading skeleton appears immediately, data fetches in the background, and the full company view renders once loaded — identical to clicking a company from the company list.

**Why this priority**: This is the core bug. The company page currently shows blank/empty when navigated from the home page. Users expect immediate feedback (skeleton) and loaded data.

**Independent Test**: Click any account on the Vivi home page. The company page must show the loading skeleton, then fully load with company data — matching the behavior of clicking from the company list sidebar.

**Acceptance Scenarios**:

1. **Given** the user is on the Vivi home page, **When** they click an account in the Accounts section, **Then** the app navigates to the company page AND the loading skeleton is immediately displayed.
2. **Given** the company page is loading after clicking from home, **When** data finishes fetching, **Then** the full company content renders (same as loading from the company list).
3. **Given** the user clicks a company from the company list (existing working flow), **When** the page loads, **Then** the behavior is unchanged — no regression introduced.

---

### Edge Cases

- If the account has no associated company data, the error state should be handled gracefully (same as when navigating from the list).
- If the user clicks back and re-clicks the same account, the skeleton must appear again and data must re-fetch.
- Navigation from both entry points (home Accounts panel and company list) must result in identical loading behavior.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Clicking an account on the Vivi home page MUST trigger the same data-loading sequence as clicking a company from the company list.
- **FR-002**: The loading skeleton MUST be displayed immediately upon navigating from the home page account click — no blank/empty state.
- **FR-003**: Company data MUST be fetched and rendered after the skeleton, identical to the company list navigation flow.
- **FR-004**: The existing company list navigation behavior MUST NOT be changed or regressed.
- **FR-005**: If the same company is already loaded and the user re-navigates to it from home, the skeleton MUST still appear and data MUST re-fetch (no stale state).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of account clicks from the Vivi home page result in the loading skeleton appearing before data loads.
- **SC-002**: Company data fully loads after clicking from the home page in the same time as clicking from the company list.
- **SC-003**: Zero regression in the existing company list click-to-load flow.
- **SC-004**: The blank/empty company page state after home navigation is eliminated entirely.

## Assumptions

- The home page Accounts panel navigates using the same URL pattern (`/a/{companyId}`) as the company list.
- The company list flow works correctly and is the reference implementation for the desired behavior.
- The root cause is that navigation from the home page does not trigger the data-fetch and state-clear sequence that the company list click handler performs.
- No new UI components are needed — only the navigation trigger logic needs to align between the two entry points.
