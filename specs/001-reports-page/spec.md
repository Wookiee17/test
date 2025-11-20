# Feature Specification: Reports Page

**Feature Branch**: `001-reports-page`  
**Created**: 2025-11-07  
**Status**: Draft  
**Input**: User description: "Build a theme-matched Reports page at /reports, navigable from sidebar, rendering cards with charts/graphs from APIs, using BASE_URL and authToken from localStorage, with daily/weekly/monthly/custom ranges. Only render cards enabled by card API /2EAE28A9; skip hidden cards and avoid calling their APIs."

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - View Reports Overview (Priority: P1)

As a user, I want to open a Reports page at `/reports` from the sidebar and see only the reports that are enabled for me so that I get relevant analytics without clutter.

**Why this priority**: Core navigation and visibility rules define the baseline UX for reporting.

**Independent Test**: From any authenticated state, navigate to `/reports`; verify only enabled cards render and hidden ones do not call their APIs.

**Acceptance Scenarios**:

1. **Given** I am authenticated and click the Reports item in the sidebar, **When** the page loads, **Then** the URL becomes `/reports` and the Reports page content is visible.
2. **Given** card configuration from `/2EAE28A9` hides a card, **When** the page loads, **Then** that card is not shown and its data API is not requested.

---

### User Story 2 - Filter by Date Range (Priority: P1)

As a user, I want to switch the time range (daily, weekly, monthly) or choose a custom date range so that charts reflect the period I care about.

**Why this priority**: All datasets depend on a date filter for meaningful context.

**Independent Test**: Change range selector; verify queries include `range`, `from`, `to` and charts update accordingly.

**Acceptance Scenarios**:

1. **Given** default range is selected, **When** I choose Weekly, **Then** all visible cards refresh with `range=weekly` and appropriate `from`/`to` values.
2. **Given** I pick a custom start and end date, **When** I apply, **Then** all visible cards refresh with `range=custom` and provided `from`/`to`.

---

### User Story 3 - View Specific Metrics (Priority: P2)

As a user, I want to see KPIs and breakdowns as themed charts/tables so that I can understand performance at a glance.

**Why this priority**: Delivers tangible reporting value (DM counts, per-account, per-title, pipeline stages, org chart coverage, prospecting status).

**Independent Test**: With cards enabled, load the page and verify each chart consumes its corresponding dataset and renders with theme tokens.

**Acceptance Scenarios**:

1. **Given** the card "GetTotalNumberOfDMSent" is enabled, **When** the page loads, **Then** a KPI or trend chart displays values from `/4659CA33`.
2. **Given** the card "GetDMSentPerAccount" is enabled, **When** the page loads, **Then** a ranked list/bar chart shows Account vs Count from `/9F3C21A8`.
3. **Given** the card "GetDMSentByTitle" is enabled, **When** the page loads, **Then** a distribution by title (CLevel/Director/Manager/Other) is rendered from `/7A52E3F9`.
4. **Given** the card "GetContactsPerStage" is enabled, **When** the page loads, **Then** per-user stage counts (Green/Yellow/Red) render from `/8C4D2A17`.
5. **Given** the card "GetAccountsWithOrgChartBuilt" is enabled, **When** the page loads, **Then** the count and list from `/A1B2C3D4` are shown.
6. **Given** the card "GetOrgChartContactsCountPerAccount" is enabled, **When** the page loads, **Then** per-account contact totals from `/B2C3D4E5` are shown.
7. **Given** the card "GetProspectingStatusPerAccount" is enabled, **When** the page loads, **Then** per-account prospecting status from `/C3D4E5F6` is shown.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- Card API `/2EAE28A9` returns no cards or excludes all reporting cards → page shows an empty state with guidance.
- Any data API returns empty `Items` or zeros → charts render "No data" states without errors.
- Invalid custom date (start > end) → validation error; no API calls are made.
- authToken missing/expired → user is redirected to login per app auth flow.
- Timezone boundaries cause off-by-one days in `from`/`to` → [NEEDS CLARIFICATION: Which timezone to use for range bucketing and display?]
- Very large result sets for per-account charts → paginate or truncate with "Top N" and a "View All" link.
- Network/API failure → show themed error state and allow retry per card without collapsing the entire page.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001 Navigation**: The application MUST navigate to `/reports` when the Reports item is clicked in the sidebar and render within the existing three‑pane Teams-style layout.
- **FR-002 Theming**: The Reports page MUST adhere to dark/light themes using approved design tokens only and meet WCAG 2.1 AA contrast in both themes.
- **FR-003 Card Gating**: The Reports page MUST fetch card configuration from `/2EAE28A9` and render only enabled cards; hidden cards MUST NOT trigger their data API calls.
- **FR-004 Date Range Controls**: Users MUST be able to select `daily`, `weekly`, `monthly`, or a custom date range (`from`, `to`). All visible datasets MUST refresh on change.
- **FR-005 Auth & Base URL**: All reporting API requests MUST use the application base URL and include `authToken` read from localStorage (same convention used elsewhere in the app).
- **FR-006 APIs & Parameters**: For visible cards, the system MUST call these endpoints with `range`, `from`, `to`:
  - Total DMs: `/4659CA33`
  - DMs per Account: `/9F3C21A8`
  - DMs by Title: `/7A52E3F9`
  - Contacts per Stage: `/8C4D2A17`
  - Accounts with Org Chart Built: `/A1B2C3D4`
  - Org Chart Contacts per Account: `/B2C3D4E5`
  - Prospecting Status per Account: `/C3D4E5F6`
- **FR-007 Data Presentation**: Charts/tables MUST follow Analytics & Reporting Governance (clear labeling, appropriate encodings, theme colors, accessibility summaries, keyboard support).
- **FR-008 Loading & Errors**: Each card MUST show loading indicators and non-blocking error states with retry actions; errors in one card MUST NOT affect others.
- **FR-009 Empty States**: If a dataset contains no records, the corresponding card MUST display a themed empty state with context text.
- **FR-010 Accessibility**: All interactive filters and charts MUST be operable via keyboard and provide screen-reader-friendly summaries.
- **FR-011 Performance**: Visible datasets MUST load within 2 seconds p95 on a standard network, with background refresh where applicable.
 - **FR-012 Timezone**: Date range computation and chart labels MUST use UTC for `from`/`to` and bucket labeling across all datasets.
 - **FR-013 Account Normalization**: For DMs per Account, normalize domains to known company display names when a mapping exists; otherwise use the API-provided label. Grouping and sorting MUST use the final displayed label.
 - **FR-014 Titles Buckets**: For DMs by Title, use the server-defined fixed buckets `CLevel`, `Director`, `Manager`, `Other`; labels and totals MUST align exactly with API fields.
 - **FR-015 Default Range**: On first load of `/reports`, the default range MUST be Weekly (last 7 days, rolling) computed in UTC.
 - **FR-016 Total DMs Dual Fetch**: If the Total DMs card is enabled, fetch `/4659CA33` with `range/from/to` for the KPI and also fetch without `range` to render a compact trend (e.g., sparkline) using multi-bucket fields; manage loading states to avoid layout shift and ensure failures in one do not block the other.

*Example of marking unclear requirements:*

- **FR-006**: System MUST authenticate users via [NEEDS CLARIFICATION: auth method not specified - email/password, SSO, OAuth?]
- **FR-007**: System MUST retain user data for [NEEDS CLARIFICATION: retention period not specified]

### Key Entities *(include if feature involves data)*

- **ReportCard**: Identifier, title, enabled flag (from `/2EAE28A9`), associated endpoint key, chart type, description.
- **DateRange**: `range` (daily|weekly|monthly|custom), `from` (ISO), `to` (ISO), timezone reference.
 - Note: All date computations and labels use UTC.
 - Default: Weekly (last 7 days) on initial page load.
- **Datasets**:
  - Total DMs: `Range`, `From`, `To`, `Count` or multiple buckets (Yesterday, 7/14/30/90Days)
  - DMs per Account: `Items[{ Account, Count }]`
  - DMs by Title: `CLevel`, `Director`, `Manager`, `Other` (fixed set)
  - Contacts per Stage: `Items[{ UserId, Name, Green, Yellow, Red }]`
  - Accounts with Org Chart Built: `Items[{ CompanyId, LastUpdated }]`
  - Org Chart Contacts per Account: `Items[{ CompanyId, ContactCount }]`
  - Prospecting Status per Account: `Items[{ CompanyId, TotalContacts, ProspectedCount, AllProspected, Contacts[] }]`

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001 Navigation**: From authenticated state, clicking Reports sidebar navigates to `/reports` within 300ms and displays content.
- **SC-002 Data Freshness**: Changing date range updates all visible cards within 2s p95.
- **SC-003 Card Gating**: Hidden cards result in zero API calls for their datasets (verified via network inspection).
- **SC-004 Accessibility**: Charts and filters pass keyboard navigation checks and provide screen-reader summaries; contrast AA in both themes.
- **SC-005 Reliability**: Individual card failures do not prevent other cards from loading; each card exposes retry.
- **SC-006 Theming**: No hard-coded colors detected; all colors derive from theme tokens.

## Assumptions

- BASE_URL and `authToken` are already stored and maintained elsewhere in the app lifecycle.
- Sidebar has a Reports item hookable to `/reports` within existing navigation.
- Charting library supports theme tokens and accessibility features consistent with governance.

## Clarifications

### Session 2025-11-07

- Q: Which timezone should be used for computing `from`/`to` and labeling buckets (UTC vs user’s locale)? → A: UTC
- Q: For DMs per Account, should `Account` values be normalized to company display names if a domain or "Unknown" is returned? → A: Normalize domains to company names when possible; otherwise keep original.
- Q: Are title buckets fixed to `CLevel, Director, Manager, Other`, or should they be configurable? → A: Use fixed buckets from API (CLevel, Director, Manager, Other).
- Q: What should be the default date range on first load? → A: Weekly (last 7 days, rolling, UTC).
- Q: For Total DMs, should we show only KPI for selected range or also a compact trend? → A: Show KPI for selected range + compact trend using an additional no-range call.

## Clarifications Needed (max 3)

None at this time.
