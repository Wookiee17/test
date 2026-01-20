# Feature Specification: Add company_id Parameter to API 9D389C91

**Feature Branch**: `1875-api-changes-for-9d389c91`  
**Created**: Jan 20, 2026  
**Status**: Draft  
**Input**: Add company_id parameter to API 9D389C91 for company-specific data enrichment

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

### User Story 1 - Pass company_id to Company Insights API (Priority: P1)

As a system, I need to pass the company_id parameter to API 9D389C91 when fetching company insights data so that the backend can filter and return company-specific enriched data.

**Why this priority**: This is the core requirement that enables company-specific data filtering. Without this, the API cannot properly scope data to individual companies.

**Independent Test**: Can be fully tested by verifying that API calls include company_id in the query parameters and the backend returns company-specific data.

**Acceptance Scenarios**:

1. **Given** a user is viewing company insights, **When** the CompanyInsightsModal component fetches data, **Then** the API request includes both linkedin_url and company_id parameters
2. **Given** a user is viewing company insights in CompanyInsightsTab, **When** data is fetched, **Then** the API request includes both linkedin_url and company_id parameters

---

### User Story 2 - Update Workforce Overview API Call (Priority: P2)

As a system, I need to update the workforce overview API call in CompanyTabularView to include company_id parameter so that workforce data is properly scoped to the company.

**Why this priority**: This ensures consistency across all API calls to 9D389C91 and provides company-specific workforce data filtering.

**Independent Test**: Can be tested by verifying that the workforce overview fetch includes company_id in the query parameters.

**Acceptance Scenarios**:

1. **Given** a user is viewing company tabular data, **When** workforce overview is fetched, **Then** the API request includes both linkedin_url and company_id parameters

---

### User Story 3 - Ensure Backward Compatibility (Priority: P3)

As a system, I need to ensure that adding the company_id parameter does not break existing functionality when company_id is not available.

**Why this priority**: Ensures graceful degradation and maintains system stability during the transition period.

**Independent Test**: Can be tested by verifying that API calls work correctly with and without company_id parameter.

**Acceptance Scenarios**:

1. **Given** company_id is available, **When** API is called, **Then** company_id is included in the request
2. **Given** company_id is not available, **When** API is called, **Then** the request still succeeds with linkedin_url parameter

### Edge Cases

- What happens when company_id is null or undefined? System should still make the API call with linkedin_url
- How does system handle when both company_id and linkedin_url are missing? System should handle gracefully and show appropriate error
- What happens when company_id is invalid or doesn't match the company? Backend should return appropriate error response

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST include company_id as a query parameter in all API 9D389C91 calls
- **FR-002**: System MUST include linkedin_url as a query parameter in all API 9D389C91 calls  
- **FR-003**: System MUST pass company_id from the current company context to the API
- **FR-004**: System MUST handle cases where company_id is not available and fall back to linkedin_url-only requests
- **FR-005**: System MUST maintain backward compatibility with existing API calls
- **FR-006**: API requests MUST include both x-client and authToken headers as before

### Key Entities *(include if feature involves data)*

- **Company**: Represents a company entity with a unique company_id identifier
- **API Request**: HTTP GET request to endpoint 9D389C91 with query parameters (company_id, linkedin_url, x-client)
- **Company Insights Data**: Response containing headcount insights, function headcount insights, and growth periods

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: All three API 9D389C91 calls (CompanyInsightsModal, CompanyInsightsTab, CompanyTabularView) include company_id parameter
- **SC-002**: API requests succeed with company_id parameter included
- **SC-003**: Company-specific data is returned from the API when company_id is provided
- **SC-004**: No regression in existing functionality - all tests pass with the new parameter
