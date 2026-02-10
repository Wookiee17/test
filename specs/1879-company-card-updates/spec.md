# Feature Specification: Company Card Validation & Locations Show More

**Feature Branch**: `1879-company-card-updates`  
**Created**: 2026-02-09  
**Status**: Draft  
**Input**: User description: "use spect kit for below 1.in Company page add and edit card - show company and domain as mandatory, add a star and check on save 2.Company - locations card needs a show more option if more data available"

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

### User Story 1 - Enforce required company identity (Priority: P1)

Company admins need to ensure every record they add or edit includes a company name and a website domain so downstream enrichment jobs do not fail. The add/edit company card must clearly indicate these fields are mandatory (star suffix) and block saving until both values are provided.

**Why this priority**: Missing identifiers currently lead to unusable records and backend errors. Making these fields mandatory prevents bad data and reduces rework.

**Independent Test**: Open the company add/edit card, leave one of the fields blank, attempt to save, and verify that validation prevents submission with clear inline errors and disabled save.

**Acceptance Scenarios**:

1. **Given** a user opens the add company card, **When** they leave "Company" blank and click Save, **Then** the field border turns error-red, an inline message explains the requirement, and the card stays open.
2. **Given** a user edits a company and clears the domain, **When** they click Save, **Then** validation shows the error and the mutation request is not sent until a valid domain is restored.

---

### User Story 2 - Browse company locations efficiently (Priority: P2)

Account teams reviewing a company need to see all known office locations without being overwhelmed. The locations card must show a concise default list (e.g., first 3 entries) with a "Show more" affordance whenever additional addresses exist, expanding in-place when clicked and collapsing back when desired.

**Why this priority**: Many companies have dozens of offices; forcing all rows onscreen hurts scanability. A controlled expansion preserves layout while still exposing the data.

**Independent Test**: Visit a company record with >3 locations, confirm the card shows the first 3 plus a "Show more" button, click it to reveal the rest, and click "Show less" to collapse.

**Acceptance Scenarios**:

1. **Given** a company has more than the default threshold, **When** the user first loads the card, **Then** only the first few locations render along with a "Show more" CTA showing the remaining count.
2. **Given** the list is expanded, **When** the user toggles "Show less", **Then** the card collapses back to the default height and focus remains on the toggle.

---

### User Story 3 - Understand why saves fail (Priority: P3)

When a save is blocked due to missing mandatory fields, the card must explain what to fix and keep the previously entered data intact so the user can correct mistakes quickly.

**Why this priority**: Prevents confusion and re-entry, reducing frustration for ops teams working through large queues.

**Independent Test**: Attempt to save with blank domain, read the inline helper text, fill in a valid domain, and verify the data persists and the save succeeds.

**Acceptance Scenarios**:

1. **Given** validation fails, **When** the user closes and reopens the card, **Then** their unsaved values remain so they can edit without retyping.
2. **Given** a validation message is visible, **When** the user fixes the field, **Then** the message clears automatically and the Save button re-enables.

---

### User Story 4 - Fast navigation when API returns fallback ID (Priority: P2)

When the `POST /43523E35` company-creation API responds with an error payload that still includes a `companyId`, the UI must gracefully handle the failure by surfacing the ID to the user and offering a one-click navigation to that company detail page so they can continue working without losing context.

**Why this priority**: Backend intermittently returns failures after actually creating the record. Surfacing the fallback ID and deep-linking prevents duplicate companies and support tickets.

**Independent Test**: Stub the create-company request to return a non-200 status with body `{ "message": "Failure", "companyId": "c01c..." }`, then ensure the client shows an inline notice plus a "Open company" CTA that routes to `/a/{companyId}`.

**Acceptance Scenarios**:

1. **Given** the API call fails with `companyId` present, **When** the error toast appears, **Then** it includes the ID and a button that navigates to that company on click.
2. **Given** the user ignores the CTA, **When** they open the company list later, **Then** no duplicate record is created because the UI refrains from retrying automatically.

---

### Edge Cases

- Import flows that pre-populate the form but omit domain must highlight the field immediately upon opening.
- Domains entered with uppercase letters or trailing slashes should be normalized before validation to avoid false negatives.
- Existing legacy records without domains must prompt the user when editing but should not break read-only views.
- Locations card should still render gracefully when there is only one location (no toggle) or when location entries lack city/state details.
- Keyboard-only users must be able to tab to the "Show more" control and toggle via Enter/Space.
- API may return `companyId` along with an HTTP error; the UI should treat this as "created but errored" and enable navigation without retry loops.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: The company add/edit card MUST display a visual required indicator (red asterisk) on the "Company" and "Domain" inputs and include accessible `aria-required` metadata.
- **FR-002**: The Save action MUST validate both fields client-side before invoking any API; blank or whitespace-only input must block submission with inline error text.
- **FR-003**: Validation errors MUST persist until the user edits the offending field and should clear immediately upon entering a valid value.
- **FR-004**: Failed validations MUST prevent API calls while preserving all other form inputs, including rich text or dropdown selections.
- **FR-005**: The locations card MUST render a collapsed view (default 3 entries) and surface a `Show more (N)` button whenever total locations exceed the threshold, expanding/collapsing inline without route changes.
- **FR-006**: Expanded locations view MUST support keyboard navigation and maintain scroll position so the toggle remains visible.
- **FR-007**: Telemetry MUST log validation failures and show-more toggles to measure adoption (e.g., event names `company_form.validation_failed` and `company_locations.toggle`).
- **FR-008**: When the create-company API responds with an error that still includes `companyId`, the UI MUST present an actionable toast/banner containing the ID and a "Open company" button that routes to `/a/{companyId}` without creating duplicates.
- **FR-009**: The fallback navigation workflow MUST log an analytics event (`company_form.navigate_after_error`) including the surfaced ID and error status code.

### Key Entities *(include if feature involves data)*

- **CompanyFormDraft**: Holds company name, domain, and other editable metadata while tracking validation state (`isDirty`, `errors`, `lastSavedAt`).
- **CompanyLocationList**: Represents the array of offices with fields `city`, `state`, `country`, `type`, and `isPrimary`, along with UI state `isExpanded` and `visibleCount`.

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: 100% of company saves are blocked when company name or domain is empty (verified via telemetry event counts).
- **SC-002**: Validation error copy is understood by users, reflected by <5% of form submissions emitting more than one consecutive failure event.
- **SC-003**: Locations card renders within 16ms on initial load even for companies with 50+ locations (collapsed mode).
- **SC-004**: At least 60% of visits to companies with >3 locations result in show-more usage, confirming discoverability of the control.
- **SC-005**: 90%+ of creation failures that include `companyId` result in successful navigation via the CTA, proving users can recover without support tickets.
