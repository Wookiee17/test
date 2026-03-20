# Feature Specification: Fix Company Popup, Deal CRM Icon, and Contact Org Chart Title

**Feature Branch**: `5158-fix-orgchart-race` (existing branch, no new branch)
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "Fix 3 bugs: company add popup not clearing, deal page missing HubSpot icon, contact org chart title empty."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Company Add Popup Clears After Submission (Priority: P1)

A user opens the "Add Company" popup on the Company page, fills in company details including selecting an industry, and submits. After successful submission, the user opens the popup again to add another company. All form fields, including the industry selection dropdown, should be empty/reset.

**Why this priority**: Users adding multiple companies in succession see stale data from the previous entry, causing confusion and potential data entry errors.

**Independent Test**: Add a company with an industry selected, close the popup, reopen it, and verify all fields including industry are empty.

**Acceptance Scenarios**:

1. **Given** a user has just submitted a new company with an industry selected, **When** they reopen the add company popup, **Then** all form fields including industry selection are cleared.
2. **Given** a user has just submitted a new company, **When** they reopen the popup, **Then** the industry search field is empty and no industry is pre-selected.

---

### User Story 2 - Deal Page Shows HubSpot/CRM Icon (Priority: P1)

A user navigates to a deal that was synced from HubSpot. The deal header shows a clickable CRM icon (same as shown on Company and Contact pages). Clicking the icon opens the deal in HubSpot in a new window.

**Why this priority**: Users cannot quickly navigate to the CRM deal record from the deal page, breaking workflow consistency with company and contact pages where the CRM icon is already shown.

**Independent Test**: Open a deal that has a CRM redirect URL, verify the HubSpot icon appears in the deal header, click it and verify it opens the correct HubSpot URL.

**Acceptance Scenarios**:

1. **Given** a deal with a valid CRM redirect URL and CRM provider, **When** the user views the deal page, **Then** a clickable CRM icon appears in the deal header.
2. **Given** a deal with a CRM icon visible, **When** the user clicks the icon, **Then** the deal's CRM page opens in a new browser window.
3. **Given** a deal without a CRM redirect URL (e.g., manually created), **When** the user views the deal page, **Then** no CRM icon is displayed.

---

### User Story 3 - Contact Org Chart Addition Includes Title/Designation (Priority: P1)

A user adds a contact to "My Org Chart" from the contact page. The contact's job title/designation (visible in the left-side contact list and work experience section) is included in the org chart entry, not left empty.

**Why this priority**: Org chart entries without titles make the org chart less useful for understanding organizational hierarchies.

**Independent Test**: View a contact with a known designation (e.g., "Developer"), click "Add to My Org Chart", and verify the designation is sent as the title field.

**Acceptance Scenarios**:

1. **Given** a contact with a designation shown in the contact list, **When** the user clicks "Add to My Org Chart", **Then** the designation is sent as the title in the org chart entry.
2. **Given** a contact with a work experience position but no designation, **When** the user clicks "Add to My Org Chart", **Then** the work experience position is used as the title.
3. **Given** a contact with no designation and no work experience, **When** the user clicks "Add to My Org Chart", **Then** the title field is empty (graceful fallback).

---

### Edge Cases

- What happens when the company add popup is closed via the X button instead of submission? The form should still clear on next open.
- What happens when a deal has a CRM redirect URL but no provider ID? The CRM icon should not display (both are required).
- What happens when a contact's designation changes after being added to the org chart? The original designation at time of addition should be preserved (no retroactive update needed).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: After successful company creation, all form fields in the add company popup must reset to their default/empty state, including industry-related selections.
- **FR-002**: The deal page header must display a clickable CRM icon when the deal has an associated CRM redirect URL and provider.
- **FR-003**: The CRM icon on the deal page must follow the same visual pattern and behavior as the CRM icons on the company and contact pages.
- **FR-004**: When adding a contact to the org chart, the system must populate the title field using the contact's designation, falling back to their current work position if the designation is unavailable.
- **FR-005**: The CRM provider identifier from the deals list response must be captured and associated with individual deals for icon rendering.

### Key Entities

- **Company**: Entity being created via the add company popup form.
- **Deal**: Entity displayed on the deal page, associated with CRM data including redirect URL and provider.
- **Contact**: Entity being added to the org chart with designation/title information.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of form fields in the add company popup are cleared after successful submission, verified on immediate reopen.
- **SC-002**: CRM icon is visible on the deal page for 100% of deals that have a CRM redirect URL and associated provider.
- **SC-003**: The title field in org chart additions is populated for 100% of contacts that have a designation or work experience position.

## Assumptions

- The CRM provider icon CDN URL pattern (`https://wcst01.blob.core.windows.net/provider/{providerId}.png`) works consistently for all provider IDs.
- The CRM provider ID returned at the top level of the deals list API response applies to all deals in the response.
- The contact designation field in the contact list accurately reflects the contact's current job title.
- These fixes should be minimal changes to existing components without architectural refactoring.
