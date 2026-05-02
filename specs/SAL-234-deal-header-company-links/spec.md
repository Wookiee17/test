# Feature Specification: Deal Header — Org Chart Deep Link & Company Quick Links

**Feature Branch**: `feature/SAL-234-deal-header-company-links`
**Jira**: SAL-234
**Created**: 2026-04-29
**Status**: Draft
**Priority**: P1 / High

---

## Clarifications

### Session 2026-04-29

- Q: Should company logo + name appear on the same line as the deal name, or on a separate second row? → A: Same line as deal name — `[$ icon] [Deal Name]  [Logo] [Company Name]`; stage badge stays below.
- Q: Should the company website URL also appear in the header alongside the org chart icon? → A: Yes — show both: website domain as a small clickable link (opens new tab) AND the org chart icon on the right.
- Q: For multi-company deals, which company should appear in the header? → A: First in the array as returned by the API (index 0).

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Company Identity in Deal Header (Priority: P1)

As a sales manager reviewing a deal, I see the company logo and company name displayed inline in the deal header — right next to the deal name — using the same visual weight. I no longer need to scroll to a separate "Company Information" card to know which company this deal is associated with.

**Why this priority**: Core UI change that delivers immediate scanability improvement and is the foundation for all subsequent stories.

**Independent Test**: Open any deal with an associated company. The deal header shows the company logo and company name inline with the deal name. The Company Information card is absent from the right column.

**Acceptance Scenarios**:

1. **Given** a deal with one associated company, **When** I open the deal detail page, **Then** I see the company logo (or initial fallback) and company name on the same line as the deal name in the deal header, using matching font style.
2. **Given** a deal with multiple associated companies, **When** I open the deal detail page, **Then** the first company in the API array (index 0) logo and name appear in the header.
3. **Given** a deal with no associated companies, **When** I open the deal detail page, **Then** the header shows only the deal name and stage — no empty placeholders.
4. **Given** a company logo fails to load from the external provider, **When** the header renders, **Then** the company's initial letter is shown in a circular fallback badge.

---

### User Story 2 — Org Chart One-Click Access (Priority: P2)

As a sales manager, I see the company website domain as a small clickable link and an org chart icon on the right side of the deal header. The website link opens in a new tab; clicking the org chart icon takes me directly to the org chart for the associated company, so I can assess rep coverage without navigating away and hunting through tiles.

**Why this priority**: Directly addresses the business need (instant org chart access during one-on-ones) and is the primary action in the header.

**Independent Test**: Click the org chart icon in the deal header and confirm navigation to the org chart view for the correct company.

**Acceptance Scenarios**:

1. **Given** a deal with a company that has a valid company ID and domain, **When** I click the org chart icon in the deal header, **Then** I am navigated to the org chart view for that company.
2. **Given** a deal with a valid company domain, **When** I click the website domain link in the deal header, **Then** the company website opens in a new browser tab.
3. **Given** a deal whose company is missing an ID or domain, **When** the header renders, **Then** the org chart icon is hidden — no broken links or error states shown.
4. **Given** the org chart link is shown, **When** I hover over the icon, **Then** a tooltip or accessible label identifies it as "View Org Chart".

---

### User Story 3 — Company Information Card Removal (Priority: P3)

As a sales manager, the "Company Information" tile no longer appears in the deal detail right column, freeing that space for dynamic deal intelligence content.

**Why this priority**: Cleanup step — dependent on US1 completing the company identity promotion.

**Independent Test**: Open any deal detail page. Confirm the "Company Information" card section is absent from the right column layout.

**Acceptance Scenarios**:

1. **Given** any deal detail page, **When** I view the right column, **Then** there is no "Company Information" card or section.
2. **Given** the card is removed, **When** I resize the browser to a standard viewport, **Then** the right column layout is intact and not broken.

---

### Edge Cases

- What happens when the company logo URL is unavailable or returns an error? → Show initial-letter fallback circle.
- What happens when a deal has zero companies? → Show only deal name and stage; no company row in header.
- What happens when the company name is very long? → Truncate with ellipsis to prevent header overflow.
- What happens when the header is viewed on a narrow viewport? → Company name and org chart icon must not overflow; truncation or wrapping is acceptable.
- What happens when `companyId` exists but `companyDomain` is null? → Org chart icon is hidden since the route requires a domain.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The deal header MUST display the associated company logo (or initial fallback) and company name on the **same line** as the deal name (i.e., `[$ icon] [Deal Name]  [Logo] [Company Name]`) when at least one company is linked to the deal.
- **FR-002**: The company name in the header MUST use the same font style (weight, size, family) as the deal name.
- **FR-003**: The company logo MUST be fetched from the Clearbit logo service using the company domain. If unavailable, display the company's first initial in a circular badge.
- **FR-004**: The right side of the deal header MUST show: (a) the company website domain as a small clickable link that opens in a new tab, and (b) the org chart icon — both visible when `companyDomain` is present.
- **FR-005**: Clicking the org chart icon MUST navigate to the company's org chart view, passing the company ID and domain.
- **FR-006**: If a deal has multiple companies, ONLY the first company in the API array (index 0) is shown in the header.
- **FR-007**: If a deal has no companies, the header MUST show only the deal name and stage — no empty company placeholder.
- **FR-008**: If `companyId` or `companyDomain` is missing, the org chart icon MUST be hidden. If `companyDomain` is missing, the website link MUST also be hidden.
- **FR-009**: The "Company Information" card MUST be removed from the deal detail right column entirely.
- **FR-010**: The deal header MUST remain responsive and not overflow on standard screen widths (1280px and above). Company name MUST truncate with ellipsis if too long.

### Key Entities

- **Deal**: Has an associated list of companies (zero or more), each with `companyName`, `companyDomain`, `companyId`.
- **Company**: Identified by `companyId` and `companyDomain`; logo sourced externally via domain; org chart linked via `companyId` + `companyDomain`.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A sales manager can identify the associated company and access the org chart from the deal header in a single click — no scrolling required.
- **SC-002**: The deal header renders correctly (no layout overflow) on all standard desktop viewport widths (1280px+).
- **SC-003**: Company logo or initial fallback is visible in the header for 100% of deals with at least one associated company.
- **SC-004**: The org chart icon is shown for all deals where company ID and domain are both present, and hidden for all deals where either is missing.
- **SC-005**: The "Company Information" card does not appear on any deal detail page after this change is deployed.
- **SC-006**: No regression in existing deal header elements (deal name, stage badge, deal amount, CRM icon).
